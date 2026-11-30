const express = require('express');
const Household = require('../models/Household');
const Alert = require('../models/Alert');
const { requireAuth } = require('../middleware/auth');
const { fetchLiveWeather, geocodeAddress } = require('../services/weatherService');
const {
  fetchElevation,
  fetchFloodTelemetry,
  fetchIdrnDistrictData,
  evaluateLiveHouseholdRisk,
} = require('../services/idrnService');
const { classifyHouseholdRiskWithGroq } = require('../services/groqService');

const router = express.Router();

// GET /api/monitoring/geocode?q=...
router.get('/geocode', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });
  const result = await geocodeAddress(q);
  return res.json(result);
});

/**
 * Helper: Evaluates live telemetry for a household and automatically creates an alert if stage escalated or no alert exists.
 */
async function evaluateAndAutoAlert(household, { autoCreateAlert = true } = {}) {
  const lat = household?.coordinates?.lat || 17.4447;
  const lng = household?.coordinates?.lng || 78.4664;
  const state = household?.address?.state || 'Telangana';
  const district = household?.address?.district || household?.address?.city || 'Hyderabad';
  const locality = household?.address?.locality || 'Begumpet';

  const [weather, flood, elevRes, idrn] = await Promise.all([
    fetchLiveWeather(lat, lng),
    fetchFloodTelemetry(lat, lng),
    fetchElevation(lat, lng),
    fetchIdrnDistrictData({ state, district, locality }),
  ]);

  const liveEval = evaluateLiveHouseholdRisk({
    household,
    weather,
    flood,
    elevationMeters: elevRes.elevationMeters,
  });

  let prediction = null;
  let autoAlertCreated = null;

  if (household) {
    const previousStage = household.currentRiskStage;
    prediction = await classifyHouseholdRiskWithGroq({
      household,
      weather,
      flood,
      idrn,
      liveEval,
    });

    household.currentRiskStage = prediction.stage || liveEval.stage;
    household.riskScore = prediction.riskScore ?? liveEval.riskScore;
    if (!household.safetyStatus) household.safetyStatus = {};
    household.safetyStatus.allClear = household.currentRiskStage === 'green';
    await household.save();

    if (autoCreateAlert) {
      const latestAlert = await Alert.findOne({ householdId: household._id }).sort({ issuedAt: -1 });
      const stageChanged = previousStage !== household.currentRiskStage;
      const staleOrMissing =
        !latestAlert || Date.now() - new Date(latestAlert.issuedAt).getTime() > 6 * 60 * 60 * 1000;

      if (stageChanged || staleOrMissing) {
        // Supersede previous active alerts so Alert Center never shows conflicting stages simultaneously
        await Alert.updateMany(
          { householdId: household._id, status: 'active' },
          { $set: { status: 'resolved' } }
        );
        autoAlertCreated = await Alert.create({
          householdId: household._id,
          stage: household.currentRiskStage,
          type: household.currentRiskStage === 'green' ? 'all_clear' : 'flood',
          title: prediction.title,
          whatIsHappening: prediction.whatIsHappening,
          hazardLocation: `${locality}, ${district}`,
          whyReceiving: prediction.whyReceiving,
          potentialImpact: prediction.potentialImpact,
          recommendedAction: prediction.recommendedAction,
          evacuationRecommended: Boolean(prediction.evacuationRecommended),
          evacuationInstructed: household.currentRiskStage === 'red',
          status: 'active',
          isSimulatedDemo: false,
        });
      }
    }
  }

  return { weather, flood, elevRes, idrn, liveEval, prediction, autoAlertCreated };
}

// GET /api/monitoring/live — Automated real-time telemetry (Open-Meteo Weather + GloFAS Flood + Elevation + IDRN)
router.get('/live', requireAuth, async (req, res) => {
  try {
    let household = null;
    if (req.user.householdId) {
      household = await Household.findById(req.user.householdId);
    }

    const lat = parseFloat(req.query.lat) || household?.coordinates?.lat || 12.9781;
    const lng = parseFloat(req.query.lng) || household?.coordinates?.lng || 80.2202;

    let result;
    if (household) {
      result = await evaluateAndAutoAlert(household, { autoCreateAlert: true });
    } else {
      const [weather, flood, elevRes, idrn] = await Promise.all([
        fetchLiveWeather(lat, lng),
        fetchFloodTelemetry(lat, lng),
        fetchElevation(lat, lng),
        fetchIdrnDistrictData({}),
      ]);
      const liveEval = evaluateLiveHouseholdRisk({
        household: null,
        weather,
        flood,
        elevationMeters: elevRes.elevationMeters,
      });
      result = { weather, flood, elevRes, idrn, liveEval, prediction: null, autoAlertCreated: null };
    }

    const { weather, flood, elevRes, idrn, liveEval, prediction, autoAlertCreated } = result;

    // Build live 12-hour series from Open-Meteo hourly arrays
    const rainfallSeries =
      weather.hourlyTimes && weather.hourlyTimes.length > 0
        ? weather.hourlyTimes.slice(0, 8).map((t, idx) => ({
            time: new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            rainfallMm: Number((weather.hourlyPrecipitation?.[idx] ?? weather.precipitationMm ?? 0).toFixed(1)),
            windKmh: Math.round(weather.hourlyWind?.[idx] ?? weather.windSpeedKmh ?? 18),
            riverMeters: flood.estimatedRiverMeters,
          }))
        : [
            {
              time: 'Now',
              rainfallMm: liveEval.rainMmHr,
              windKmh: liveEval.windKmh,
              riverMeters: flood.estimatedRiverMeters,
            },
          ];

    // Provide live telemetry object shaped for dashboard cards
    const liveTelemetry = {
      activeScenario:
        liveEval.stage === 'red'
          ? 'live_critical'
          : liveEval.stage === 'orange'
            ? 'live_elevated'
            : liveEval.stage === 'yellow'
              ? 'live_advisory'
              : 'live_normal',
      cycloneName: `${household?.address?.district || 'Regional'} Live Basin`,
      windSpeedKmh: Math.round(liveEval.windKmh),
      rainfallMmHr: Number(liveEval.rainMmHr.toFixed(1)),
      accumulatedRainfallMm: Number(
        (weather.hourlyPrecipitation || []).slice(0, 12).reduce((acc, v) => acc + (v || 0), 0).toFixed(1)
      ),
      riverLevelMeters: flood.estimatedRiverMeters,
      riverDangerMarkMeters: flood.dangerMarkMeters,
      elevationMeters: elevRes.elevationMeters,
      cycloneTrack: [
        { lat, lng, label: `${household?.address?.locality || 'Monitored Zone'} (${liveEval.stage.toUpperCase()})` },
      ],
      updatedAt: new Date().toISOString(),
    };

    return res.json({
      weather,
      flood,
      elevation: elevRes,
      idrn,
      simulation: liveTelemetry,
      rainfallSeries,
      householdPrediction: prediction,
      autoAlertCreated,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/monitoring/scenario — Disabled: alerts are strictly automated from live IDRN + Open-Meteo APIs
router.post('/scenario', requireAuth, (req, res) => {
  return res.status(403).json({
    error: 'Manual alert simulation is disabled. Risk stages and alerts are automatically computed from live IDRN, Open-Meteo Weather, GloFAS Flood, and Elevation APIs.',
  });
});

module.exports = router;
module.exports.evaluateAndAutoAlert = evaluateAndAutoAlert;
