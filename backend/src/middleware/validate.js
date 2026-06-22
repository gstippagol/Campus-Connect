import { validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

export const isInstitutionalEmail = (email) => {
  const domains = (process.env.ALLOWED_EMAIL_DOMAINS || 'edu').split(',');
  const emailDomain = email.split('@')[1]?.toLowerCase();
  if (!emailDomain) return false;
  return domains.some((domain) => emailDomain.endsWith(domain.trim().toLowerCase()));
};
