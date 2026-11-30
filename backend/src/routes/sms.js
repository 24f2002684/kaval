const express = require('express');
const SmsMessage = require('../models/SmsMessage');
const Household = require('../models/Household');
const Shelter = require('../models/Shelter');
const Alert = require('../models/Alert');
const { requireAuth } = require('../middleware/auth');
const { answerSmsAssistantWithGroq } = require('../services/groqService');
const { rankSheltersForHousehold } = require('../services/assessmentService');
const { fetchLiveWeather } = require('../services/weatherService');
const {
  fetchFloodTelemetry,
  fetchIdrnDistrictData,
  fetchSurroundingFeatures,
} = require('../services/idrnService');

const router = express.Router();

// GET /api/sms/history
router.get('/history', requireAuth, async (req, res) => {
  try {
    const filter = req.user.householdId ? { householdId: req.user.householdId } : {};
    const messages = await SmsMessage.find(filter).sort({ createdAt: 1 }).limit(100);
    return res.json({ messages });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/sms/send — Gathers live surrounding telemetry + IDRN + household profile and reasons via Groq
router.post('/send', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'SMS text cannot be empty.' });
    }

    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    const shelters = await Shelter.find();
    const ranked = household ? rankSheltersForHousehold(household, shelters) : shelters;
    const nearestShelter = ranked[0] || null;

    const lat = household?.coordinates?.lat || 17.4447;
    const lng = household?.coordinates?.lng || 78.4664;
    const state = household?.address?.state || 'Telangana';
    const district = household?.address?.district || household?.address?.city || 'Hyderabad';
    const locality = household?.address?.locality || 'Begumpet';

    // Gather all live surrounding data in parallel before handing to Groq for reasoning
    const [weather, flood, idrn, surroundings, activeAlerts] = await Promise.all([
      fetchLiveWeather(lat, lng),
      fetchFloodTelemetry(lat, lng),
      fetchIdrnDistrictData({ state, district, locality }),
      fetchSurroundingFeatures(lat, lng, locality),
      household
        ? Alert.find({ householdId: household._id }).sort({ issuedAt: -1 }).limit(3)
        : Promise.resolve([]),
    ]);

    const userMsg = await SmsMessage.create({
      householdId: household?._id || null,
      mobile: household?.mobile || '+919840112233',
      sender: 'user',
      text: text.trim(),
      isSimulated: false,
    });

    const ai = await answerSmsAssistantWithGroq({
      message: text.trim(),
      household,
      nearestShelter,
      weather,
      flood,
      idrn,
      surroundings,
      activeAlerts,
    });

    const systemMsg = await SmsMessage.create({
      householdId: household?._id || null,
      mobile: household?.mobile || '+919840112233',
      sender: 'system',
      text: ai.reply,
      intent: ai.intent,
      isSimulated: false,
    });

    return res.status(201).json({
      userMessage: userMsg,
      systemMessage: systemMsg,
      provider: ai.provider,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
