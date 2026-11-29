const express = require('express');
const Shelter = require('../models/Shelter');
const Household = require('../models/Household');
const { requireAuth } = require('../middleware/auth');
const {
  rankSheltersForHousehold,
  buildEvacuationDirections,
} = require('../services/assessmentService');

const router = express.Router();

// GET /api/shelters — All shelters
router.get('/', requireAuth, async (req, res) => {
  try {
    const shelters = await Shelter.find();
    return res.json({ shelters });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/shelters/suitable — Ranked specifically for the logged-in household
router.get('/suitable', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    const shelters = await Shelter.find();
    const ranked = household ? rankSheltersForHousehold(household, shelters) : shelters;
    return res.json({ household, shelters: ranked });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/shelters/:id/directions — Natural-language evacuation directions
router.get('/:id/directions', requireAuth, async (req, res) => {
  try {
    const shelter = await Shelter.findById(req.params.id);
    if (!shelter) return res.status(404).json({ error: 'Shelter not found' });

    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const directions = buildEvacuationDirections(household, shelter);
    return res.json({ shelter, household, directions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
