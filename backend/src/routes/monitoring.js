const express = require('express');
const SimulationState = require('../models/SimulationState');
const Household = require('../models/Household');
const Alert = require('../models/Alert');
const { requireAuth } = require('../middleware/auth');
const { fetchLiveWeather, geocodeAddress } = require('../services/weatherService');
const { classifyHouseholdRiskWithGroq } = require('../services/groqService');

const router = express.Router();

// GET /api/monitoring/geocode?q=...
router.get('/geocode', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });
  const result = await geocodeAddress(q);
  return res.json(result);
});

// GET /api/monitoring/live
router.get('/live', requireAuth, async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || 12.9781;
    const lng = parseFloat(req.query.lng) || 80.2202;

    const [weather, simulation] = await Promise.all([
      fetchLiveWeather(lat, lng),
      SimulationState.findOne({ key: 'global' }),
    ]);

    let householdPrediction = null;
    if (req.user.householdId) {
      const household = await Household.findById(req.user.householdId);
      if (household && simulation) {
        householdPrediction = await classifyHouseholdRiskWithGroq({
          household,
          weather,
          simulation,
        });
      }
    }

    // Build 12-hour chart series combining sample progression
    const rainfallSeries = [
      { time: '06:00', rainfallMm: 12, windKmh: 34, riverMeters: 3.1 },
      { time: '08:00', rainfallMm: 22, windKmh: 46, riverMeters: 3.6 },
      { time: '10:00', rainfallMm: 36, windKmh: 62, riverMeters: 4.2 },
      { time: '12:00', rainfallMm: simulation?.rainfallMmHr || 44, windKmh: simulation?.windSpeedKmh || 78, riverMeters: simulation?.riverLevelMeters || 4.8 },
      { time: '14:00 (Est)', rainfallMm: Math.round((simulation?.rainfallMmHr || 44) * 1.12), windKmh: Math.round((simulation?.windSpeedKmh || 78) * 1.08), riverMeters: Number(((simulation?.riverLevelMeters || 4.8) + 0.3).toFixed(1)) },
      { time: '16:00 (Est)', rainfallMm: Math.round((simulation?.rainfallMmHr || 44) * 0.85), windKmh: Math.round((simulation?.windSpeedKmh || 78) * 0.9), riverMeters: Number(((simulation?.riverLevelMeters || 4.8) + 0.1).toFixed(1)) },
    ];

    return res.json({
      weather,
      simulation,
      rainfallSeries,
      householdPrediction,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/monitoring/scenario — Switch demo disaster scenario (normal | cyclone_watch | severe_flood | all_clear)
router.post('/scenario', requireAuth, async (req, res) => {
  try {
    const { scenario } = req.body;
    const presets = {
      normal: {
        activeScenario: 'normal',
        windSpeedKmh: 18,
        rainfallMmHr: 2,
        accumulatedRainfallMm: 14,
        riverLevelMeters: 2.4,
        stage: 'green',
        riskScore: 18,
      },
      cyclone_watch: {
        activeScenario: 'cyclone_watch',
        windSpeedKmh: 78,
        rainfallMmHr: 44,
        accumulatedRainfallMm: 162,
        riverLevelMeters: 4.8,
        stage: 'orange',
        riskScore: 74,
      },
      severe_flood: {
        activeScenario: 'severe_flood',
        windSpeedKmh: 104,
        rainfallMmHr: 76,
        accumulatedRainfallMm: 285,
        riverLevelMeters: 5.6,
        stage: 'red',
        riskScore: 91,
      },
      all_clear: {
        activeScenario: 'all_clear',
        windSpeedKmh: 16,
        rainfallMmHr: 0,
        accumulatedRainfallMm: 190,
        riverLevelMeters: 2.8,
        stage: 'green',
        riskScore: 14,
      },
    };

    const preset = presets[scenario];
    if (!preset) return res.status(400).json({ error: 'Invalid scenario' });

    const simulation = await SimulationState.findOneAndUpdate(
      { key: 'global' },
      {
        activeScenario: preset.activeScenario,
        windSpeedKmh: preset.windSpeedKmh,
        rainfallMmHr: preset.rainfallMmHr,
        accumulatedRainfallMm: preset.accumulatedRainfallMm,
        riverLevelMeters: preset.riverLevelMeters,
      },
      { new: true }
    );

    // Update households & issue demo alert for the scenario
    const households = await Household.find();
    for (const h of households) {
      h.currentRiskStage = h.geographicalAssessment?.isLowLying ? preset.stage : preset.stage === 'red' ? 'orange' : preset.stage;
      h.riskScore = preset.riskScore;
      h.safetyStatus.allClear = scenario === 'all_clear' || scenario === 'normal';
      await h.save();
    }

    if (req.user.householdId) {
      await Alert.create({
        householdId: req.user.householdId,
        stage: preset.stage,
        type: scenario === 'all_clear' ? 'all_clear' : scenario === 'severe_flood' ? 'evacuation' : 'cyclone',
        title:
          scenario === 'all_clear'
            ? 'All Clear — Conditions Have Stabilized (Demo)'
            : scenario === 'severe_flood'
              ? 'Immediate Danger — Evacuate Now (Demo)'
              : scenario === 'cyclone_watch'
                ? 'Elevated Cyclone & Flood Risk (Demo)'
                : 'Normal Weather Conditions (Demo)',
        whatIsHappening: `Simulation switched to ${scenario.replace('_', ' ')} (${preset.rainfallMmHr} mm/hr, ${preset.windSpeedKmh} km/h).`,
        hazardLocation: 'Chennai Coastal & Velachery Basin',
        whyReceiving: 'Live scenario update for your registered household.',
        potentialImpact:
          preset.stage === 'red'
            ? 'High probability of ground-floor inundation and road cut-off.'
            : preset.stage === 'orange'
              ? 'Drainage overflow risk in low-lying pockets.'
              : 'No immediate threat to residential structures.',
        recommendedAction:
          preset.stage === 'red'
            ? 'Evacuate immediately to your recommended accessible shelter.'
            : preset.stage === 'orange'
              ? 'Prepare emergency kit and assist elderly family members early.'
              : 'Continue normal routines; safety monitoring remains active.',
        evacuationRecommended: preset.stage === 'orange' || preset.stage === 'red',
        evacuationInstructed: preset.stage === 'red',
        isSimulatedDemo: true,
      });
    }

    return res.json({ simulation });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
