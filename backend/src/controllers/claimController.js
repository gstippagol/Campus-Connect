import Claim from '../models/Claim.js';
import FoundItem from '../models/FoundItem.js';
import VerificationSession from '../models/VerificationSession.js';
import Chat from '../models/Chat.js';
import { startVerificationSession, processVerificationAnswer } from '../services/aiService.js';
import { createNotification } from '../services/notificationService.js';
import { createAuditLog } from '../middleware/auditLog.js';
import { decrypt } from '../utils/encryption.js';

export const createClaim = async (req, res) => {
  try {
    const foundItem = await FoundItem.findById(req.body.foundItemId);
    if (!foundItem) return res.status(404).json({ success: false, message: 'Found item not found' });
    if (foundItem.user.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot claim your own found item' });
    }

    const existingClaim = await Claim.findOne({
      claimant: req.user._id,
      foundItem: foundItem._id,
      status: { $in: ['pending', 'verifying', 'approved'] },
    });
    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'You already have an active claim for this item' });
    }

    const claim = await Claim.create({
      claimant: req.user._id,
      foundItem: foundItem._id,
      lostItem: req.body.lostItemId,
      status: 'verifying',
    });

    const session = await VerificationSession.create({
      claim: claim._id,
      claimant: req.user._id,
      foundItem: foundItem._id,
    });

    claim.verificationSession = session._id;
    await claim.save();

    const firstQuestion = await startVerificationSession(session, foundItem);

    await createNotification({
      recipientId: foundItem.user,
      senderId: req.user._id,
      type: 'claim',
      title: 'New Claim on Your Found Item',
      message: `${req.user.name} has claimed your found item and is undergoing AI verification.`,
      link: `/claims/${claim._id}`,
      io: req.io,
    });

    await createAuditLog({ user: req.user, action: 'claim', resource: 'claim', resourceId: claim._id, req });

    res.status(201).json({
      success: true,
      claim,
      session: { _id: session._id, firstQuestion },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitVerificationAnswer = async (req, res) => {
  try {
    const session = await VerificationSession.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (session.claimant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (session.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Verification session is not active' });
    }

    const foundItem = await FoundItem.findById(session.foundItem);
    const hiddenDetails = decrypt(foundItem.hiddenDetails);

    // Collect all user answers so far for better fallback scoring
    const allUserAnswers = session.messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');

    const result = await processVerificationAnswer(session, req.body.answer, foundItem, allUserAnswers);

    if (result.completed) {
      const claim = await Claim.findById(session.claim);
      claim.confidenceScore = result.confidenceScore;
      claim.aiDecision = result.result;
      claim.status = result.result === 'approved' ? 'approved' : 'rejected';
      claim.chatUnlocked = result.result === 'approved';

      if (result.result === 'approved') {
        const chat = await Chat.create({
          participants: [claim.claimant, foundItem.user],
          claim: claim._id,
          foundItem: foundItem._id,
        });
        claim.chatUnlocked = true;

        await createNotification({
          recipientId: foundItem.user,
          senderId: req.user._id,
          type: 'claim_approved',
          title: 'Claim Approved - Chat Unlocked',
          message: `AI verified ownership with ${result.confidenceScore}% confidence. You can now chat securely.`,
          link: `/chat/${chat._id}`,
          io: req.io,
        });
      } else {
        await createNotification({
          recipientId: req.user._id,
          type: 'claim_rejected',
          title: 'Claim Rejected',
          message: `Verification failed with ${result.confidenceScore}% confidence (required: ${result.threshold}%).`,
          io: req.io,
        });
      }

      await claim.save();
    }

    res.json({ success: true, ...result, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('foundItem', 'publicDescription publicImage foundLocation category')
      .populate('verificationSession')
      .sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('foundItem', '-hiddenDetails')
      .populate('claimant', 'name avatar')
      .populate('verificationSession');
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });
    res.json({ success: true, claim });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVerificationSession = async (req, res) => {
  try {
    const session = await VerificationSession.findById(req.params.id);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (session.claimant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
