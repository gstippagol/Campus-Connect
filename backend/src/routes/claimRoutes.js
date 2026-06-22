import express from 'express';
import {
  createClaim, submitVerificationAnswer, getClaims, getClaim, getVerificationSession,
} from '../controllers/claimController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getClaims);
router.get('/:id', getClaim);
router.post('/', createClaim);
router.get('/session/:id', getVerificationSession);
router.post('/session/:sessionId/answer', submitVerificationAnswer);

export default router;
