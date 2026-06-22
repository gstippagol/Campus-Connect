import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema(
  {
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    foundItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoundItem', required: true },
    lostItem: { type: mongoose.Schema.Types.ObjectId, ref: 'LostItem' },
    verificationSession: { type: mongoose.Schema.Types.ObjectId, ref: 'VerificationSession' },
    status: {
      type: String,
      enum: ['pending', 'verifying', 'approved', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    confidenceScore: { type: Number, default: 0 },
    aiDecision: { type: String, enum: ['approved', 'rejected', 'pending'], default: 'pending' },
    adminOverride: {
      overridden: { type: Boolean, default: false },
      admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
      decision: String,
      reason: String,
      overriddenAt: Date,
    },
    chatUnlocked: { type: Boolean, default: false },
    recoveredAt: Date,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model('Claim', claimSchema);
