import LostItem from '../models/LostItem.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../middleware/upload.js';
import { createAuditLog } from '../middleware/auditLog.js';

export const createLostItem = async (req, res) => {
  try {
    const images = [];
    if (req.files?.length) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'campus-connect/lost');
        images.push({ url: result.secure_url, publicId: result.public_id });
      }
    }

    const item = await LostItem.create({
      ...req.body,
      user: req.user._id,
      college: req.user.college,
      images,
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
    });

    await createAuditLog({ user: req.user, action: 'report_lost', resource: 'lost_item', resourceId: item._id, req });
    res.status(201).json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLostItems = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status, search, location } = req.query;
    const collegeId = req.user.college?._id || req.user.college;
    const query = { status: { $ne: 'deleted' }, college: collegeId };

    if (category) query.category = category;
    if (status) query.status = status;
    if (location) query.lastSeenLocation = { $regex: location, $options: 'i' };
    if (search) query.$text = { $search: search };

    const items = await LostItem.find(query)
      .populate('user', 'name avatar institution')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await LostItem.countDocuments(query);
    res.json({ success: true, items, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id).populate('user', 'name avatar institution');
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    item.views += 1;
    await item.save();
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateLostItem = async (req, res) => {
  try {
    let item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString() && !['moderator', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item = await LostItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item.status = 'deleted';
    await item.save();
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const archiveLostItem = async (req, res) => {
  try {
    const item = await LostItem.findByIdAndUpdate(
      req.params.id,
      { isArchived: true, status: 'archived' },
      { new: true }
    );
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleBookmark = async (req, res) => {
  try {
    const user = req.user;
    const itemId = req.params.id;
    const index = user.bookmarks.indexOf(itemId);

    if (index > -1) {
      user.bookmarks.splice(index, 1);
    } else {
      user.bookmarks.push(itemId);
    }
    await user.save();
    res.json({ success: true, bookmarked: index === -1 });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addReaction = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    const existingIndex = item.reactions.findIndex((r) => r.user.toString() === req.user._id.toString());
    if (existingIndex > -1) {
      item.reactions.splice(existingIndex, 1);
    } else {
      item.reactions.push({ user: req.user._id, type: req.body.type || 'like' });
    }
    await item.save();
    res.json({ success: true, reactions: item.reactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyLostItems = async (req, res) => {
  try {
    const items = await LostItem.find({ user: req.user._id, status: { $ne: 'deleted' } }).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
