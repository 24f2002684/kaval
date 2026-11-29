const express = require('express');
const SosRequest = require('../models/SosRequest');
const Household = require('../models/Household');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/sos — Household sees its own; Authority sees all
router.get('/', requireAuth, async (req, res) => {
  try {
    const filter =
      req.user.role === 'authority'
        ? {}
        : { householdId: req.user.householdId };
    const requests = await SosRequest.find(filter).sort({ createdAt: -1 });
    return res.json({ requests });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/sos/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const request = await SosRequest.findById(req.params.id).populate('householdId');
    if (!request) return res.status(404).json({ error: 'SOS request not found' });
    return res.json({ request });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/sos — Create new SOS emergency request
router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      registrationId,
      headName,
      contactNumber,
      location,
      peopleCount,
      emergencyType,
      injuredOrTrapped,
      elderlyOrDisabledNeed,
      additionalInfo,
    } = req.body;

    if (!contactNumber || !emergencyType || !peopleCount) {
      return res.status(400).json({ error: 'Contact number, emergency type, and people count are required.' });
    }

    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : null;

    const ticketId = `SOS-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const sos = await SosRequest.create({
      ticketId,
      householdId: household?._id || null,
      registrationId: registrationId || household?.registrationId || 'KVL-UNREG',
      headName: headName || household?.headName || req.user.name,
      contactNumber,
      location: location || {
        address: household
          ? `${household.address.houseNumber}, ${household.address.street}, ${household.address.locality}`
          : 'Chennai',
        lat: household?.coordinates?.lat || 12.9781,
        lng: household?.coordinates?.lng || 80.2202,
      },
      peopleCount,
      emergencyType,
      injuredOrTrapped: Boolean(injuredOrTrapped),
      elderlyOrDisabledNeed: Boolean(elderlyOrDisabledNeed),
      additionalInfo: additionalInfo || '',
      status: 'pending',
    });

    if (household) {
      household.evacuationStatus = 'need_assistance';
      await household.save();
    }

    return res.status(201).json({ request: sos });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/sos/:id/status — Authority updates status, team assignment, resolution
router.patch('/:id/status', requireAuth, requireRole('authority'), async (req, res) => {
  try {
    const { status, assignedTeam, resolutionNotes } = req.body;
    const request = await SosRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ error: 'SOS request not found' });

    if (status) request.status = status;
    if (assignedTeam !== undefined) request.assignedTeam = assignedTeam;
    if (resolutionNotes !== undefined) request.resolutionNotes = resolutionNotes;

    await request.save();
    return res.json({ request });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
