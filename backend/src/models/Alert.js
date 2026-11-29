const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    householdId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Household',
      default: null,
    },
    stage: {
      type: String,
      enum: ['green', 'yellow', 'orange', 'red'],
      required: true,
    },
    type: {
      type: String,
      enum: ['flood', 'cyclone', 'drainage', 'evacuation', 'all_clear'],
      required: true,
    },
    title: { type: String, required: true },
    whatIsHappening: { type: String, required: true },
    hazardLocation: { type: String, required: true },
    whyReceiving: { type: String, required: true },
    potentialImpact: { type: String, required: true },
    recommendedAction: { type: String, required: true },
    evacuationRecommended: { type: Boolean, default: false },
    evacuationInstructed: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'acknowledged', 'resolved'],
      default: 'active',
    },
    isSimulatedDemo: { type: Boolean, default: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
