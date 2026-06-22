import express from 'express';
import { getDashboardStats, getMonthlyActivity, getCategoryAnalytics, getPlatformStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/platform-stats', getPlatformStats);
router.get('/stats', protect, getDashboardStats);
router.get('/monthly-activity', protect, getMonthlyActivity);
router.get('/category-analytics', protect, getCategoryAnalytics);

export default router;
