import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';

dotenv.config();

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@campusconnect.edu';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: 'Super Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
      permissions: ['users', 'items', 'claims', 'chats', 'notifications', 'analytics', 'settings', 'audit'],
    });
    console.log(`Super Admin created: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log('Super Admin already exists');
  }

  await Settings.findOneAndUpdate(
    { key: 'ai_match_threshold' },
    { value: parseInt(process.env.AI_MATCH_THRESHOLD) || 80, description: 'AI ownership match threshold percentage' },
    { upsert: true }
  );
  console.log('Default AI threshold set to 80%');

  const testUserEmail = 'student@test.edu';
  const existingUser = await User.findOne({ email: testUserEmail });
  if (!existingUser) {
    await User.create({
      name: 'Test Student',
      email: testUserEmail,
      password: 'Student@123',
      institution: 'Test University',
      isEmailVerified: true,
      isVerified: true,
    });
    console.log(`Test user created: ${testUserEmail} / Student@123`);
  } else {
    console.log('Test user already exists');
  }

  console.log('\nSeed complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
