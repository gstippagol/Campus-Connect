import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

mongoose.connect('mongodb://127.0.0.1:27017/campus-connect').then(async () => {
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  const user = await User.findOne({ email: 'harshi@gmail.com' });
  const token = jwt.sign({ id: user._id, role: user.role }, 'campus-connect-dev-jwt-secret-change-me', { expiresIn: '1d' });
  
  console.log('Token generated, making request...');
  try {
    const res = await fetch('http://localhost:5000/api/feed', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log('Response feed size:', data.feed ? data.feed.length : data);
  } catch (err) {
    console.log(err);
  }
  process.exit(0);
});
