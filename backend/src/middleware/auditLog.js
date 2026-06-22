import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async ({ user, admin, action, resource, resourceId, details, req }) => {
  try {
    await AuditLog.create({
      user: user?._id || user,
      admin: admin?._id || admin,
      action,
      resource,
      resourceId,
      details,
      ip: req?.ip || req?.headers?.['x-forwarded-for'],
      userAgent: req?.headers?.['user-agent'],
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};

export const auditMiddleware = (action, resource) => {
  return async (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        createAuditLog({
          user: req.user,
          admin: req.admin,
          action,
          resource,
          resourceId: req.params?.id,
          details: { method: req.method, path: req.path },
          req,
        });
      }
    });
    next();
  };
};
