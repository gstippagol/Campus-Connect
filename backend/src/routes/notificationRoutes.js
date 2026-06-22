import express from 'express';
import { getNotifications, readNotification, readAllNotifications } from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/:id/read', readNotification);
router.put('/read-all', readAllNotifications);

export default router;
