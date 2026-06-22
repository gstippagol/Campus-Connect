import express from 'express';
import { getChats, getChat, sendMessage } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getChats);
router.get('/:id', getChat);
router.post('/:id/messages', upload.array('attachments', 3), sendMessage);

export default router;
