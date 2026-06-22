import express from 'express';
import {
  createFoundItem, getFoundItems, getFoundItem, updateFoundItem,
  deleteFoundItem, getMyFoundItems, addReaction,
} from '../controllers/foundItemController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, getFoundItems);
router.get('/my', protect, getMyFoundItems);
router.get('/:id', getFoundItem);
router.post('/', protect, upload.single('publicImage'), createFoundItem);
router.put('/:id', protect, updateFoundItem);
router.delete('/:id', protect, deleteFoundItem);
router.post('/:id/reaction', protect, addReaction);

export default router;
