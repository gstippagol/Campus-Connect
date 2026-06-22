import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    action: {
      type: String,
      required: true,
      enum: [
        'login', 'logout', 'register', 'claim', 'report_lost', 'report_found',
        'message', 'admin_action', 'password_change', 'profile_update',
        'claim_approve', 'claim_reject', 'user_suspend', 'user_ban', 'settings_change',
      ],
    },
    resource: String,
    resourceId: mongoose.Schema.Types.ObjectId,
    details: mongoose.Schema.Types.Mixed,
    ip: String,
    userAgent: String,
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1 });

export default mongoose.model('AuditLog', auditLogSchema);
