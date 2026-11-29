const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    mobile: { type: String, trim: true, sparse: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['household', 'authority'],
      default: 'household',
      required: true,
    },
    householdId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Household',
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ mobile: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('User', userSchema);
