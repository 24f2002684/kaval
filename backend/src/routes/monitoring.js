const express = require('express');
const axios = require('axios');
const Household = require('../models/Household');
const Alert = require('../models/Alert');
const Shelter = require('../models/Shelter');
const { requireAuth } = require('../middleware/auth');
const { fetchLiveWeather, geocodeAddress } = require('../services/weatherService');
const {
  fetchElevation,
  fetchFloodTelemetry,
  fetchIdrnDistrictData,
  evaluateLiveHouseholdRisk,
} = require('../services/idrnService');
const { classifyHouseholdRiskWithGroq } = require('../services/groqService');
const { findCatalogDisastersByYear, haversineDistanceKm } = require('../services/assessmentService');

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
    if (household.currentRiskStage === 'green' && household.evacuationStatus === 'preparing') {
      household.evacuationStatus = 'not_needed';
    }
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

const buildingRiskCache = new Map();

async function fetchNearestWaterway(lat, lng) {
  try {
    const query = `[out:json][timeout:4];(way["waterway"~"river|stream|canal|drain"](around:900,${lat},${lng}););out center 5;`;
    const resp = await axios.post('https://overpass-api.de/api/interpreter', query, {
      headers: { 'Content-Type': 'text/plain' },
      timeout: 3500,
    });
    const elements = resp.data?.elements || [];
    let best = null;
    for (const el of elements) {
      const cLat = el.center?.lat;
      const cLng = el.center?.lon;
      if (typeof cLat !== 'number' || typeof cLng !== 'number') continue;
      const distMeters = Math.round(haversineDistanceKm(lat, lng, cLat, cLng) * 1000);
      if (!best || distMeters < best.distanceMeters) {
        best = {
          name: el.tags?.name || `${el.tags?.waterway || 'Stormwater'} Channel`,
          type: el.tags?.waterway || 'drain',
          distanceMeters: distMeters,
        };
      }
    }
    return best;
  } catch {
    return null;
  }
}

// GET /api/monitoring/building-risk?lat=...&lng=...&height=...&areaSqm=...
router.get('/building-risk', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const heightMeters = Math.max(3, Math.min(300, Number(req.query.height) || 10));
  const areaSqm = Math.max(0, Math.round(Number(req.query.areaSqm) || 0));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: 'Valid lat and lng query parameters are required' });
  }

  const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)},${Math.round(heightMeters)}`;
  const cached = buildingRiskCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
    return res.json({ ...cached.data, cached: true });
  }

  try {
    const [elevRes, weather, flood, waterway, shelters] = await Promise.all([
      fetchElevation(lat, lng),
      fetchLiveWeather(lat, lng),
      fetchFloodTelemetry(lat, lng),
      fetchNearestWaterway(lat, lng),
      Shelter.find({ status: { $ne: 'closed' } }).limit(25).lean(),
    ]);

    const catalogByYear = findCatalogDisastersByYear(lat, lng);
    const historyEvents = Object.values(catalogByYear).sort((a, b) => b.year - a.year);

    const estimatedFloors = Math.max(1, Math.round(heightMeters / 3.2));
    const elevationMeters = typeof elevRes?.elevationMeters === 'number' ? elevRes.elevationMeters : 0;

    // 1. Building height / vertical refuge factor (0-25)
    let heightScore = 3;
    let verticalRefuge = 'Upper floors available above typical flood surge';
    if (heightMeters <= 4.5) {
      heightScore = 24;
      verticalRefuge = 'Single-story structure — limited vertical refuge';
    } else if (heightMeters <= 8.5) {
      heightScore = 14;
      verticalRefuge = 'Low-rise (2 floors) — upper floor refuge possible';
    } else if (heightMeters <= 15) {
      heightScore = 7;
    }

    // 2. Terrain & coastal/low-lying elevation factor (0-25)
    const elevationScore = elevationMeters < 8 ? 24 : elevationMeters < 20 ? 15 : 8;

    // 3. Waterway / storm drain proximity factor (0-22)
    const waterwayDist = waterway?.distanceMeters ?? null;
    let waterwayScore = 5;
    if (waterwayDist !== null) {
      if (waterwayDist <= 150) waterwayScore = 22;
      else if (waterwayDist <= 350) waterwayScore = 15;
      else if (waterwayDist <= 700) waterwayScore = 9;
      else waterwayScore = 4;
    }

    // 4. Live weather & river discharge surge factor (0-18)
    const precip = Number(weather?.precipitationMm || 0);
    const wind = Number(weather?.windSpeedKmh || 0);
    const floodRatio = Number(flood?.floodRatio || 0);
    const liveScore = Math.min(
      18,
      Math.round(precip * 0.4 + (wind >= 45 ? 6 : wind >= 25 ? 3 : 0) + Math.min(8, floodRatio * 6))
    );

    // 5. 10-year historical cyclone/flood exposure (0-15)
    const historyScore = Math.min(15, historyEvents.length * 5);

    const score = Math.max(12, Math.min(96, heightScore + elevationScore + waterwayScore + liveScore + historyScore));
    const stage = score >= 75 ? 'red' : score >= 55 ? 'orange' : score >= 35 ? 'yellow' : 'green';
    const riskLabel =
      stage === 'red' ? 'Critical' : stage === 'orange' ? 'High' : stage === 'yellow' ? 'Moderate' : 'Low';

    // Nearest open shelter
    let nearestShelter = null;
    for (const s of shelters) {
      const sLat = s.coordinates?.lat;
      const sLng = s.coordinates?.lng;
      if (typeof sLat !== 'number' || typeof sLng !== 'number') continue;
      const distKm = Number(haversineDistanceKm(lat, lng, sLat, sLng).toFixed(2));
      if (!nearestShelter || distKm < nearestShelter.distanceKm) {
        nearestShelter = {
          name: s.name,
          distanceKm: distKm,
          capacityRemaining: Math.max(0, (s.capacity || 0) - (s.currentOccupancy || 0)),
        };
      }
    }

    const recommendation =
      stage === 'red' || stage === 'orange'
        ? heightMeters <= 4.5
          ? `Single-story exposure near drainage/cyclone corridor. Prepare early evacuation${nearestShelter ? ` toward ${nearestShelter.name} (${nearestShelter.distanceKm} km)` : ''}.`
          : `Elevated flood/cyclone exposure. Keep ground-floor utilities isolated and shelter on upper floors (${estimatedFloors} floors available).`
        : stage === 'yellow'
          ? `Moderate urban drainage & monsoon exposure. Monitor local waterlogging advisories during heavy rain.`
          : `Low structural flood risk based on current elevation, height (${estimatedFloors}F), and live telemetry.`;

    const payload = {
      coordinates: { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) },
      score,
      stage,
      riskLabel,
      factors: {
        heightScore,
        elevationScore,
        waterwayScore,
        liveScore,
        historyScore,
      },
      building: {
        heightMeters: Math.round(heightMeters),
        estimatedFloors,
        footprintAreaSqm: areaSqm,
        verticalRefuge,
      },
      terrain: {
        elevationMeters: Number(elevationMeters.toFixed(1)),
        nearestWaterway: waterway?.name || 'No major channel within 900m',
        waterwayDistanceMeters: waterwayDist,
      },
      live: {
        precipitationMm: precip,
        windSpeedKmh: Math.round(wind),
        temperatureC: weather?.temperatureC ?? null,
        floodRatio: Number(floodRatio.toFixed(2)),
      },
      history: {
        totalDocumentedEvents: historyEvents.length,
        events: historyEvents.slice(0, 3).map((e) => ({
          year: e.year,
          event: e.event,
          type: e.type,
          date: e.date,
        })),
      },
      nearestShelter,
      recommendation,
    };

    buildingRiskCache.set(cacheKey, { ts: Date.now(), data: payload });
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
module.exports.evaluateAndAutoAlert = evaluateAndAutoAlert;
