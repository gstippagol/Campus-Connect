import mongoose from 'mongoose';
import LostItem from './src/models/LostItem.js';
import FoundItem from './src/models/FoundItem.js';

mongoose.connect('mongodb://127.0.0.1:27017/campus-connect').then(async () => {
  const lost = await LostItem.find();
  const found = await FoundItem.find();
  console.log(`Lost Total: ${lost.length}`);
  for (const item of lost) console.log(item.itemName || item.publicDescription, item.user, item.status);
  console.log(`Found Total: ${found.length}`);
  for (const item of found) console.log(item.itemName || item.publicDescription, item.user, item.status);
  process.exit(0);
});
