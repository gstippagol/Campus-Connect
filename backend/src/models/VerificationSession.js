import mongoose from 'mongoose';

const verificationSessionSchema = new mongoose.Schema(
  {
    claim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    foundItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoundItem', required: true },
    messages: [{
      role: { type: String, enum: ['ai', 'user'], required: true },
      content: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
    }],
    questionsAsked: { type: Number, default: 0 },
    maxQuestions: { type: Number, default: 5 },
    status: {
      type: String,
      enum: ['active', 'completed', 'expired'],
      default: 'active',
    },
    confidenceScore: { type: Number, default: 0 },
    result: { type: String, enum: ['approved', 'rejected', 'pending'], default: 'pending' },
    matchDetails: [{
      field: String,
      userAnswer: String,
      matchScore: Number,
    }],
    completedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('VerificationSession', verificationSessionSchema);
