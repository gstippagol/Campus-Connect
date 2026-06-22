import mongoose from 'mongoose';

const foundItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College', default: null },
    category: {
      type: String,
      required: true,
      enum: ['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'],
    },
    publicDescription: { type: String, required: true },
    publicImage: { url: String, publicId: String },
    foundLocation: { type: String, required: true },
    dateFound: { type: Date, required: true },
    hiddenDetails: {
      encrypted: String,
      iv: String,
      authTag: String,
    },
    status: {
      type: String,
      enum: ['active', 'claimed', 'returned', 'archived', 'deleted'],
      default: 'active',
    },
    reactions: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      type: { type: String, enum: ['like', 'helpful', 'hope'] },
    }],
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reports: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      reason: String,
      createdAt: { type: Date, default: Date.now },
    }],
    views: { type: Number, default: 0 },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

foundItemSchema.index({ publicDescription: 'text' });

export default mongoose.model('FoundItem', foundItemSchema);
