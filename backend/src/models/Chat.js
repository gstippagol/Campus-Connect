import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    claim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim' },
    foundItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoundItem' },
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    isActive: { type: Boolean, default: true },
    bannedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);
