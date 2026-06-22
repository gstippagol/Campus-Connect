import express from 'express';
import {
  collegeAdminLogin,
  getCollegeDashboard,
  getCollegeUsers,
  addCollegeStudent,
  updateStudentApproval,
  deleteCollegeStudent,
  getCollegeLostItems,
  getCollegeFoundItems,
  validateEmailKeyword,
  getCollegeClaims,
  updateCollegeClaim,
  getCollegeAnalytics,
  sendCollegeAnnouncement,
  getCollegeAuditLogs,
} from '../controllers/collegeController.js';
import { protectCollegeAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/admin/login', collegeAdminLogin);
router.post('/validate-email', validateEmailKeyword);

// Protected college admin routes
router.use(protectCollegeAdmin);
router.get('/admin/dashboard', getCollegeDashboard);
router.get('/admin/users', getCollegeUsers);
router.post('/admin/users', addCollegeStudent);
router.patch('/admin/users/:id/approval', updateStudentApproval);
router.delete('/admin/users/:id', deleteCollegeStudent);
router.get('/admin/lost-items', getCollegeLostItems);
router.get('/admin/found-items', protectCollegeAdmin, getCollegeFoundItems);

router.get('/admin/claims', protectCollegeAdmin, getCollegeClaims);
router.patch('/admin/claims/:id/override', protectCollegeAdmin, updateCollegeClaim);

router.get('/admin/analytics', protectCollegeAdmin, getCollegeAnalytics);
router.post('/admin/announcements', protectCollegeAdmin, sendCollegeAnnouncement);
router.get('/admin/audit-logs', protectCollegeAdmin, getCollegeAuditLogs);

export default router;
