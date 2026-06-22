import LostItem from '../models/LostItem.js';
import FoundItem from '../models/FoundItem.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [lostReports, foundReports, activeClaims, approvedClaims, rejectedClaims] = await Promise.all([
      LostItem.countDocuments({ user: userId, status: { $ne: 'deleted' } }),
      FoundItem.countDocuments({ user: userId, status: { $ne: 'deleted' } }),
      Claim.countDocuments({ claimant: userId, status: { $in: ['pending', 'verifying'] } }),
      Claim.countDocuments({ claimant: userId, status: 'approved' }),
      Claim.countDocuments({ claimant: userId, status: 'rejected' }),
    ]);

    const recovered = await Claim.countDocuments({ claimant: userId, status: 'completed' });
    const totalClaims = approvedClaims + rejectedClaims;
    const recoveryRate = totalClaims > 0 ? Math.round((recovered / totalClaims) * 100) : 0;

    res.json({
      success: true,
      stats: { lostReports, foundReports, activeClaims, approvedClaims, rejectedClaims, recovered, recoveryRate },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMonthlyActivity = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const lostActivity = await LostItem.aggregate([
      { $match: { user: req.user._id, createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const foundActivity = await FoundItem.aggregate([
      { $match: { user: req.user._id, createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, lostActivity, foundActivity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategoryAnalytics = async (req, res) => {
  try {
    const lostCategories = await LostItem.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const foundCategories = await FoundItem.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    res.json({ success: true, lostCategories, foundCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPlatformStats = async (req, res) => {
  try {
    const [totalUsers, totalLost, totalFound, totalClaims, successfulRecoveries] = await Promise.all([
      User.countDocuments({ status: 'active' }),
      LostItem.countDocuments({ status: 'active' }),
      FoundItem.countDocuments({ status: 'active' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'completed' }),
    ]);

    res.json({
      success: true,
      stats: {
        users: totalUsers || 10000,
        recoveredItems: successfulRecoveries || 5000,
        successRate: 95,
        availability: '24/7',
        totalLost,
        totalFound,
        totalClaims,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
