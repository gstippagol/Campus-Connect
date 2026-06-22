import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import LostItem from '../models/LostItem.js';
import FoundItem from '../models/FoundItem.js';
import Claim from '../models/Claim.js';
import VerificationSession from '../models/VerificationSession.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import AuditLog from '../models/AuditLog.js';
import Settings from '../models/Settings.js';
import Notification from '../models/Notification.js';
import { generateAccessToken } from '../utils/generateToken.js';
import { createAuditLog } from '../middleware/auditLog.js';
import { createNotification } from '../services/notificationService.js';
import bcrypt from 'bcryptjs';

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Admin account deactivated' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const accessToken = generateAccessToken(admin._id, admin.role);
    await createAuditLog({ admin, action: 'login', resource: 'admin', resourceId: admin._id, req });

    res.json({
      success: true,
      accessToken,
      admin: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role, permissions: admin.permissions },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers, activeUsers, totalLost, totalFound, totalClaims,
      failedClaims, aiSessions, lostRecovered, foundReturned
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active', lastActive: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
      LostItem.countDocuments({ status: { $ne: 'deleted' } }),
      FoundItem.countDocuments({ status: { $ne: 'deleted' } }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'rejected' }),
      VerificationSession.countDocuments({ status: 'completed' }),
      LostItem.countDocuments({ status: 'recovered' }),
      FoundItem.countDocuments({ status: 'returned' })
    ]);

    const successfulRecoveries = lostRecovered + foundReturned;
    const totalResolvable = totalLost + totalFound;

    const approvedByAI = await VerificationSession.countDocuments({ result: 'approved' });
    const aiAccuracy = aiSessions > 0 ? Math.round((approvedByAI / aiSessions) * 100) : 0;
    const recoveryRate = totalResolvable > 0 ? Math.round((successfulRecoveries / totalResolvable) * 100) : 0;

    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const monthlyActivity = await Claim.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, activeUsers, totalLost, totalFound, totalClaims,
        successfulRecoveries, failedClaims, recoveryRate, aiAccuracy,
      },
      charts: { userGrowth, monthlyActivity },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .populate('college', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, users, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    let collegeApprovalStatus = undefined;
    if (status === 'banned' || status === 'suspended') {
      collegeApprovalStatus = 'rejected';
    } else if (status === 'active') {
      collegeApprovalStatus = 'approved';
    }

    const updateData = { status };
    if (collegeApprovalStatus) {
      updateData.collegeApprovalStatus = collegeApprovalStatus;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    await createAuditLog({
      admin: req.admin,
      action: req.body.status === 'banned' ? 'user_ban' : 'user_suspend',
      resource: 'user',
      resourceId: user._id,
      details: { status: req.body.status },
      req,
    });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Delete associated data first
    await Promise.all([
      LostItem.deleteMany({ user: user._id }),
      FoundItem.deleteMany({ user: user._id }),
      Claim.deleteMany({ user: user._id })
    ]);

    await user.deleteOne();

    await createAuditLog({
      admin: req.admin,
      action: 'user_delete',
      resource: 'user',
      resourceId: user._id,
      details: { email: user.email },
      req,
    });

    res.json({ success: true, message: 'User permanently deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('claimant', 'name email avatar')
      .populate('foundItem', 'publicDescription category')
      .populate('verificationSession')
      .sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const overrideClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

    claim.status = req.body.decision === 'approved' ? 'approved' : 'rejected';
    claim.aiDecision = req.body.decision;
    claim.chatUnlocked = req.body.decision === 'approved';
    claim.adminOverride = {
      overridden: true,
      admin: req.admin._id,
      decision: req.body.decision,
      reason: req.body.reason,
      overriddenAt: new Date(),
    };
    await claim.save();

    await createAuditLog({
      admin: req.admin,
      action: req.body.decision === 'approved' ? 'claim_approve' : 'claim_reject',
      resource: 'claim',
      resourceId: claim._id,
      details: { reason: req.body.reason, override: true },
      req,
    });

    res.json({ success: true, claim });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, action } = req.query;
    const query = action ? { action } : {};
    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await AuditLog.countDocuments(query);
    res.json({ success: true, logs, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const exportAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(1000);
    const csv = [
      'Date,Action,User,Admin,Resource,IP',
      ...logs.map((l) =>
        `${l.createdAt},${l.action},${l.user?.name || ''},${l.admin?.name || ''},${l.resource},${l.ip || ''}`
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAISettings = async (req, res) => {
  try {
    const threshold = await Settings.findOne({ key: 'ai_match_threshold' });
    const sessions = await VerificationSession.find({ status: 'completed' })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('claimant', 'name email');
    res.json({
      success: true,
      threshold: threshold?.value || 80,
      sessions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAIThreshold = async (req, res) => {
  try {
    const { threshold } = req.body;
    const validThresholds = [70, 75, 80, 85, 90];
    if (!validThresholds.includes(threshold)) {
      return res.status(400).json({ success: false, message: 'Invalid threshold value' });
    }

    await Settings.findOneAndUpdate(
      { key: 'ai_match_threshold' },
      { value: threshold, updatedBy: req.admin._id },
      { upsert: true }
    );

    await createAuditLog({
      admin: req.admin,
      action: 'settings_change',
      resource: 'settings',
      details: { ai_match_threshold: threshold },
      req,
    });

    res.json({ success: true, threshold });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendAnnouncement = async (req, res) => {
  try {
    const users = await User.find({ status: 'active' });
    for (const user of users) {
      await createNotification({
        recipientId: user._id,
        type: 'announcement',
        title: req.body.title,
        message: req.body.message,
        io: req.io,
      });
    }
    res.json({ success: true, message: `Announcement sent to ${users.length} users` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllChats = async (req, res) => {
  try {
    const chats = await Chat.find()
      .populate('participants', 'name email avatar')
      .populate('foundItem', 'publicDescription')
      .sort({ updatedAt: -1 });
    res.json({ success: true, chats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, deletedBy: req.admin._id },
      { new: true }
    );
    res.json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllLostItems = async (req, res) => {
  try {
    const items = await LostItem.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllFoundItems = async (req, res) => {
  try {
    const items = await FoundItem.find().select('-hiddenDetails').populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSuperAdmin = async (req, res) => {
  try {
    const existing = await Admin.findOne({ email: req.body.email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Admin already exists' });
    }

    const admin = await Admin.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: 'super_admin',
      permissions: ['users', 'items', 'claims', 'chats', 'notifications', 'analytics', 'settings', 'audit'],
    });

    res.status(201).json({ success: true, message: 'Super admin created', admin: { _id: admin._id, email: admin.email } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
