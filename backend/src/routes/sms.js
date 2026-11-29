const express = require('express');
const SmsMessage = require('../models/SmsMessage');
const Household = require('../models/Household');
const Shelter = require('../models/Shelter');
const SimulationState = require('../models/SimulationState');
const { requireAuth } = require('../middleware/auth');
const { answerSmsAssistantWithGroq } = require('../services/groqService');
const { rankSheltersForHousehold } = require('../services/assessmentService');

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

// POST /api/sms/send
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
    const simulation = await SimulationState.findOne({ key: 'global' });

    const userMsg = await SmsMessage.create({
      householdId: household?._id || null,
      mobile: household?.mobile || '+919840112233',
      sender: 'user',
      text: text.trim(),
      isSimulated: true,
    });

    const ai = await answerSmsAssistantWithGroq({
      message: text.trim(),
      household,
      nearestShelter,
      simulation,
    });

    const systemMsg = await SmsMessage.create({
      householdId: household?._id || null,
      mobile: household?.mobile || '+919840112233',
      sender: 'system',
      text: ai.reply,
      intent: ai.intent,
      isSimulated: true,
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
