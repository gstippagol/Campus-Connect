import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const collegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'College name is required'], trim: true },
    emailKeyword: {
      type: String,
      required: [true, 'Email keyword is required'],
      lowercase: true,
      trim: true,
    },
    // College admin credentials
    adminName: { type: String, required: [true, 'Admin name is required'], trim: true },
    adminEmail: {
      type: String,
      required: [true, 'Admin email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    adminPassword: { type: String, required: true, select: false },
    // Meta
    description: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

collegeSchema.pre('save', async function (next) {
  if (!this.isModified('adminPassword')) return next();
  this.adminPassword = await bcrypt.hash(this.adminPassword, 12);
  next();
});

collegeSchema.methods.matchAdminPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.adminPassword);
};

export default mongoose.model('College', collegeSchema);
