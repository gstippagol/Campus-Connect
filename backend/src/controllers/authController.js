import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import College from '../models/College.js';
import { sendTokenResponse, generateAccessToken } from '../utils/generateToken.js';
import { sendVerificationEmail, sendOTPEmail, sendPasswordResetEmail } from '../utils/emailService.js';
import { createAuditLog } from '../middleware/auditLog.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, institution, department, usn } = req.body;

    // Find a college whose keyword appears in the email
    const colleges = await College.find({ isActive: true });
    const emailLower = email.toLowerCase();
    const matchedCollege = colleges.find((c) => emailLower.includes(c.emailKeyword));

    if (!matchedCollege) {
      return res.status(400).json({
        success: false,
        message:
          'Your email does not match any registered institute. Please contact your institution admin or use your college-issued email.',
      });
    }

    // Block duplicate email
    const existingEmail = await User.findOne({ email: emailLower });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please login or use a different email.',
      });
    }

    // Block duplicate USN (within the same college)
    if (usn) {
      const existingUSN = await User.findOne({ usn: usn.toUpperCase(), college: matchedCollege._id });
      if (existingUSN) {
        return res.status(400).json({
          success: false,
          message: `USN "${usn.toUpperCase()}" is already registered in ${matchedCollege.name}. Each USN can only be used once.`,
        });
      }
    }

    // Create user with PENDING status — requires college admin approval
    const user = await User.create({
      name,
      email: emailLower,
      password,
      institution: institution || matchedCollege.name,
      department: department || '',
      usn: usn ? usn.toUpperCase() : '',
      college: matchedCollege._id,
      collegeApprovalStatus: 'pending',  // must be approved by college admin
      status: 'active',
    });

    await createAuditLog({ user, action: 'register', resource: 'user', resourceId: user._id, req });

    // Return success but NOT a login token — user must wait for approval
    return res.status(201).json({
      success: true,
      pending: true,
      message: `Your account has been submitted for approval to ${matchedCollege.name}. You will be able to login once the college admin approves your request.`,
      college: matchedCollege.name,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: 'Account has been banned' });
    }

    // Block login if approval is still pending
    if (user.collegeApprovalStatus === 'pending') {
      return res.status(403).json({
        success: false,
        pending: true,
        message: 'Your account is pending approval from your college admin. Please wait for approval before logging in.',
      });
    }

    // Block login if approval was rejected
    if (user.collegeApprovalStatus === 'rejected') {
      return res.status(403).json({
        success: false,
        rejected: true,
        message: 'Your account registration has been rejected by the college admin. Please contact your institution for assistance.',
      });
    }

    user.devices.push({ userAgent: req.headers['user-agent'], ip: req.ip, lastLogin: new Date() });
    user.lastActive = new Date();
    user.isOnline = true;
    await user.save();

    await createAuditLog({ user, action: 'login', resource: 'user', resourceId: user._id, req });
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    req.user.isOnline = false;
    await req.user.save();
    await createAuditLog({ user: req.user, action: 'logout', resource: 'user', resourceId: req.user._id, req });
    res.cookie('refreshToken', '', { expires: new Date(0), httpOnly: true });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    res.json({ success: true, accessToken });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification token' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendOTP = async (req, res) => {
  try {
    const otp = req.user.generateOTP();
    await req.user.save();
    await sendOTPEmail(req.user, otp);
    res.json({ success: true, message: 'OTP sent to your email' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    if (req.user.otp !== hashedOTP || req.user.otpExpire < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    req.user.isVerified = true;
    req.user.otp = undefined;
    req.user.otpExpire = undefined;
    await req.user.save();

    res.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.json({ success: true, message: 'If email exists, reset link has been sent' });
    }

    const resetToken = user.getResetPasswordToken();
    await user.save();
    await sendPasswordResetEmail(user, resetToken);

    res.json({ success: true, message: 'Password reset email sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = req.body.newPassword;
    await user.save();
    await createAuditLog({ user, action: 'password_change', resource: 'user', resourceId: user._id, req });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfile = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, bio, phone, institution } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, phone, institution },
      { new: true, runValidators: true }
    );
    await createAuditLog({ user, action: 'profile_update', resource: 'user', resourceId: user._id, req });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const { uploadToCloudinary } = await import('../middleware/upload.js');
    const result = await uploadToCloudinary(req.file.buffer, 'campus-connect/avatars');
    const user = await User.findByIdAndUpdate(req.user._id, { avatar: result.secure_url }, { new: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
