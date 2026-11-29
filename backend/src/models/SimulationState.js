const mongoose = require('mongoose');

const simulationStateSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    activeScenario: {
      type: String,
      enum: ['normal', 'cyclone_watch', 'severe_flood', 'all_clear'],
      default: 'cyclone_watch',
    },
    cycloneName: { type: String, default: 'Cyclone Michaung-Sim (Demo)' },
    windSpeedKmh: { type: Number, default: 78 },
    rainfallMmHr: { type: Number, default: 44 },
    accumulatedRainfallMm: { type: Number, default: 162 },
    riverLevelMeters: { type: Number, default: 4.8 },
    riverDangerMarkMeters: { type: Number, default: 5.2 },
    cycloneTrack: {
      type: [
        {
          timeLabel: String,
          lat: Number,
          lng: Number,
          windKmh: Number,
          category: String,
        },
      ],
      default: [],
    },
    timelineEvents: {
      type: [
        {
          time: String,
          title: String,
          detail: String,
          stage: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SimulationState', simulationStateSchema);
