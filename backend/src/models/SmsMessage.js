const mongoose = require('mongoose');

const smsMessageSchema = new mongoose.Schema(
  {
    householdId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Household',
      default: null,
    },
    mobile: { type: String, required: true },
    sender: { type: String, enum: ['user', 'system'], required: true },
    text: { type: String, required: true },
    intent: { type: String, default: 'general' },
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SmsMessage', smsMessageSchema);
