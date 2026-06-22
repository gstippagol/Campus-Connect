import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-connect';
const TARGET_EMAIL = 'admin@campusconnect.edu';
const NEW_PASSWORD = 'Admin@1234';

async function resetAdminPassword() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const adminsCollection = db.collection('admins');

    const admin = await adminsCollection.findOne({ email: TARGET_EMAIL });

    if (!admin) {
      console.log('❌ Admin not found. Creating super admin...');
      const hashed = await bcrypt.hash(NEW_PASSWORD, 12);
      const result = await adminsCollection.insertOne({
        name: 'Super Admin',
        email: TARGET_EMAIL,
        password: hashed,
        role: 'super_admin',
        permissions: ['users', 'items', 'claims', 'chats', 'notifications', 'analytics', 'settings', 'audit'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('✅ Super admin created with id:', result.insertedId);
    } else {
      const hashed = await bcrypt.hash(NEW_PASSWORD, 12);
      await adminsCollection.updateOne(
        { email: TARGET_EMAIL },
        { $set: { password: hashed, updatedAt: new Date() } }
      );
      console.log('✅ Password updated for:', TARGET_EMAIL);
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Email   :', TARGET_EMAIL);
    console.log('  Password:', NEW_PASSWORD);
    console.log('  URL     : http://localhost:5173/admin/login');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

resetAdminPassword();
