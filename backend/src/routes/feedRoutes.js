import express from 'express';
import { getFeed, globalSearch } from '../controllers/feedController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getFeed);
router.get('/search', protect, globalSearch);

export default router;
