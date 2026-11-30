export type RiskStage = 'green' | 'yellow' | 'orange' | 'red';
export type UserRole = 'household' | 'authority';
export type EvacuationStatus =
  | 'not_needed'
  | 'preparing'
  | 'evacuating'
  | 'reached_shelter'
  | 'need_assistance';

export interface User {
  id: string;
  name: string;
  email?: string;
  mobile?: string;
  role: UserRole;
  householdId?: string | null;
}

export interface FamilyMember {
  _id?: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  relationship: string;
  mobilityStatus: 'independent' | 'slow_mobility' | 'wheelchair' | 'bedridden' | 'infant_care';
  medicalNeeds?: string;
  requiresAssistance: boolean;
  safetyCheckIn?: 'safe_at_home' | 'preparing' | 'evacuating' | 'at_shelter' | 'needs_help';
}

export interface GeographicalAssessment {
  elevationMeters: number;
  terrainType: string;
  isLowLying: boolean;
  nearestRiver: string;
  riverDistanceMeters: number;
  drainageNetwork: string;
  drainageDistanceMeters: number;
  nearbyRoadsAndBridges: string[];
  buildingType: string;
  floorLevel: string;
  historicalFloodExposure: string;
  riskSummary: string;
  assessedAt: string;
}

export interface EmergencyContact {
  _id?: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export interface HouseDetails {
  buildingAge: string;
  totalFloors: number;
  floorLevel: string;
  structureType: string;
  roofType: string;
  otherFamiliesLiving: boolean;
  otherFamiliesCount: number;
  totalBuildingOccupants: number;
  plinthLevel: string;
  hasBasement: boolean;
  hasBackupPowerAndWater: boolean;
}

export interface Household {
  _id: string;
  registrationId: string;
  headName: string;
  headDob?: string;
  mobile: string;
  email?: string;
  address: {
    houseNumber: string;
    street: string;
    locality: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
  };
  coordinates: { lat: number; lng: number };
  registeredMemberCount: number;
  currentOccupantCount: number;
  members: FamilyMember[];
  documentInfo?: {
    documentType: string;
    cardNumber: string;
    fileName: string;
    fileType: string;
    fileDataUrl?: string;
    verified: boolean;
    uploadedAt?: string;
  };
  geographicalAssessment: GeographicalAssessment;
  houseDetails?: HouseDetails;
  currentRiskStage: RiskStage;
  riskScore: number;
  evacuationStatus: EvacuationStatus;
  assignedShelterId?: Shelter | string | null;
  communicationPrefs: {
    inApp: boolean;
    push: boolean;
    sms: boolean;
    preferredLanguage: 'en' | 'ta' | 'hi';
  };
  safetyStatus: {
    allClear: boolean;
    lastCheckInAt: string;
    notes?: string;
  };
  emergencyContacts?: EmergencyContact[];
}

export interface AlertItem {
  _id: string;
  householdId?: string | null;
  stage: RiskStage;
  type: 'flood' | 'cyclone' | 'drainage' | 'evacuation' | 'all_clear';
  title: string;
  whatIsHappening: string;
  hazardLocation: string;
  whyReceiving: string;
  potentialImpact: string;
  recommendedAction: string;
  evacuationRecommended: boolean;
  evacuationInstructed: boolean;
  status: 'active' | 'acknowledged' | 'resolved';
  isSimulatedDemo: boolean;
  issuedAt: string;
}

export interface Shelter {
  _id: string;
  name: string;
  address: string;
  locality: string;
  coordinates: { lat: number; lng: number };
  capacity: number;
  currentOccupancy: number;
  facilities: string[];
  wheelchairAccessible: boolean;
  groundFloorAvailable: boolean;
  medicalSupport: boolean;
  elderlyCare: boolean;
  sanitationQuality: string;
  contactNumber: string;
  status: 'open' | 'near_full' | 'full';
  distanceKm?: number;
  remainingSeats?: number;
  suitabilityScore?: number;
  isRecommended?: boolean;
  suitabilityReasons?: string[];
  suitabilityWarnings?: string[];
}

export interface SosRequest {
  _id: string;
  ticketId: string;
  householdId?: Household | string | null;
  registrationId: string;
  headName: string;
  contactNumber: string;
  location: { address: string; lat: number; lng: number };
  peopleCount: number;
  emergencyType: 'flood_trapped' | 'medical' | 'structural' | 'evacuation_assist' | 'cyclone_damage';
  injuredOrTrapped: boolean;
  elderlyOrDisabledNeed: boolean;
  additionalInfo?: string;
  status: 'pending' | 'acknowledged' | 'assigned' | 'in_progress' | 'resolved';
  assignedTeam?: string;
  resolutionNotes?: string;
  notifiedContacts?: Array<{
    name: string;
    relationship?: string;
    phone: string;
    channel?: string;
    message?: string;
    notifiedAt?: string;
    status?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface SmsMessage {
  _id: string;
  mobile: string;
  sender: 'user' | 'system';
  text: string;
  intent?: string;
  isSimulated: boolean;
  createdAt: string;
}

export interface SimulationState {
  activeScenario: 'normal' | 'cyclone_watch' | 'severe_flood' | 'all_clear';
  cycloneName: string;
  windSpeedKmh: number;
  rainfallMmHr: number;
  accumulatedRainfallMm: number;
  riverLevelMeters: number;
  riverDangerMarkMeters: number;
  cycloneTrack: Array<{
    timeLabel: string;
    lat: number;
    lng: number;
    windKmh: number;
    category: string;
  }>;
  timelineEvents: Array<{
    time: string;
    title: string;
    detail: string;
    stage: RiskStage;
  }>;
}
