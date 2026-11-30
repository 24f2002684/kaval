const express = require('express');
const multer = require('multer');
const User = require('../models/User');
const Household = require('../models/Household');
const Shelter = require('../models/Shelter');
const Alert = require('../models/Alert');
const { requireAuth, signToken } = require('../middleware/auth');
const { extractDocumentWithGroq } = require('../services/groqService');
const { geocodeAddress } = require('../services/weatherService');
const {
  fetchElevation,
  fetchIdrnDistrictData,
  fetchSurroundingFeatures,
} = require('../services/idrnService');
const { evaluateAndAutoAlert } = require('./monitoring');
const {
  buildGeographicalAssessment,
  computeStructuralRiskScore,
  getHistoricalDisasters,
  rankSheltersForHousehold,
} = require('../services/assessmentService');
const { haversineDistanceKm } = require('../services/shelterAutomationService');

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

// POST /api/households/register-profile — Complete household onboarding (links authenticated user or creates new user)
router.post('/register-profile', async (req, res) => {
  try {
    const jwt = require('jsonwebtoken');
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    let authUserId = null;
    if (bearerToken) {
      try {
        const secret = process.env.JWT_SECRET || 'octus_dev_secret_change_me';
        const decoded = jwt.verify(bearerToken, secret);
        authUserId = decoded.sub;
      } catch {
        authUserId = null;
      }
    }

    const {
      headName,
      headDob,
      mobile,
      email,
      password,
      address,
      coordinates,
      registeredMemberCount,
      currentOccupantCount,
      members,
      documentInfo,
      houseDetails,
      buildingType,
      floorLevel,
    } = req.body;

    if (!headName || !mobile || !address?.locality || !address?.city) {
      return res.status(400).json({
        error: 'Head name, mobile, locality, and city are required.',
      });
    }

    let user = authUserId ? await User.findById(authUserId) : null;
    const cleanEmail = email ? email.toLowerCase().trim() : '';
    const cleanMobile = mobile.trim();

    if (!user) {
      if (!password) {
        return res.status(400).json({ error: 'Password is required to create an account.' });
      }
      const existingUser = await User.findOne({
        $or: [
          ...(cleanEmail ? [{ email: cleanEmail }] : []),
          { mobile: cleanMobile },
        ],
      });
      if (existingUser) {
        return res.status(409).json({
          error: 'An account with this email or mobile already exists. Please sign in instead.',
        });
      }
    }

    const regId = `KVL-${(address.city || 'CHN').slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const allShelters = await Shelter.find();

    // Resolve accurate GPS coordinates from address if missing or still at default placeholder
    let resolvedCoords = coordinates;
    const isDefaultCoords =
      !resolvedCoords ||
      !resolvedCoords.lat ||
      !resolvedCoords.lng ||
      (Math.abs(resolvedCoords.lat - 17.4447) < 0.002 && Math.abs(resolvedCoords.lng - 78.4664) < 0.002) ||
      (Math.abs(resolvedCoords.lat - 13.0827) < 0.002 && Math.abs(resolvedCoords.lng - 80.2707) < 0.002) ||
      (Math.abs(resolvedCoords.lat - 12.9791) < 0.002 && Math.abs(resolvedCoords.lng - 80.2214) < 0.002);

    if (isDefaultCoords) {
      const geoQuery = [address.street, address.locality, address.city, address.state, address.pinCode]
        .filter(Boolean)
        .join(', ');
      const geoRes = await geocodeAddress(geoQuery);
      if (geoRes.ok && geoRes.results?.[0]) {
        resolvedCoords = { lat: geoRes.results[0].lat, lng: geoRes.results[0].lng };
      } else {
        resolvedCoords = resolvedCoords || { lat: 13.0827, lng: 80.2707 };
      }
    }

    const [liveElev, liveSurrounding] = await Promise.all([
      fetchElevation(resolvedCoords.lat, resolvedCoords.lng),
      fetchSurroundingFeatures(resolvedCoords.lat, resolvedCoords.lng, address.locality),
    ]);

    const nearbyShelter = allShelters.find(
      (s) =>
        s.coordinates &&
        haversineDistanceKm(resolvedCoords.lat, resolvedCoords.lng, s.coordinates.lat, s.coordinates.lng) <= 25
    );

    const householdDraft = {
      registrationId: regId,
      headName: headName.trim(),
      headDob: headDob || '',
      mobile: cleanMobile,
      email: cleanEmail || user?.email || '',
      address: {
        houseNumber: address.houseNumber || 'N/A',
        street: address.street || address.locality,
        locality: address.locality,
        city: address.city,
        district: address.district || address.city,
        state: address.state || 'India',
        pinCode: address.pinCode || '000000',
      },
      coordinates: resolvedCoords,
      registeredMemberCount: registeredMemberCount || (members?.length || 1),
      currentOccupantCount: currentOccupantCount ?? (members?.length || 1),
      members: members || [],
      documentInfo: {
        ...(documentInfo || {}),
        verified: true,
        uploadedAt: new Date(),
      },
      houseDetails: houseDetails || {
        buildingAge: '5-15 years',
        totalFloors: 2,
        floorLevel: floorLevel || 'Ground Floor',
        structureType: buildingType || 'Reinforced Concrete (RCC)',
        roofType: 'Concrete Slab',
        otherFamiliesLiving: false,
        otherFamiliesCount: 0,
        totalBuildingOccupants: currentOccupantCount ?? (members?.length || 1),
        plinthLevel: 'Level with street',
        hasBasement: false,
        hasBackupPowerAndWater: false,
      },
      geographicalAssessment: {
        buildingType: houseDetails?.structureType || buildingType || 'Reinforced Concrete (RCC)',
        floorLevel: houseDetails?.floorLevel || floorLevel || 'Ground Floor',
      },
      assignedShelterId: nearbyShelter ? nearbyShelter._id : null,
      currentRiskStage: 'green',
      riskScore: 25,
      evacuationStatus: 'not_needed',
    };

    householdDraft.geographicalAssessment = buildGeographicalAssessment(householdDraft, {
      elevationMeters: liveElev.elevationMeters,
      nearestWaterway: liveSurrounding.nearestWaterway,
      nearbyRoads: liveSurrounding.nearbyRoads,
    });
    const { score, stage } = computeStructuralRiskScore(householdDraft, householdDraft.geographicalAssessment);
    householdDraft.riskScore = score;
    householdDraft.currentRiskStage = stage;

    const household = await Household.create(householdDraft);

    if (!user) {
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 10);
      user = await User.create({
        name: headName.trim(),
        email: cleanEmail || undefined,
        mobile: cleanMobile,
        passwordHash,
        role: 'household',
        householdId: household._id,
      });
    } else {
      user.name = headName.trim();
      if (cleanMobile) user.mobile = cleanMobile;
      user.householdId = household._id;
      await user.save();
    }

    household.userId = user._id;
    await household.save();

    // Immediately evaluate live Open-Meteo Weather + GloFAS Flood + Elevation + IDRN telemetry and generate real-time alert
    try {
      await evaluateAndAutoAlert(household, { autoCreateAlert: true });
    } catch {
      await Alert.create({
        householdId: household._id,
        stage: household.currentRiskStage,
        type: household.currentRiskStage === 'green' ? 'all_clear' : 'flood',
        title: 'Initial Structural & Geographical Risk Assessment Completed',
        whatIsHappening: 'Your household profile, building structure, and surrounding terrain have been analyzed.',
        hazardLocation: `${address.locality}, ${address.city}`,
        whyReceiving: household.geographicalAssessment.riskSummary,
        potentialImpact: 'Localized drainage overflow or structural vulnerability during heavy monsoon or cyclonic rainfall.',
        recommendedAction: 'Review your recommended accessible shelter and keep your communication preferences enabled.',
        evacuationRecommended: household.currentRiskStage === 'red' || household.currentRiskStage === 'orange',
        evacuationInstructed: false,
        status: 'active',
        isSimulatedDemo: false,
      });
    }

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

// PUT /api/households/:id — Update household profile, address, members, occupants & dynamically re-assess
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const updates = { ...req.body };
    const household = await Household.findById(req.params.id);
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const addressChanged =
      updates.address &&
      (updates.address.street !== household.address?.street ||
        updates.address.locality !== household.address?.locality ||
        updates.address.city !== household.address?.city ||
        updates.address.state !== household.address?.state ||
        updates.address.pinCode !== household.address?.pinCode);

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

    // Always re-geocode when address is submitted (unless explicit coordinates were supplied)
    if (updates.address && !updates.coordinates) {
      const addr = household.address || {};
      const candidateQueries = [
        [addr.street, addr.locality, addr.city, addr.state, addr.pinCode].filter(Boolean).join(', '),
        [addr.locality, addr.state, 'India'].filter(Boolean).join(', '),
        [addr.locality, addr.city, addr.state].filter(Boolean).join(', '),
        [addr.locality, 'India'].filter(Boolean).join(', '),
        [addr.city, addr.district, addr.state].filter(Boolean).join(', '),
        [addr.city, addr.state].filter(Boolean).join(', '),
        addr.pinCode ? `${addr.pinCode}, India` : '',
      ].filter(Boolean);

      for (const q of candidateQueries) {
        const geo = await geocodeAddress(q);
        if (geo.ok && geo.results && geo.results[0]) {
          household.coordinates = {
            lat: geo.results[0].lat,
            lng: geo.results[0].lng,
          };
          break;
        }
      }
    }

    if (updates.address || updates.coordinates || updates.members || updates.houseDetails) {
      const lat = household.coordinates?.lat || 12.9781;
      const lng = household.coordinates?.lng || 80.2202;
      const locality = household.address?.locality || 'Velachery';

      const [elevRes, surroundings, shelters] = await Promise.all([
        fetchElevation(lat, lng),
        fetchSurroundingFeatures(lat, lng, locality),
        Shelter.find(),
      ]);

      household.geographicalAssessment = buildGeographicalAssessment(household, {
        elevationMeters: elevRes.elevationMeters,
        nearestWaterway: surroundings.nearestWaterway,
        nearbyRoads: surroundings.nearbyRoads,
      });

      if (shelters.length > 0) {
        const ranked = rankSheltersForHousehold(household, shelters);
        if (ranked[0]) {
          household.assignedShelterId = ranked[0]._id;
        }
      }
    }

    await household.save();

    // Dynamically re-evaluate live weather, river discharge, and IDRN risk & issue updated alert if needed
    if (updates.address || updates.coordinates || updates.members || updates.houseDetails) {
      await evaluateAndAutoAlert(household, { autoCreateAlert: true });
    }

    const populated = await Household.findById(household._id).populate('assignedShelterId');
    return res.json({ household: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

async function ensureAccurateCoordinates(household) {
  if (!household) return household;
  const city = (household.address?.city || '').toLowerCase();
  const lat = household.coordinates?.lat;
  const lng = household.coordinates?.lng;

  const isStuckHyderabad =
    !city.includes('hyderabad') &&
    Math.abs((lat || 0) - 17.4447) < 0.01 &&
    Math.abs((lng || 0) - 78.4664) < 0.01;
  const isStuckChennai =
    !city.includes('chennai') &&
    ((Math.abs((lat || 0) - 13.0827) < 0.01 && Math.abs((lng || 0) - 80.2707) < 0.01) ||
      (Math.abs((lat || 0) - 12.9791) < 0.01 && Math.abs((lng || 0) - 80.2214) < 0.01));

  if (isStuckHyderabad || isStuckChennai || !lat || !lng) {
    const q = [
      household.address?.street,
      household.address?.locality,
      household.address?.city,
      household.address?.state,
      household.address?.pinCode,
    ]
      .filter(Boolean)
      .join(', ');
    const geoRes = await geocodeAddress(q);
    if (geoRes.ok && geoRes.results?.[0]) {
      const nextCoords = { lat: geoRes.results[0].lat, lng: geoRes.results[0].lng };
      household.coordinates = nextCoords;
      const [liveElev, liveSurroundings] = await Promise.all([
        fetchElevation(nextCoords.lat, nextCoords.lng),
        fetchSurroundingFeatures(nextCoords.lat, nextCoords.lng, household.address?.locality || ''),
      ]);
      household.geographicalAssessment = buildGeographicalAssessment(household, {
        elevationMeters: liveElev.elevationMeters,
        nearestWaterway: liveSurroundings.nearestWaterway,
        nearbyRoads: liveSurroundings.nearbyRoads,
      });
      if (household.assignedShelterId) {
        const assigned = await Shelter.findById(household.assignedShelterId);
        if (
          assigned?.coordinates &&
          haversineDistanceKm(nextCoords.lat, nextCoords.lng, assigned.coordinates.lat, assigned.coordinates.lng) > 25
        ) {
          household.assignedShelterId = null;
        }
      }
      await household.save();
    }
  }
  return household;
}

// GET /api/households/:id/geographical-assessment
router.get('/:id/geographical-assessment', requireAuth, async (req, res) => {
  try {
    const household = await ensureAccurateCoordinates(await Household.findById(req.params.id));
    if (!household) return res.status(404).json({ error: 'Household not found' });

    const shelters = await Shelter.find();
    const lat = household.coordinates?.lat || 12.9781;
    const lng = household.coordinates?.lng || 80.2202;
    const locality = household.address?.locality || 'Velachery';
    const district = household.address?.district || household.address?.city || 'Chennai';
    const state = household.address?.state || 'Tamil Nadu';

    const [liveSurroundings, idrn] = await Promise.all([
      fetchSurroundingFeatures(lat, lng, locality),
      fetchIdrnDistrictData({ state, district, locality }),
    ]);

    const surroundings = {
      rivers: [
        {
          name: liveSurroundings.nearestWaterway || `${locality} River Tributary`,
          coords: [
            [lat + 0.008, lng - 0.012],
            [lat + 0.005, lng - 0.003],
            [lat + 0.004, lng + 0.009],
          ],
        },
      ],
      canalsAndDrains: [
        {
          name: household.geographicalAssessment?.drainageNetwork || `${locality} Main Stormwater Drain`,
          coords: [
            [lat - 0.003, lng - 0.007],
            [lat - 0.001, lng + 0.001],
            [lat + 0.002, lng + 0.008],
          ],
        },
      ],
      waterBodies: [
        { name: `${locality} Retention Basin`, lat: lat - 0.006, lng: lng - 0.005, radiusMeters: 320 },
      ],
      bridgesAndRoads: (liveSurroundings.nearbyRoads || [`${locality} Main Road`, 'Elevated Overpass']).map(
        (roadName, idx) => ({
          name: roadName,
          lat: lat + 0.002 + idx * 0.002,
          lng: lng + 0.004 - idx * 0.001,
          status: idx === 0 ? 'watch' : 'clear',
        })
      ),
    };

    return res.json({
      household,
      assessment: household.geographicalAssessment,
      surroundings,
      idrn,
      shelters,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/households/:id/historical-disasters
router.get('/:id/historical-disasters', requireAuth, async (req, res) => {
  try {
    const household = await ensureAccurateCoordinates(await Household.findById(req.params.id));
    if (!household) return res.status(404).json({ error: 'Household not found' });
    const history = await getHistoricalDisasters(household);
    return res.json(history);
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
