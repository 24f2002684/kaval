const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    locality: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    capacity: { type: Number, required: true },
    currentOccupancy: { type: Number, default: 0 },
    facilities: { type: [String], default: [] },
    wheelchairAccessible: { type: Boolean, default: false },
    groundFloorAvailable: { type: Boolean, default: true },
    medicalSupport: { type: Boolean, default: false },
    elderlyCare: { type: Boolean, default: false },
    sanitationQuality: {
      type: String,
      enum: ['Standard', 'Accessible & Clean', 'Medical Grade'],
      default: 'Standard',
    },
    contactNumber: { type: String, default: '+91-44-2245-0100' },
    status: {
      type: String,
      enum: ['open', 'near_full', 'full'],
      default: 'open',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shelter', shelterSchema);
