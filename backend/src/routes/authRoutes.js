import express from 'express';
import { body } from 'express-validator';
import {
  register, login, logout, refreshToken, verifyEmail, sendOTP, verifyOTP,
  forgotPassword, resetPassword, changePassword, getProfile, updateProfile, uploadAvatar, getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
], register);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
  validate,
], login);

router.post('/logout', protect, logout);
router.post('/refresh-token', refreshToken);
router.get('/verify-email/:token', verifyEmail);
router.post('/send-otp', protect, sendOTP);
router.post('/verify-otp', protect, [body('otp').notEmpty(), validate], verifyOTP);
router.post('/forgot-password', [body('email').isEmail(), validate], forgotPassword);
router.put('/reset-password/:token', [body('password').isLength({ min: 6 }), validate], resetPassword);
router.put('/change-password', protect, changePassword);
router.get('/me', protect, getMe);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);

export default router;
