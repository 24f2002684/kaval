const express = require('express');
const mongoose = require('mongoose');
const Shelter = require('../models/Shelter');
const Household = require('../models/Household');
const { requireAuth } = require('../middleware/auth');
const {
  getAutomatedShelterStatus,
  getLiveEvacuationRoute,
} = require('../services/shelterAutomationService');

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

// GET /api/shelters/suitable — Risk-gated automated shelter matching
router.get('/suitable', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    const dbShelters = await Shelter.find();

    if (!household) {
      return res.json({
        household: null,
        shelterNeeded: false,
        status: 'NO_SHELTER_NEEDED',
        riskStage: 'green',
        headline: 'Your condition is safe — no shelter is needed',
        reason: 'No active emergency for your profile.',
        shelters: [],
      });
    }

    const result = await getAutomatedShelterStatus({ household, dbShelters });

    // Auto-assign top MongoDB shelter if shelter is activated
    if (result.shelterNeeded && result.shelters[0]?._id) {
      const topId = String(result.shelters[0]._id);
      if (mongoose.Types.ObjectId.isValid(topId) && String(household.assignedShelterId || '') !== topId) {
        household.assignedShelterId = topId;
        await household.save();
      }
    }

    return res.json({
      household,
      ...result,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/shelters/directions/custom — Live OSRM directions to any discovered shelter coordinates
router.get('/directions/custom', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ error: 'Valid lat and lng are required' });
    }

    const shelter = {
      _id: req.query.id || 'discovered-shelter',
      name: req.query.name || `${household.address?.locality || 'Local'} Relief Center`,
      address: req.query.address || `${household.address?.locality || ''}, ${household.address?.city || ''}`,
      locality: household.address?.locality || '',
      coordinates: { lat, lng },
    };

    const directions = await getLiveEvacuationRoute({ household, shelter });
    return res.json({ shelter, household, directions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/shelters/:id/directions — Live OSRM evacuation directions
router.get('/:id/directions', requireAuth, async (req, res) => {
  try {
    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : await Household.findOne();
    if (!household) return res.status(404).json({ error: 'Household not found' });

    let shelter = null;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      shelter = await Shelter.findById(req.params.id);
    }
    if (!shelter) {
      // Fallback to automated top shelter if ID is non-ObjectId or not found
      const dbShelters = await Shelter.find();
      const auto = await getAutomatedShelterStatus({ household, dbShelters });
      shelter = auto.shelters[0] || dbShelters[0];
    }
    if (!shelter) return res.status(404).json({ error: 'Shelter not found' });

    const directions = await getLiveEvacuationRoute({ household, shelter });
    return res.json({ shelter, household, directions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
