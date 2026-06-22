import mongoose from 'mongoose';

const lostItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College', default: null },
    itemName: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'],
    },
    description: { type: String, required: true },
    lastSeenLocation: { type: String, required: true },
    dateLost: { type: Date, required: true },
    images: [{ url: String, publicId: String }],
    rewardAmount: { type: Number, default: 0 },
    tags: [String],
    status: {
      type: String,
      enum: ['active', 'claimed', 'recovered', 'archived', 'deleted'],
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

lostItemSchema.index({ itemName: 'text', description: 'text', tags: 'text' });

export default mongoose.model('LostItem', lostItemSchema);
