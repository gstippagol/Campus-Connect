import mongoose from 'mongoose';
import LostItem from './src/models/LostItem.js';
import FoundItem from './src/models/FoundItem.js';
import User from './src/models/User.js';

mongoose.connect('mongodb://127.0.0.1:27017/campus-connect').then(async () => {
  const users = await User.find({ name: 'Gopal' });
  for (const user of users) {
    const lost = await LostItem.countDocuments({ user: user._id, status: { $ne: 'deleted' } });
    const found = await FoundItem.countDocuments({ user: user._id, status: { $ne: 'deleted' } });
    console.log(`User ${user._id} (${user.email}): Lost ${lost}, Found ${found}`);
  }
  process.exit(0);
});
