const express = require('express');
const multer = require('multer');
const User = require('../models/User');
const Household = require('../models/Household');
const Shelter = require('../models/Shelter');
const Alert = require('../models/Alert');
const { requireAuth, signToken } = require('../middleware/auth');
const { extractDocumentWithGroq } = require('../services/groqService');
const {
  buildGeographicalAssessment,
  getHistoricalDisasters,
} = require('../services/assessmentService');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

// POST /api/households/ocr-extract — Upload Ration/Family Card & extract via Groq (3-key fallback)
router.post('/ocr-extract', upload.single('document'), async (req, res) => {
  try {
    const file = req.file;
    const rawHintText = req.body?.rawHintText || '';

    if (!file && !rawHintText) {
      return res.status(400).json({ error: 'Please upload a ration card image/PDF or provide text.' });
    }

    const base64Image = file ? file.buffer.toString('base64') : null;
    const mimeType = file ? file.mimetype : '';
    const fileName = file ? file.originalname : 'manual-input.txt';

    const extracted = await extractDocumentWithGroq({
      base64Image,
      mimeType,
      fileName,
      rawHintText,
    });

    return res.json({
      fileName,
      mimeType,
      extracted,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/households/register-profile — Complete household onboarding (creates user if needed + household)
router.post('/register-profile', async (req, res) => {
  try {
    const {
      headName,
      mobile,
      email,
      password,
      address,
      coordinates,
      registeredMemberCount,
      currentOccupantCount,
      members,
      documentInfo,
      buildingType,
      floorLevel,
    } = req.body;

    if (!headName || !mobile || !address?.locality || !address?.city) {
      return res.status(400).json({ error: 'Head name, mobile, locality, and city are required.' });
    }

    const regId = `KVL-${(address.city || 'CHN').slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaultShelter = await Shelter.findOne({ wheelchairAccessible: true });

    const householdDraft = {
      registrationId: regId,
      headName,
      mobile,
      email: email || '',
      address,
      coordinates: coordinates || { lat: 12.9791, lng: 80.2214 },
      registeredMemberCount: registeredMemberCount || (members?.length || 1),
      currentOccupantCount: currentOccupantCount ?? (members?.length || 1),
      members: members || [],
      documentInfo: {
        ...(documentInfo || {}),
        verified: true,
        uploadedAt: new Date(),
      },
      geographicalAssessment: {
        buildingType: buildingType || 'Reinforced Concrete (Ground + 1)',
        floorLevel: floorLevel || 'Ground Floor',
      },
      assignedShelterId: defaultShelter ? defaultShelter._id : null,
      currentRiskStage: 'orange',
      riskScore: 68,
      evacuationStatus: 'not_needed',
    };

    householdDraft.geographicalAssessment = buildGeographicalAssessment(householdDraft);
    const household = await Household.create(householdDraft);

    // Link or create user account
    let user = null;
    if (email || mobile) {
      user = await User.findOne({
        $or: [
          ...(email ? [{ email: email.toLowerCase().trim() }] : []),
          ...(mobile ? [{ mobile: mobile.trim() }] : []),
        ],
      });
    }

    if (!user) {
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash(password || 'kaval2026', 10);
      user = await User.create({
        name: headName,
        email: email ? email.toLowerCase().trim() : undefined,
        mobile: mobile.trim(),
        passwordHash,
        role: 'household',
        householdId: household._id,
      });
    } else {
      user.householdId = household._id;
      await user.save();
    }

    household.userId = user._id;
    await household.save();

    // Create initial personalized welcome/assessment alert
    await Alert.create({
      householdId: household._id,
      stage: household.geographicalAssessment.isLowLying ? 'orange' : 'yellow',
      type: 'flood',
      title: 'Initial Geographical Risk Assessment Completed',
      whatIsHappening: 'Your household profile and surrounding terrain have been analyzed.',
      hazardLocation: `${address.locality}, ${address.city}`,
      whyReceiving: household.geographicalAssessment.riskSummary,
      potentialImpact: 'Localized drainage overflow during heavy monsoon or cyclonic rainfall.',
      recommendedAction: 'Review your recommended accessible shelter and keep your communication preferences enabled.',
      evacuationRecommended: false,
      evacuationInstructed: false,
      status: 'active',
      isSimulatedDemo: true,
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        householdId: household._id,
      },
      household,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/households/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    let household = null;
    if (req.user.householdId) {
      household = await Household.findById(req.user.householdId).populate('assignedShelterId');
    }
    if (!household) {
      household = await Household.findOne().populate('assignedShelterId');
    }
    return res.json({ household });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT /api/households/:id — Update household profile, address, members, occupants
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const updates = { ...req.body };
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const updatable = [
      'headName',
      'mobile',
      'email',
      'address',
      'coordinates',
      'registeredMemberCount',
      'currentOccupantCount',
      'members',
      'documentInfo',
      'communicationPrefs',
    ];
    for (const key of updatable) {
      if (updates[key] !== undefined) {
        household[key] = updates[key];
      }
    }

    if (updates.address || updates.coordinates) {
      household.geographicalAssessment = buildGeographicalAssessment(household);
    }

    await household.save();
    return res.json({ household });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/households/:id/geographical-assessment
router.get('/:id/geographical-assessment', requireAuth, async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const shelters = await Shelter.find();
    const { lat, lng } = household.coordinates;

    // Sample surrounding hydrological & infrastructure features for the interactive map
    const surroundings = {
      rivers: [
        {
          name: 'Adyar River Tributary',
          coords: [
            [lat + 0.008, lng - 0.012],
            [lat + 0.005, lng - 0.003],
            [lat + 0.004, lng + 0.009],
          ],
        },
      ],
      canalsAndDrains: [
        {
          name: household.geographicalAssessment.drainageNetwork,
          coords: [
            [lat - 0.003, lng - 0.007],
            [lat - 0.001, lng + 0.001],
            [lat + 0.002, lng + 0.008],
          ],
        },
      ],
      waterBodies: [
        { name: 'Velachery Lake Basin', lat: lat - 0.006, lng: lng - 0.005, radiusMeters: 320 },
      ],
      bridgesAndRoads: [
        { name: '100ft Bypass Causeway (Flood-Prone)', lat: lat + 0.002, lng: lng + 0.004, status: 'watch' },
        { name: 'Vijayanagar Elevated Overpass (Safe)', lat: lat + 0.006, lng: lng + 0.003, status: 'clear' },
      ],
    };

    return res.json({
      household,
      assessment: household.geographicalAssessment,
      surroundings,
      shelters,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/households/:id/historical-disasters
router.get('/:id/historical-disasters', requireAuth, async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });
    return res.json(getHistoricalDisasters(household));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/households/:id/evacuation-status
router.patch('/:id/evacuation-status', requireAuth, async (req, res) => {
  try {
    const { evacuationStatus, assignedShelterId } = req.body;
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });

    if (evacuationStatus) household.evacuationStatus = evacuationStatus;
    if (assignedShelterId) household.assignedShelterId = assignedShelterId;
    household.safetyStatus.lastCheckInAt = new Date();
    await household.save();

    const populated = await Household.findById(household._id).populate('assignedShelterId');
    return res.json({ household: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/households/:id/safety-checkin
router.patch('/:id/safety-checkin', requireAuth, async (req, res) => {
  try {
    const { notes, memberStatuses } = req.body;
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });

    household.safetyStatus.lastCheckInAt = new Date();
    if (notes !== undefined) household.safetyStatus.notes = notes;
    if (Array.isArray(memberStatuses)) {
      memberStatuses.forEach(({ memberId, safetyCheckIn }) => {
        const m = household.members.id(memberId);
        if (m && safetyCheckIn) m.safetyCheckIn = safetyCheckIn;
      });
    }

    await household.save();
    return res.json({ household });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
