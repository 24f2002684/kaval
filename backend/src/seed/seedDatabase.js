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
      name: 'Velachery Govt Higher Secondary School Relief Center',
      address: '100 Feet Road, Near Vijayanagar Bus Stand, Velachery, Chennai 600042',
      locality: 'Velachery',
      coordinates: { lat: 12.9845, lng: 80.2232 },
      capacity: 320,
      currentOccupancy: 145,
      facilities: ['Ground Floor Classrooms', 'Wheelchair Ramp', 'Medical First-Aid', 'Backup Generator', 'Clean Drinking Water'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: true,
      sanitationQuality: 'Accessible & Clean',
      contactNumber: '+91-44-2245-1022',
      status: 'open',
    },
    {
      name: 'Taramani Community Hall Emergency Shelter',
      address: '2nd Main Road, Taramani, Chennai 600113',
      locality: 'Taramani',
      coordinates: { lat: 12.9862, lng: 80.2435 },
      capacity: 180,
      currentOccupancy: 112,
      facilities: ['First Floor Hall', 'Drinking Water', 'Food Kitchen'],
      wheelchairAccessible: false,
      groundFloorAvailable: false,
      medicalSupport: false,
      elderlyCare: false,
      sanitationQuality: 'Standard',
      contactNumber: '+91-44-2254-3310',
      status: 'open',
    },
    {
      name: 'Guindy Anna University Relief Pavilion',
      address: 'Sardar Patel Road, Guindy, Chennai 600025',
      locality: 'Guindy',
      coordinates: { lat: 13.0102, lng: 80.2354 },
      capacity: 500,
      currentOccupancy: 190,
      facilities: ['Medical Unit', 'Wheelchair Ramp', 'Elderly Resting Zone', 'Ground Floor Access', '24x7 Power'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: true,
      sanitationQuality: 'Medical Grade',
      contactNumber: '+91-44-2235-7000',
      status: 'open',
    },
    {
      name: 'Pallikaranai Cyclone Shelter',
      address: 'Velachery-Tambaram Main Road, Pallikaranai, Chennai 600100',
      locality: 'Pallikaranai',
      coordinates: { lat: 12.9428, lng: 80.2115 },
      capacity: 240,
      currentOccupancy: 218,
      facilities: ['Elevated Concrete Structure', 'Drinking Water', 'Medical Desk'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: false,
      sanitationQuality: 'Accessible & Clean',
      contactNumber: '+91-44-2246-8890',
      status: 'near_full',
    },
  ]);

  const demoPasswordHash = await bcrypt.hash('octus2026', 10);
  const legacyPasswordHash = await bcrypt.hash('kaval2026', 10);

  const primaryHouseholdData = {
    registrationId: 'OCT-CHN-1042',
    headName: 'Meenakshi Sundaram',
    mobile: '+919840112233',
    email: 'resident@octus.demo',
    address: {
      houseNumber: 'No. 14',
      street: 'Gandhi Salai',
      locality: 'Ram Nagar, Velachery',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '600042',
    },
    coordinates: { lat: 12.9781, lng: 80.2202 },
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
      registrationId: 'OCT-CHN-1043',
      headName: 'Raghavan Krishnan',
      mobile: '+919840223344',
      email: 'raghavan@octus.demo',
      address: {
        houseNumber: '22B',
        street: 'Canal Bank Road',
        locality: 'Kotturpuram',
        city: 'Chennai',
        district: 'Chennai',
        state: 'Tamil Nadu',
        pinCode: '600085',
      },
      coordinates: { lat: 13.0165, lng: 80.2421 },
      registeredMemberCount: 3,
      currentOccupantCount: 3,
      members: [
        { name: 'Raghavan Krishnan', age: 68, gender: 'Male', relationship: 'Head', mobilityStatus: 'wheelchair', medicalNeeds: 'Wheelchair user', requiresAssistance: true },
        { name: 'Vasantha Raghavan', age: 63, gender: 'Female', relationship: 'Spouse', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Ananya Raghavan', age: 29, gender: 'Female', relationship: 'Daughter', mobilityStatus: 'independent', requiresAssistance: false },
      ],
      currentRiskStage: 'red',
      riskScore: 89,
      evacuationStatus: 'need_assistance',
      assignedShelterId: shelters[2]._id,
    },
    {
      registrationId: 'OCT-CHN-1044',
      headName: 'Farida Begum',
      mobile: '+919840334455',
      email: 'farida@octus.demo',
      address: {
        houseNumber: '7',
        street: 'Lake View Cross St',
        locality: 'Pallikaranai',
        city: 'Chennai',
        district: 'Chennai',
        state: 'Tamil Nadu',
        pinCode: '600100',
      },
      coordinates: { lat: 12.9482, lng: 80.2094 },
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
      assignedShelterId: shelters[3]._id,
    },
    {
      registrationId: 'OCT-CHN-1045',
      headName: 'Senthil Kumar',
      mobile: '+919840445566',
      email: 'senthil@octus.demo',
      address: {
        houseNumber: '45',
        street: 'Sardar Patel Ave',
        locality: 'Guindy',
        city: 'Chennai',
        district: 'Chennai',
        state: 'Tamil Nadu',
        pinCode: '600025',
      },
      coordinates: { lat: 13.0085, lng: 80.2291 },
      registeredMemberCount: 2,
      currentOccupantCount: 2,
      members: [
        { name: 'Senthil Kumar', age: 34, gender: 'Male', relationship: 'Head', mobilityStatus: 'independent', requiresAssistance: false },
        { name: 'Priya Senthil', age: 31, gender: 'Female', relationship: 'Spouse', mobilityStatus: 'independent', requiresAssistance: false },
      ],
      currentRiskStage: 'green',
      riskScore: 19,
      evacuationStatus: 'not_needed',
      assignedShelterId: shelters[2]._id,
    },
  ].map((h) => ({ ...h, geographicalAssessment: buildGeographicalAssessment(h) }));

  const createdHouseholds = await Household.insertMany([primaryHouseholdData, ...secondaryHouseholds]);
  const primaryHousehold = createdHouseholds[0];

  await User.insertMany([
    {
      name: 'Meenakshi Sundaram',
      email: 'resident@octus.demo',
      mobile: '+919840112233',
      passwordHash: demoPasswordHash,
      role: 'household',
      householdId: primaryHousehold._id,
    },
    {
      name: 'District Disaster Officer (Chennai)',
      email: 'authority@octus.demo',
      mobile: '+919840999000',
      passwordHash: demoPasswordHash,
      role: 'authority',
      householdId: null,
    },
    {
      name: 'Meenakshi Sundaram (Legacy)',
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
      whatIsHappening: 'Sustained heavy rainfall (44 mm/hr, demo) and cyclonic winds (78 km/h) are affecting South Chennai.',
      hazardLocation: 'Ram Nagar & Velachery Main Storm Drain Corridor',
      whyReceiving: 'Your house is in a low-lying zone (3.3m elevation) 190m from the storm drain, and includes an elderly resident (age 75) with slow mobility.',
      potentialImpact: 'Drainage overflow may flood ground-floor entryways and cut off low-lying approach roads within 3–4 hours.',
      recommendedAction: 'Pack essential medicines, drinking water, and documents. Prepare early assisted movement to Velachery Govt Higher Secondary School Relief Center (ground-floor & medical aid available).',
      evacuationRecommended: true,
      evacuationInstructed: false,
      status: 'active',
      isSimulatedDemo: true,
    },
    {
      householdId: primaryHousehold._id,
      stage: 'yellow',
      type: 'cyclone',
      title: 'Cyclone Watch — Potential Threat Developing',
      whatIsHappening: 'A cyclonic circulation is approaching the coast with increasing wind gusts.',
      hazardLocation: 'Bay of Bengal / Chennai Coastal Belt',
      whyReceiving: 'Your registered locality is within the outer rainband forecast zone.',
      potentialImpact: 'Intermittent power fluctuations and localized street waterlogging.',
      recommendedAction: 'Charge mobile devices, store clean drinking water, and review your family evacuation checklist.',
      evacuationRecommended: false,
      evacuationInstructed: false,
      status: 'acknowledged',
      isSimulatedDemo: true,
      issuedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
  ]);

  await SosRequest.insertMany([
    {
      ticketId: 'SOS-2026-081',
      householdId: createdHouseholds[1]._id,
      registrationId: 'KVL-CHN-1043',
      headName: 'Raghavan Krishnan',
      contactNumber: '+919840223344',
      location: {
        address: '22B, Canal Bank Road, Kotturpuram, Chennai 600085',
        lat: 13.0165,
        lng: 80.2421,
      },
      peopleCount: 3,
      emergencyType: 'evacuation_assist',
      injuredOrTrapped: false,
      elderlyOrDisabledNeed: true,
      additionalInfo: 'Water entering ground floor; 68-year-old wheelchair user needs accessible transport to Guindy shelter.',
      status: 'assigned',
      assignedTeam: 'SDRF Unit Alpha-4 (Wheelchair Rescue Van)',
    },
    {
      ticketId: 'SOS-2026-082',
      householdId: createdHouseholds[2]._id,
      registrationId: 'KVL-CHN-1044',
      headName: 'Farida Begum',
      contactNumber: '+919840334455',
      location: {
        address: '7, Lake View Cross St, Pallikaranai, Chennai 600100',
        lat: 12.9482,
        lng: 80.2094,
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
      text: 'OCTUS ALERT (ORANGE): Heavy rain (44mm/hr, demo) near Ram Nagar, Velachery. Your house is in a low-lying zone. Prepare medicines & IDs. Reply SHELTER for accessible shelter info.',
      intent: 'alert_broadcast',
      isSimulated: true,
    },
    {
      householdId: primaryHousehold._id,
      mobile: '+919840112233',
      sender: 'user',
      text: 'What should I take when evacuating?',
      intent: 'packing_checklist',
      isSimulated: true,
    },
    {
      householdId: primaryHousehold._id,
      mobile: '+919840112233',
      sender: 'system',
      text: 'Please carry essential medicines, drinking water, identification documents, necessary clothing, and supplies for your family. Keep Lakshmi’s arthritis/BP medicine handy.',
      intent: 'packing_checklist',
      isSimulated: true,
    },
  ]);

  await SimulationState.create({
    key: 'global',
    activeScenario: 'cyclone_watch',
    cycloneName: 'Cyclone Michaung-Sim (Sample Data)',
    windSpeedKmh: 78,
    rainfallMmHr: 44,
    accumulatedRainfallMm: 162,
    riverLevelMeters: 4.8,
    riverDangerMarkMeters: 5.2,
    cycloneTrack: [
      { timeLabel: '-12h', lat: 11.4, lng: 82.1, windKmh: 58, category: 'Deep Depression' },
      { timeLabel: '-6h', lat: 12.1, lng: 81.3, windKmh: 68, category: 'Cyclonic Storm' },
      { timeLabel: 'Now', lat: 12.75, lng: 80.65, windKmh: 78, category: 'Cyclonic Storm' },
      { timeLabel: '+6h (Forecast)', lat: 13.05, lng: 80.25, windKmh: 85, category: 'Severe Storm' },
      { timeLabel: '+12h (Forecast)', lat: 13.45, lng: 79.85, windKmh: 62, category: 'Weakening Inland' },
    ],
    timelineEvents: [
      { time: '08:00 AM', title: 'Heavy Rainfall Warning Received', detail: 'Sample meteorological feed flagged intense rainband approaching Chennai coast.', stage: 'yellow' },
      { time: '10:00 AM', title: 'Rainfall Intensity Increased', detail: 'Hourly rainfall climbed from 18 mm/hr to 36 mm/hr across Velachery & Pallikaranai.', stage: 'yellow' },
      { time: '12:00 PM', title: 'Nearby Drainage Network Near Capacity', detail: 'Velachery Main Storm Drain reached 82% capacity; low-lying pockets flagged.', stage: 'orange' },
      { time: '02:00 PM', title: 'Household Risk Level Increased to Orange', detail: 'Personalized assessment escalated due to low elevation and elderly occupant mobility needs.', stage: 'orange' },
    ],
  });

  console.log('[Seed] Sample dataset ready.');
}

module.exports = { seedIfEmpty };
