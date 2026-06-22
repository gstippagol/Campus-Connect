import mongoose from 'mongoose';
mongoose.connect('mongodb://127.0.0.1:27017/campus-connect').then(async () => {
  const LostItem = mongoose.model('LostItem', new mongoose.Schema({}, { strict: false }));
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  
  const user = await User.findOne({ email: 'harshi@gmail.com' }).populate('college');
  console.log('User college:', user.college?._id, typeof user.college?._id);
  
  const collegeId = user.college?._id || user.college;
  const lostQuery = { status: { $nin: ['deleted', 'archived'] }, college: collegeId };
  
  const items = await LostItem.find(lostQuery);
  console.log('Items found using query:', items.length);

  process.exit(0);
});
