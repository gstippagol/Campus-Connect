import express from 'express';
import {
  adminLogin, getAdminDashboard, getAllUsers, updateUserStatus, deleteUser,
  getAllClaims, overrideClaim, getAuditLogs, exportAuditLogs,
  getAISettings, updateAIThreshold, sendAnnouncement, getAllChats,
  deleteMessage, getAllLostItems, getAllFoundItems, createSuperAdmin,
} from '../controllers/adminController.js';
import {
  addCollege, getAllColleges, updateCollege, deleteCollege, impersonateCollege
} from '../controllers/collegeController.js';
import { protectAdmin, authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', adminLogin);
router.post('/setup', createSuperAdmin);

router.use(protectAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', authorizeAdmin('super_admin', 'moderator'), updateUserStatus);
router.delete('/users/:id', authorizeAdmin('super_admin'), deleteUser);
router.get('/claims', getAllClaims);
router.patch('/claims/:id/override', authorizeAdmin('super_admin', 'moderator'), overrideClaim);
router.get('/audit-logs', authorizeAdmin('super_admin'), getAuditLogs);
router.get('/audit-logs/export', authorizeAdmin('super_admin'), exportAuditLogs);
router.get('/ai-settings', getAISettings);
router.put('/ai-settings/threshold', authorizeAdmin('super_admin'), updateAIThreshold);
router.post('/announcements', authorizeAdmin('super_admin', 'moderator'), sendAnnouncement);
router.get('/chats', getAllChats);
router.delete('/messages/:id', authorizeAdmin('super_admin', 'moderator'), deleteMessage);
router.get('/lost-items', getAllLostItems);
router.get('/found-items', getAllFoundItems);

// College management (super admin)
router.get('/colleges', getAllColleges);
router.post('/colleges', authorizeAdmin('super_admin'), addCollege);
router.put('/colleges/:id', authorizeAdmin('super_admin'), updateCollege);
router.delete('/colleges/:id', authorizeAdmin('super_admin'), deleteCollege);
router.post('/colleges/:id/impersonate', authorizeAdmin('super_admin'), impersonateCollege);

export default router;

