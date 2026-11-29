const express = require('express');
const Alert = require('../models/Alert');
const Household = require('../models/Household');
const SimulationState = require('../models/SimulationState');
const { requireAuth } = require('../middleware/auth');
const { classifyHouseholdRiskWithGroq } = require('../services/groqService');
const { fetchLiveWeather } = require('../services/weatherService');

const router = express.Router();

// GET /api/alerts — Fetch personalized + regional alerts
router.get('/', requireAuth, async (req, res) => {
  try {
    const filter = req.user.role === 'authority'
      ? {}
      : { $or: [{ householdId: req.user.householdId }, { householdId: null }] };

    const alerts = await Alert.find(filter).sort({ issuedAt: -1 }).limit(50);
    return res.json({ alerts });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/alerts/:id/acknowledge
router.patch('/:id/acknowledge', requireAuth, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: 'acknowledged' },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    return res.json({ alert });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/alerts/generate — Generate a fresh personalized explainable alert using Groq/fallback
router.post('/generate', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const [weather, simulation] = await Promise.all([
      fetchLiveWeather(household.coordinates.lat, household.coordinates.lng),
      SimulationState.findOne({ key: 'global' }),
    ]);

    const classification = await classifyHouseholdRiskWithGroq({
      household,
      weather,
      simulation: simulation || { activeScenario: 'cyclone_watch', rainfallMmHr: 44, windSpeedKmh: 78, riverLevelMeters: 4.8, riverDangerMarkMeters: 5.2 },
    });

    household.currentRiskStage = classification.stage;
    household.riskScore = classification.riskScore;
    await household.save();

    const alert = await Alert.create({
      householdId: household._id,
      stage: classification.stage,
      type: classification.stage === 'green' ? 'all_clear' : 'flood',
      title: classification.title,
      whatIsHappening: classification.whatIsHappening,
      hazardLocation: `${household.address.locality}, ${household.address.city}`,
      whyReceiving: classification.whyReceiving,
      potentialImpact: classification.potentialImpact,
      recommendedAction: classification.recommendedAction,
      evacuationRecommended: Boolean(classification.evacuationRecommended),
      evacuationInstructed: classification.stage === 'red',
      status: 'active',
      isSimulatedDemo: true,
    });

    return res.status(201).json({ alert, provider: classification.provider });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
