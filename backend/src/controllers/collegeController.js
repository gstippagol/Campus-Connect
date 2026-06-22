import jwt from 'jsonwebtoken';
import College from '../models/College.js';
import User from '../models/User.js';
import LostItem from '../models/LostItem.js';
import FoundItem from '../models/FoundItem.js';
import Claim from '../models/Claim.js';
import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';
import { generateAccessToken } from '../utils/generateToken.js';

// ─── SUPER ADMIN: Manage Colleges ────────────────────────────────────────────

export const addCollege = async (req, res) => {
  try {
    const { name, emailKeyword, adminName, adminEmail, adminPassword, description } = req.body;

    if (!name || !emailKeyword || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = await College.findOne({
      $or: [{ emailKeyword: emailKeyword.toLowerCase() }, { adminEmail: adminEmail.toLowerCase() }],
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: existing.adminEmail === adminEmail.toLowerCase()
          ? 'Admin email already registered for another college'
          : 'Email keyword already used by another college',
      });
    }

    const college = await College.create({
      name,
      emailKeyword: emailKeyword.toLowerCase(),
      adminName,
      adminEmail,
      adminPassword,
      description: description || '',
      createdBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: 'College added successfully',
      college: {
        _id: college._id,
        name: college.name,
        emailKeyword: college.emailKeyword,
        adminName: college.adminName,
        adminEmail: college.adminEmail,
        isActive: college.isActive,
        createdAt: college.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllColleges = async (req, res) => {
  try {
    const colleges = await College.find().sort({ createdAt: -1 });

    // Attach student counts
    const collegesWithStats = await Promise.all(
      colleges.map(async (college) => {
        const studentCount = await User.countDocuments({ college: college._id });
        const lostCount = await LostItem.countDocuments({ college: college._id, status: { $ne: 'deleted' } });
        const foundCount = await FoundItem.countDocuments({ college: college._id, status: { $ne: 'deleted' } });
        return {
          ...college.toObject(),
          stats: { studentCount, lostCount, foundCount },
        };
      })
    );

    res.json({ success: true, colleges: collegesWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCollege = async (req, res) => {
  try {
    const { name, emailKeyword, adminName, adminEmail, adminPassword, description, isActive } = req.body;

    const college = await College.findById(req.params.id).select('+adminPassword');
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });

    if (name) college.name = name;
    if (emailKeyword) college.emailKeyword = emailKeyword.toLowerCase();
    if (adminName) college.adminName = adminName;
    if (adminEmail) college.adminEmail = adminEmail.toLowerCase();
    if (adminPassword) college.adminPassword = adminPassword; // will be hashed by pre-save
    if (description !== undefined) college.description = description;
    if (isActive !== undefined) college.isActive = isActive;

    await college.save();

    const safe = college.toObject();
    delete safe.adminPassword;

    res.json({ success: true, message: 'College updated', college: safe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCollege = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });

    await College.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'College deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const impersonateCollege = async (req, res) => {
  try {
    // Only super admins can do this
    if (req.admin?.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Only super admins can impersonate colleges' });
    }

    const college = await College.findById(req.params.id);
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });

    if (!college.isActive) {
      return res.status(403).json({ success: false, message: 'Cannot impersonate an inactive college' });
    }

    // Generate a college admin token
    const token = jwt.sign(
      { id: college._id, role: 'college_admin', type: 'college_admin', isImpersonating: true },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } // Short expiry for impersonation
    );

    // Log the impersonation action
    await AuditLog.create({
      action: 'admin_action',
      resource: 'impersonation',
      details: { targetCollege: college.name, superAdmin: req.admin._id },
      admin: req.admin._id
    });

    res.json({
      success: true,
      accessToken: token,
      message: `Impersonating ${college.name}`,
      college: {
        _id: college._id,
        name: college.name,
        adminName: college.adminName,
        adminEmail: college.adminEmail,
        emailKeyword: college.emailKeyword,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE ADMIN: Auth ─────────────────────────────────────────────────────

export const collegeAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const college = await College.findOne({ adminEmail: email.toLowerCase() }).select('+adminPassword');
    if (!college) {
      return res.status(401).json({ success: false, message: 'Invalid college admin credentials' });
    }

    if (!college.isActive) {
      return res.status(403).json({ success: false, message: 'This college account has been deactivated' });
    }

    const isMatch = await college.matchAdminPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid college admin credentials' });
    }

    const token = jwt.sign(
      { id: college._id, role: 'college_admin', type: 'college_admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      accessToken: token,
      college: {
        _id: college._id,
        name: college.name,
        adminName: college.adminName,
        adminEmail: college.adminEmail,
        emailKeyword: college.emailKeyword,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE ADMIN: Dashboard & Management ───────────────────────────────────

export const getCollegeDashboard = async (req, res) => {
  try {
    const collegeId = req.college._id;

    const [totalStudents, activeStudents, pendingStudents, totalLost, totalFound, lostRecovered, foundReturned] = await Promise.all([
      User.countDocuments({ college: collegeId }),
      User.countDocuments({ college: collegeId, status: 'active', collegeApprovalStatus: 'approved' }),
      User.countDocuments({ college: collegeId, collegeApprovalStatus: 'pending' }),
      LostItem.countDocuments({ college: collegeId, status: { $ne: 'deleted' } }),
      FoundItem.countDocuments({ college: collegeId, status: { $ne: 'deleted' } }),
      LostItem.countDocuments({ college: collegeId, status: 'recovered' }),
      FoundItem.countDocuments({ college: collegeId, status: 'returned' })
    ]);

    const successfulRecoveries = lostRecovered + foundReturned;
    const totalResolvable = totalLost + totalFound;
    const recoveryRate = totalResolvable > 0 ? Math.round((successfulRecoveries / totalResolvable) * 100) : 0;

    const recentStudents = await User.find({ college: collegeId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email avatar createdAt collegeApprovalStatus');

    const recentLostItems = await LostItem.find({ college: collegeId, status: { $ne: 'deleted' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name');

    const recentFoundItems = await FoundItem.find({ college: collegeId, status: { $ne: 'deleted' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('-hiddenDetails')
      .populate('user', 'name');

    res.json({
      success: true,
      stats: { totalStudents, activeStudents, pendingStudents, totalLost, totalFound, successfulRecoveries, recoveryRate },
      recentStudents,
      recentLostItems,
      recentFoundItems,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCollegeUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, approvalStatus, search } = req.query;
    const query = { college: req.college._id };

    if (status) query.status = status;
    if (approvalStatus) query.collegeApprovalStatus = approvalStatus;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('name email avatar usn department status collegeApprovalStatus createdAt lastActive');

    const total = await User.countDocuments(query);
    res.json({ success: true, users, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addCollegeStudent = async (req, res) => {
  try {
    const { name, email, password, usn, department } = req.body;
    
    // Check if email is already in use globally
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'This email is already registered' });
    }

    // Check if USN is already used in this college
    if (usn) {
      const usnExists = await User.findOne({ usn, college: req.college._id });
      if (usnExists) {
        return res.status(400).json({ success: false, message: `USN ${usn} is already registered in this college` });
      }
    }

    // Create the user already approved
    const user = await User.create({
      name,
      email,
      password,
      usn,
      department,
      college: req.college._id,
      collegeApprovalStatus: 'approved'
    });

    // Log the action
    await AuditLog.create({
      action: 'admin_action',
      resource: 'user',
      details: { action: 'manual_student_creation', targetUser: user._id },
      admin: req.admin?._id || req.college._id // Could be super admin impersonating, or college admin
    });

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        usn: user.usn,
        department: user.department,
        collegeApprovalStatus: user.collegeApprovalStatus
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStudentApproval = async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    if (!['approved', 'rejected'].includes(approvalStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status' });
    }

    const user = await User.findOne({ _id: req.params.id, college: req.college._id });
    if (!user) return res.status(404).json({ success: false, message: 'Student not found in your college' });

    user.collegeApprovalStatus = approvalStatus;
    if (approvalStatus === 'rejected') {
      user.status = 'suspended';
    } else if (approvalStatus === 'approved') {
      user.status = 'active';
    }
    await user.save();

    res.json({ success: true, message: `Student ${approvalStatus}`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCollegeStudent = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, college: req.college._id });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student not found in your college' });
    }

    // Delete associated data first
    await Promise.all([
      LostItem.deleteMany({ user: user._id }),
      FoundItem.deleteMany({ user: user._id }),
      Claim.deleteMany({ user: user._id })
    ]);

    await user.deleteOne();

    // Log the action
    await AuditLog.create({
      action: 'admin_action',
      resource: 'user',
      details: { action: 'delete_student', targetUser: req.params.id, email: user.email },
      admin: req.admin?._id || req.college._id
    });

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCollegeLostItems = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = { college: req.college._id, status: { $ne: 'deleted' } };

    if (status) query.status = status;

    const items = await LostItem.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await LostItem.countDocuments(query);
    res.json({ success: true, items, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCollegeFoundItems = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = { college: req.college._id, status: { $ne: 'deleted' } };

    if (status) query.status = status;

    const items = await FoundItem.find(query)
      .select('-hiddenDetails')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await FoundItem.countDocuments(query);
    res.json({ success: true, items, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Public: validate email keyword ──────────────────────────────────────────

export const validateEmailKeyword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    const colleges = await College.find({ isActive: true });
    const emailLower = email.toLowerCase();

    const matched = colleges.find((c) =>
      emailLower.includes(c.emailKeyword)
    );

    if (matched) {
      res.json({ success: true, matched: true, college: { _id: matched._id, name: matched.name } });
    } else {
      res.json({ success: true, matched: false });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// ─── COLLEGE ADMIN: Claims ───────────────────────────────────────────────────

export const getCollegeClaims = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    // To filter claims by college, we first need to find items belonging to this college
    const collegeFoundItems = await FoundItem.find({ college: req.college._id }).select('_id');
    const foundItemIds = collegeFoundItems.map(item => item._id);

    const query = { foundItem: { $in: foundItemIds } };
    if (status) query.status = status;

    const claims = await Claim.find(query)
      .populate('claimant', 'name email avatar')
      .populate('foundItem', 'publicDescription category')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Claim.countDocuments(query);
    res.json({ success: true, claims, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCollegeClaim = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision } = req.body; // 'approved' or 'rejected'

    const claim = await Claim.findById(id).populate('foundItem');
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

    // Ensure the claim belongs to the college
    if (claim.foundItem.college.toString() !== req.college._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    claim.status = decision;
    claim.adminOverride = {
      overridden: true,
      decision,
      reason: 'College Admin Override',
      overriddenAt: new Date()
    };

    if (decision === 'approved') {
      claim.foundItem.status = 'claimed';
      await claim.foundItem.save();
    } else if (decision === 'rejected') {
      claim.foundItem.status = 'active';
      await claim.foundItem.save();
    }

    await claim.save();
    res.json({ success: true, message: `Claim ${decision}`, claim });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE ADMIN: Analytics ────────────────────────────────────────────────

export const getCollegeAnalytics = async (req, res) => {
  try {
    const collegeId = req.college._id;

    const [totalUsers, totalLost, totalFound, claims] = await Promise.all([
      User.countDocuments({ college: collegeId }),
      LostItem.countDocuments({ college: collegeId }),
      FoundItem.countDocuments({ college: collegeId }),
      // Find claims for found items in this college
      FoundItem.find({ college: collegeId }).select('_id').then(items => 
        Claim.find({ foundItem: { $in: items.map(i => i._id) } })
      )
    ]);

    const resolvedClaims = claims.filter(c => c.status === 'completed' || c.status === 'approved').length;
    
    // Group by category for pie charts
    const categoryStats = await LostItem.aggregate([
      { $match: { college: collegeId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalLost,
        totalFound,
        totalClaims: claims.length,
        resolvedClaims
      },
      categoryStats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE ADMIN: Notifications ────────────────────────────────────────────

export const sendCollegeAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;
    
    // Find all users in the college
    const users = await User.find({ college: req.college._id }).select('_id');
    
    const notifications = users.map(user => ({
      recipient: user._id,
      type: 'system',
      title,
      message,
    }));

    await Notification.insertMany(notifications);

    // Also log this action
    await AuditLog.create({
      action: 'admin_action',
      resource: 'announcement',
      details: { title, target: 'college', count: users.length },
      admin: null // College admin isn't in Admin collection, maybe store in details
    });

    res.json({ success: true, message: `Announcement sent to ${users.length} users` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE ADMIN: Audit Logs ───────────────────────────────────────────────

export const getCollegeAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    
    // We need to find logs related to users in this college
    const collegeUsers = await User.find({ college: req.college._id }).select('_id');
    const userIds = collegeUsers.map(u => u._id);

    const logs = await AuditLog.find({ user: { $in: userIds } })
      .populate('user', 'name email usn')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await AuditLog.countDocuments({ user: { $in: userIds } });

    res.json({ success: true, logs, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
