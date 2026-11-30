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
      emergencyContacts,
    } = req.body;

    if (!contactNumber || !emergencyType || !peopleCount) {
      return res.status(400).json({ error: 'Contact number, emergency type, and people count are required.' });
    }

    const household = req.user.householdId
      ? await Household.findById(req.user.householdId)
      : null;

    const ticketId = `SOS-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const resolvedLocation = location || {
      address: household
        ? `${household.address.houseNumber}, ${household.address.street}, ${household.address.locality}, ${household.address.city}`
        : 'Registered Locality',
      lat: household?.coordinates?.lat || 13.0827,
      lng: household?.coordinates?.lng || 80.2707,
    };
    const resolvedHead = headName || household?.headName || req.user.name;
    const resolvedRegId = registrationId || household?.registrationId || 'KVL-UNREG';

    const contactsToNotify = Array.isArray(emergencyContacts)
      ? emergencyContacts.filter((c) => c && c.name && c.phone)
      : household?.emergencyContacts || [];

    const urgencyNote = [
      injuredOrTrapped ? 'Occupant injured or trapped.' : '',
      elderlyOrDisabledNeed ? 'Elderly/mobility assistance required.' : '',
      additionalInfo ? `Note: ${additionalInfo}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const notifiedContacts = contactsToNotify.map((c) => ({
      name: c.name,
      relationship: c.relationship || 'Emergency Contact',
      phone: c.phone,
      channel: c.email ? 'SMS + Email Dispatch' : 'SMS Dispatch',
      message: `URGENT OCTUS SOS (${ticketId}): ${resolvedHead} (${resolvedRegId}) needs ${emergencyType.replace('_', ' ')} help at ${resolvedLocation.address} (${resolvedLocation.lat.toFixed(4)}, ${resolvedLocation.lng.toFixed(4)}). ${peopleCount} occupant(s) affected. ${urgencyNote} Please check on them or contact 1077.`,
      notifiedAt: new Date(),
      status: 'sent',
    }));

    const sos = await SosRequest.create({
      ticketId,
      householdId: household?._id || null,
      registrationId: resolvedRegId,
      headName: resolvedHead,
      contactNumber,
      location: resolvedLocation,
      peopleCount,
      emergencyType,
      injuredOrTrapped: Boolean(injuredOrTrapped),
      elderlyOrDisabledNeed: Boolean(elderlyOrDisabledNeed),
      additionalInfo: additionalInfo || '',
      status: 'pending',
      notifiedContacts,
    });

    if (household) {
      household.evacuationStatus = 'need_assistance';
      if (Array.isArray(emergencyContacts) && emergencyContacts.length > 0) {
        household.emergencyContacts = emergencyContacts.filter((c) => c && c.name && c.phone);
      }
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
