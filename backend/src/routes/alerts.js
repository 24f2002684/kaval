const express = require('express');
const Alert = require('../models/Alert');
const Household = require('../models/Household');
const { requireAuth } = require('../middleware/auth');
const { classifyHouseholdRiskWithGroq } = require('../services/groqService');
const { fetchLiveWeather } = require('../services/weatherService');
const {
  fetchElevation,
  fetchFloodTelemetry,
  fetchIdrnDistrictData,
  evaluateLiveHouseholdRisk,
} = require('../services/idrnService');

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

// POST /api/alerts/generate — Re-evaluate live IDRN + Open-Meteo telemetry and issue automated alert via Groq
router.post('/generate', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const lat = household.coordinates?.lat || 12.9781;
    const lng = household.coordinates?.lng || 80.2202;
    const state = household.address?.state || 'Tamil Nadu';
    const district = household.address?.district || household.address?.city || 'Chennai';
    const locality = household.address?.locality || 'Velachery';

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

    const classification = await classifyHouseholdRiskWithGroq({
      household,
      weather,
      flood,
      idrn,
      liveEval,
    });

    household.currentRiskStage = classification.stage || liveEval.stage;
    household.riskScore = classification.riskScore ?? liveEval.riskScore;
    if (!household.safetyStatus) household.safetyStatus = {};
    household.safetyStatus.allClear = household.currentRiskStage === 'green';
    await household.save();

    const alert = await Alert.create({
      householdId: household._id,
      stage: household.currentRiskStage,
      type: household.currentRiskStage === 'green' ? 'all_clear' : 'flood',
      title: classification.title,
      whatIsHappening: classification.whatIsHappening,
      hazardLocation: `${locality}, ${household.address?.city || district}`,
      whyReceiving: classification.whyReceiving,
      potentialImpact: classification.potentialImpact,
      recommendedAction: classification.recommendedAction,
      evacuationRecommended: Boolean(classification.evacuationRecommended),
      evacuationInstructed: household.currentRiskStage === 'red',
      status: 'active',
      isSimulatedDemo: false,
    });

    return res.status(201).json({ alert, provider: classification.provider });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
