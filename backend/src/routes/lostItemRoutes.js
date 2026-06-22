import express from 'express';
import {
  createLostItem, getLostItems, getLostItem, updateLostItem,
  deleteLostItem, archiveLostItem, toggleBookmark, addReaction, getMyLostItems,
} from '../controllers/lostItemController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, getLostItems);
router.get('/my', protect, getMyLostItems);
router.get('/:id', getLostItem);
router.post('/', protect, upload.array('images', 5), createLostItem);
router.put('/:id', protect, updateLostItem);
router.delete('/:id', protect, deleteLostItem);
router.patch('/:id/archive', protect, archiveLostItem);
router.post('/:id/bookmark', protect, toggleBookmark);
router.post('/:id/reaction', protect, addReaction);

export default router;
