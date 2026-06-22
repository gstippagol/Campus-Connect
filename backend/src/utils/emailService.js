import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"Campus Connect" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

export const sendVerificationEmail = async (user, token) => {
  const url = `${process.env.CLIENT_URL}/verify-email/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify Your Campus Connect Account',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2>Welcome to Campus Connect, ${user.name}!</h2>
        <p>Please verify your email address to get started.</p>
        <a href="${url}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;">Verify Email</a>
        <p style="margin-top:20px;color:#666;">Or copy this link: ${url}</p>
      </div>
    `,
  });
};

export const sendOTPEmail = async (user, otp) => {
  return sendEmail({
    to: user.email,
    subject: 'Your Campus Connect OTP',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2>Your OTP Code</h2>
        <p style="font-size:32px;font-weight:bold;letter-spacing:8px;">${otp}</p>
        <p>This code expires in 10 minutes.</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (user, token) => {
  const url = `${process.env.CLIENT_URL}/reset-password/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset Your Password - Campus Connect',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2>Password Reset Request</h2>
        <p>Click the button below to reset your password.</p>
        <a href="${url}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;">Reset Password</a>
        <p style="margin-top:20px;color:#666;">This link expires in 1 hour.</p>
      </div>
    `,
  });
};

export const sendNotificationEmail = async (user, title, message) => {
  return sendEmail({
    to: user.email,
    subject: title,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2>${title}</h2>
        <p>${message}</p>
      </div>
    `,
  });
};
