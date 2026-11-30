const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 120 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Other' },
    relationship: { type: String, required: true, trim: true },
    mobilityStatus: {
      type: String,
      enum: ['independent', 'slow_mobility', 'wheelchair', 'bedridden', 'infant_care'],
      default: 'independent',
    },
    medicalNeeds: { type: String, default: '' },
    requiresAssistance: { type: Boolean, default: false },
    safetyCheckIn: {
      type: String,
      enum: ['safe_at_home', 'preparing', 'evacuating', 'at_shelter', 'needs_help'],
      default: 'safe_at_home',
    },
  },
  { _id: true }
);

const householdSchema = new mongoose.Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    headName: { type: String, required: true, trim: true },
    headDob: { type: String, default: '' },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    address: {
      houseNumber: { type: String, required: true },
      street: { type: String, required: true },
      locality: { type: String, required: true },
      city: { type: String, required: true },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    registeredMemberCount: { type: Number, required: true, min: 1 },
    currentOccupantCount: { type: Number, required: true, min: 0 },
    members: { type: [familyMemberSchema], default: [] },
    documentInfo: {
      documentType: { type: String, default: 'Ration Card' },
      cardNumber: { type: String, default: '' },
      fileName: { type: String, default: '' },
      fileType: { type: String, default: '' },
      fileDataUrl: { type: String, default: '' },
      extractedRaw: { type: mongoose.Schema.Types.Mixed, default: null },
      verified: { type: Boolean, default: false },
      uploadedAt: { type: Date, default: null },
    },
    geographicalAssessment: {
      elevationMeters: { type: Number, default: 4.2 },
      terrainType: { type: String, default: 'Coastal Alluvial Plain' },
      isLowLying: { type: Boolean, default: true },
      nearestRiver: { type: String, default: 'Adyar River Tributary' },
      riverDistanceMeters: { type: Number, default: 680 },
      drainageNetwork: { type: String, default: 'Velachery Main Storm Drain' },
      drainageDistanceMeters: { type: Number, default: 190 },
      nearbyRoadsAndBridges: {
        type: [String],
        default: ['Velachery Main Road', '100 Feet Bypass Causeway', 'Vijayanagar Junction'],
      },
      buildingType: { type: String, default: 'Reinforced Concrete (Ground + 1)' },
      floorLevel: { type: String, default: 'Ground Floor' },
      historicalFloodExposure: { type: String, default: 'Moderate-to-High (2015, 2021, 2023)' },
      riskSummary: { type: String, default: '' },
      assessedAt: { type: Date, default: Date.now },
    },
    houseDetails: {
      buildingAge: { type: String, default: '5-15 years' },
      totalFloors: { type: Number, default: 2 },
      floorLevel: { type: String, default: 'Ground Floor' },
      structureType: { type: String, default: 'Reinforced Concrete (RCC)' },
      roofType: { type: String, default: 'Concrete Slab' },
      otherFamiliesLiving: { type: Boolean, default: false },
      otherFamiliesCount: { type: Number, default: 0 },
      totalBuildingOccupants: { type: Number, default: 0 },
      plinthLevel: { type: String, default: 'Level with street' },
      hasBasement: { type: Boolean, default: false },
      hasBackupPowerAndWater: { type: Boolean, default: false },
    },
    currentRiskStage: {
      type: String,
      enum: ['green', 'yellow', 'orange', 'red'],
      default: 'orange',
    },
    riskScore: { type: Number, default: 64, min: 0, max: 100 },
    evacuationStatus: {
      type: String,
      enum: ['not_needed', 'preparing', 'evacuating', 'reached_shelter', 'need_assistance'],
      default: 'preparing',
    },
    assignedShelterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shelter',
      default: null,
    },
    communicationPrefs: {
      inApp: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      preferredLanguage: { type: String, enum: ['en', 'ta', 'hi'], default: 'en' },
    },
    safetyStatus: {
      allClear: { type: Boolean, default: false },
      lastCheckInAt: { type: Date, default: Date.now },
      notes: { type: String, default: '' },
    },
    emergencyContacts: {
      type: [
        {
          name: { type: String, required: true, trim: true },
          relationship: { type: String, default: 'Relative', trim: true },
          phone: { type: String, required: true, trim: true },
          email: { type: String, default: '', trim: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Household', householdSchema);
