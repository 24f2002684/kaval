const express = require('express');
const Household = require('../models/Household');
const SosRequest = require('../models/SosRequest');
const Shelter = require('../models/Shelter');
const Alert = require('../models/Alert');
const SimulationState = require('../models/SimulationState');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('authority'));

// GET /api/authority/overview
router.get('/overview', async (req, res) => {
  try {
    const [households, sosRequests, shelters, simulation, activeAlerts] = await Promise.all([
      Household.find().populate('assignedShelterId'),
      SosRequest.find().sort({ createdAt: -1 }),
      Shelter.find(),
      SimulationState.findOne({ key: 'global' }),
      Alert.find({ status: 'active' }).sort({ issuedAt: -1 }).limit(15),
    ]);

    const stats = {
      totalHouseholds: households.length,
      underActiveAlert: households.filter((h) => h.currentRiskStage !== 'green').length,
      highRiskHouseholds: households.filter((h) => h.currentRiskStage === 'red' || h.currentRiskStage === 'orange').length,
      requiringEvacuation: households.filter((h) =>
        ['preparing', 'evacuating', 'need_assistance'].includes(h.evacuationStatus)
      ).length,
      totalSos: sosRequests.length,
      pendingSos: sosRequests.filter((s) => s.status === 'pending').length,
      resolvedSos: sosRequests.filter((s) => s.status === 'resolved').length,
    };

    return res.json({
      stats,
      households,
      sosRequests,
      shelters,
      simulation,
      activeAlerts,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/authority/households
router.get('/households', async (req, res) => {
  try {
    const households = await Household.find().populate('assignedShelterId').sort({ riskScore: -1 });
    return res.json({ households });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/authority/shelters/:id — Update shelter occupancy/status
router.patch('/shelters/:id', async (req, res) => {
  try {
    const { currentOccupancy, status } = req.body;
    const shelter = await Shelter.findById(req.params.id);
    if (!shelter) return res.status(404).json({ error: 'Shelter not found' });

    if (currentOccupancy !== undefined) shelter.currentOccupancy = currentOccupancy;
    if (status) shelter.status = status;
    await shelter.save();
    return res.json({ shelter });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
