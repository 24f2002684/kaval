const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Household = require('../models/Household');
const Shelter = require('../models/Shelter');
const Alert = require('../models/Alert');
const SosRequest = require('../models/SosRequest');
const SmsMessage = require('../models/SmsMessage');
const SimulationState = require('../models/SimulationState');
const { buildGeographicalAssessment } = require('../services/assessmentService');

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  console.log('[Seed] Initializing sample OCTUS dataset in MongoDB...');

  const shelters = await Shelter.insertMany([
    {
      name: 'Begumpet Govt High School Relief Center',
      address: 'SP Road, Near Prakash Nagar Metro, Begumpet, Hyderabad 500016',
      locality: 'Begumpet',
      coordinates: { lat: 17.448, lng: 78.469 },
      capacity: 320,
      currentOccupancy: 145,
      facilities: ['Ground Floor Classrooms', 'Wheelchair Ramp', 'Medical First-Aid', 'Backup Generator', 'Clean Drinking Water'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: true,
      sanitationQuality: 'Accessible & Clean',
      contactNumber: '+91-40-2776-1022',
      status: 'open',
    },
    {
      name: 'Tolichowki Community Hall Emergency Shelter',
      address: 'Shaikpet Main Road, Tolichowki, Hyderabad 500008',
      locality: 'Tolichowki',
      coordinates: { lat: 17.4025, lng: 78.418 },
      capacity: 180,
      currentOccupancy: 112,
      facilities: ['First Floor Hall', 'Drinking Water', 'Food Kitchen'],
      wheelchairAccessible: false,
      groundFloorAvailable: false,
      medicalSupport: false,
      elderlyCare: false,
      sanitationQuality: 'Standard',
      contactNumber: '+91-40-2356-3310',
      status: 'open',
    },
    {
      name: 'LB Nagar GHMC Indoor Relief Pavilion',
      address: 'Inner Ring Road, LB Nagar, Hyderabad 500074',
      locality: 'LB Nagar',
      coordinates: { lat: 17.3485, lng: 78.55 },
      capacity: 500,
      currentOccupancy: 190,
      facilities: ['Medical Unit', 'Wheelchair Ramp', 'Elderly Resting Zone', 'Ground Floor Access', '24x7 Power'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: true,
      sanitationQuality: 'Medical Grade',
      contactNumber: '+91-40-2403-7000',
      status: 'open',
    },
    {
      name: 'Kukatpally Municipal Flood Shelter',
      address: 'KPHB Phase 3, Kukatpally, Hyderabad 500072',
      locality: 'Kukatpally',
      coordinates: { lat: 17.492, lng: 78.404 },
      capacity: 240,
      currentOccupancy: 218,
      facilities: ['Elevated Concrete Structure', 'Drinking Water', 'Medical Desk'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: false,
      sanitationQuality: 'Accessible & Clean',
      contactNumber: '+91-40-2305-8890',
      status: 'near_full',
    },
  ]);

  const demoPasswordHash = await bcrypt.hash('octus2026', 10);
  const legacyPasswordHash = await bcrypt.hash('kaval2026', 10);

  const primaryHouseholdData = {
    registrationId: 'OCT-HYD-1042',
    headName: 'Meenakshi Reddy',
    mobile: '+919840112233',
    email: 'resident@octus.demo',
    address: {
      houseNumber: 'No. 14',
      street: 'Balkampet Main Road',
      locality: 'Begumpet',
      city: 'Hyderabad',
      district: 'Hyderabad',
      state: 'Telangana',
      pinCode: '500016',
    },
    coordinates: { lat: 17.4447, lng: 78.4664 },
    registeredMemberCount: 4,
    currentOccupantCount: 4,
    members: [
      {
        name: 'Meenakshi Sundaram',
        age: 48,
        gender: 'Female',
        relationship: 'Head',
        mobilityStatus: 'independent',
        medicalNeeds: '',
        requiresAssistance: false,
        safetyCheckIn: 'preparing',
      },
      {
        name: 'Sundaram Natarajan',
        age: 52,
        gender: 'Male',
        relationship: 'Spouse',
        mobilityStatus: 'independent',
        medicalNeeds: '',
        requiresAssistance: false,
        safetyCheckIn: 'preparing',
      },
      {
        name: 'Lakshmi Natarajan',
        age: 75,
        gender: 'Female',
        relationship: 'Mother',
        mobilityStatus: 'slow_mobility',
        medicalNeeds: 'Arthritis & blood pressure medication; requires ground-floor access',
        requiresAssistance: true,
        safetyCheckIn: 'preparing',
      },
      {
        name: 'Karthik Sundaram',
        age: 19,
        gender: 'Male',
        relationship: 'Son',
        mobilityStatus: 'independent',
        medicalNeeds: '',
        requiresAssistance: false,
        safetyCheckIn: 'preparing',
      },
    ],
    documentInfo: {
      documentType: 'Ration Card',
      cardNumber: 'TN-CHN-0428-9914',
      fileName: 'ration_card_meenakshi_demo.jpg',
      fileType: 'image/jpeg',
      verified: true,
      uploadedAt: new Date(),
    },
    currentRiskStage: 'orange',
    riskScore: 74,
    evacuationStatus: 'preparing',
    assignedShelterId: shelters[0]._id,
    communicationPrefs: {
      inApp: true,
      push: true,
      sms: true,
      preferredLanguage: 'en',
    },
  };
  primaryHouseholdData.geographicalAssessment = buildGeographicalAssessment(primaryHouseholdData);

  const secondaryHouseholds = [
    {
      registrationId: 'OCT-HYD-1043',
      headName: 'Raghavan Rao',
      mobile: '+919840223344',
      email: 'raghavan@octus.demo',
      address: {
        houseNumber: '22B',
        street: 'Musi Bank Road',
        locality: 'Tolichowki',
        city: 'Hyderabad',
        district: 'Hyderabad',
        state: 'Telangana',
        pinCode: '500008',
      },
      coordinates: { lat: 17.3996, lng: 78.4148 },
      registeredMemberCount: 3,
      currentOccupantCount: 3,
      members: [
        { name: 'Raghavan Rao', age: 68, gender: 'Male', relationship: 'Head', mobilityStatus: 'wheelchair', medicalNeeds: 'Wheelchair user', requiresAssistance: true },
        { name: 'Vasantha Rao', age: 63, gender: 'Female', relationship: 'Spouse', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Ananya Rao', age: 29, gender: 'Female', relationship: 'Daughter', mobilityStatus: 'independent', requiresAssistance: false },
      ],
      currentRiskStage: 'red',
      riskScore: 89,
      evacuationStatus: 'need_assistance',
      assignedShelterId: shelters[2]._id,
    },
    {
      registrationId: 'OCT-HYD-1044',
      headName: 'Farida Begum',
      mobile: '+919840334455',
      email: 'farida@octus.demo',
      address: {
        houseNumber: '7',
        street: 'Lake View Cross Rd',
        locality: 'LB Nagar',
        city: 'Hyderabad',
        district: 'Rangareddy',
        state: 'Telangana',
        pinCode: '500074',
      },
      coordinates: { lat: 17.3457, lng: 78.5522 },
      registeredMemberCount: 5,
      currentOccupantCount: 4,
      members: [
        { name: 'Farida Begum', age: 41, gender: 'Female', relationship: 'Head', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Imran Ali', age: 45, gender: 'Male', relationship: 'Spouse', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Zoya Ali', age: 4, gender: 'Female', relationship: 'Daughter', mobilityStatus: 'infant_care', requiresAssistance: true },
        { name: 'Ayaan Ali', age: 11, gender: 'Male', relationship: 'Son', mobilityStatus: 'independent', requiresAssistance: false },
      ],
      currentRiskStage: 'yellow',
      riskScore: 46,
      evacuationStatus: 'not_needed',
      assignedShelterId: shelters[2]._id,
    },
    {
      registrationId: 'OCT-HYD-1045',
      headName: 'Senthil Kumar',
      mobile: '+919840445566',
      email: 'senthil@octus.demo',
      address: {
        houseNumber: '45',
        street: 'KPHB Phase 3',
        locality: 'Kukatpally',
        city: 'Hyderabad',
        district: 'Medchal-Malkajgiri',
        state: 'Telangana',
        pinCode: '500072',
      },
      coordinates: { lat: 17.4948, lng: 78.3996 },
      registeredMemberCount: 2,
      currentOccupantCount: 2,
      members: [
        { name: 'Senthil Kumar', age: 34, gender: 'Male', relationship: 'Head', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Priya Senthil', age: 31, gender: 'Female', relationship: 'Spouse', mobilityStatus: 'independent', requiresAssistance: false },
      ],
      currentRiskStage: 'green',
      riskScore: 19,
      evacuationStatus: 'not_needed',
      assignedShelterId: shelters[3]._id,
    },
  ].map((h) => ({ ...h, geographicalAssessment: buildGeographicalAssessment(h) }));

  const createdHouseholds = await Household.insertMany([primaryHouseholdData, ...secondaryHouseholds]);
  const primaryHousehold = createdHouseholds[0];

  await User.insertMany([
    {
      name: 'Meenakshi Reddy',
      email: 'resident@octus.demo',
      mobile: '+919840112233',
      passwordHash: demoPasswordHash,
      role: 'household',
      householdId: primaryHousehold._id,
    },
    {
      name: 'District Disaster Officer (Hyderabad)',
      email: 'authority@octus.demo',
      mobile: '+919840999000',
      passwordHash: demoPasswordHash,
      role: 'authority',
      householdId: null,
    },
    {
      name: 'Meenakshi Reddy (Legacy)',
      email: 'resident@kaval.demo',
      mobile: '+919840112234',
      passwordHash: legacyPasswordHash,
      role: 'household',
      householdId: primaryHousehold._id,
    },
    {
      name: 'District Disaster Officer (Legacy)',
      email: 'authority@kaval.demo',
      mobile: '+919840999001',
      passwordHash: legacyPasswordHash,
      role: 'authority',
      householdId: null,
    },
  ]);

  await Alert.insertMany([
    {
      householdId: primaryHousehold._id,
      stage: 'orange',
      type: 'flood',
      title: 'Elevated Flood & Drainage Risk — Prepare for Possible Evacuation',
      whatIsHappening: 'Sustained heavy monsoon rainfall and Musi / Hussain Sagar nala outflow are impacting Begumpet, Hyderabad.',
      hazardLocation: 'Begumpet & Balkampet Nala Storm Drain Corridor, Hyderabad',
      whyReceiving: 'Your house is in a low-lying zone near the Begumpet nala corridor and includes an elderly resident (age 75) with slow mobility.',
      potentialImpact: 'Drainage overflow may flood ground-floor entryways and cut off low-lying approach roads within 3–4 hours.',
      recommendedAction: 'Pack essential medicines, drinking water, and documents. Prepare early assisted movement to Begumpet Govt High School Relief Center (ground-floor & medical aid available).',
      evacuationRecommended: true,
      evacuationInstructed: false,
      status: 'active',
      isSimulatedDemo: false,
    },
    {
      householdId: primaryHousehold._id,
      stage: 'yellow',
      type: 'flood',
      title: 'Monsoon Depression — Potential Threat Developing',
      whatIsHappening: 'A Bay of Bengal depression is bringing intense rainbands across Telangana and Greater Hyderabad.',
      hazardLocation: 'Greater Hyderabad / Musi River Basin',
      whyReceiving: 'Your registered locality is within the heavy rainfall advisory zone.',
      potentialImpact: 'Intermittent power fluctuations and localized street waterlogging.',
      recommendedAction: 'Charge mobile devices, store clean drinking water, and review your family evacuation checklist.',
      evacuationRecommended: false,
      evacuationInstructed: false,
      status: 'acknowledged',
      isSimulatedDemo: false,
      issuedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
  ]);

  await SosRequest.insertMany([
    {
      ticketId: 'SOS-2026-081',
      householdId: createdHouseholds[1]._id,
      registrationId: 'OCT-HYD-1043',
      headName: 'Raghavan Rao',
      contactNumber: '+919840223344',
      location: {
        address: '22B, Musi Bank Road, Tolichowki, Hyderabad 500008',
        lat: 17.3996,
        lng: 78.4148,
      },
      peopleCount: 3,
      emergencyType: 'evacuation_assist',
      injuredOrTrapped: false,
      elderlyOrDisabledNeed: true,
      additionalInfo: 'Water entering ground floor; 68-year-old wheelchair user needs accessible transport to LB Nagar GHMC relief camp.',
      status: 'assigned',
      assignedTeam: 'TSDRF Unit Alpha-4 (Wheelchair Rescue Van)',
    },
    {
      ticketId: 'SOS-2026-082',
      householdId: createdHouseholds[2]._id,
      registrationId: 'OCT-HYD-1044',
      headName: 'Farida Begum',
      contactNumber: '+919840334455',
      location: {
        address: '7, Lake View Cross Rd, LB Nagar, Hyderabad 500074',
        lat: 17.3457,
        lng: 78.5522,
      },
      peopleCount: 4,
      emergencyType: 'medical',
      injuredOrTrapped: false,
      elderlyOrDisabledNeed: true,
      additionalInfo: 'Infant fever and road outside is knee-deep; requesting medical kit or pickup.',
      status: 'pending',
    },
  ]);

  await SmsMessage.insertMany([
    {
      householdId: primaryHousehold._id,
      mobile: '+919840112233',
      sender: 'system',
      text: 'OCTUS ALERT (ORANGE): Heavy rain near Begumpet, Hyderabad. Your house is in a low-lying zone. Prepare medicines & IDs. Reply SHELTER for accessible shelter info.',
      intent: 'alert_broadcast',
      isSimulated: false,
    },
    {
      householdId: primaryHousehold._id,
      mobile: '+919840112233',
      sender: 'user',
      text: 'What should I take when evacuating?',
      intent: 'packing_checklist',
      isSimulated: false,
    },
    {
      householdId: primaryHousehold._id,
      mobile: '+919840112233',
      sender: 'system',
      text: 'Please carry essential medicines, drinking water, identification documents, necessary clothing, and supplies for your family. Keep Lakshmi’s arthritis/BP medicine handy.',
      intent: 'packing_checklist',
      isSimulated: false,
    },
  ]);

  await SimulationState.create({
    key: 'global',
    activeScenario: 'normal',
    cycloneName: 'Hyderabad Musi Basin Live',
    windSpeedKmh: 28,
    rainfallMmHr: 22,
    accumulatedRainfallMm: 94,
    riverLevelMeters: 3.8,
    riverDangerMarkMeters: 5.2,
    cycloneTrack: [
      { timeLabel: '-12h', lat: 17.15, lng: 78.95, windKmh: 22, category: 'Monsoon Trough' },
      { timeLabel: '-6h', lat: 17.3, lng: 78.7, windKmh: 26, category: 'Heavy Rainband' },
      { timeLabel: 'Now', lat: 17.44, lng: 78.46, windKmh: 28, category: 'Active Cell' },
    ],
    timelineEvents: [],
  });

  console.log('[Seed] Sample dataset ready.');
}

module.exports = { seedIfEmpty };
