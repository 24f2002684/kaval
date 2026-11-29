const mongoose = require('mongoose');

const sosRequestSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    householdId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Household',
      default: null,
    },
    registrationId: { type: String, required: true },
    headName: { type: String, required: true },
    contactNumber: { type: String, required: true },
    location: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    peopleCount: { type: Number, required: true, min: 1 },
    emergencyType: {
      type: String,
      enum: ['flood_trapped', 'medical', 'structural', 'evacuation_assist', 'cyclone_damage'],
      required: true,
    },
    injuredOrTrapped: { type: Boolean, default: false },
    elderlyOrDisabledNeed: { type: Boolean, default: false },
    additionalInfo: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'acknowledged', 'assigned', 'in_progress', 'resolved'],
      default: 'pending',
    },
    assignedTeam: { type: String, default: '' },
    resolutionNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SosRequest', sosRequestSchema);
