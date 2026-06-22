import FoundItem from '../models/FoundItem.js';
import { encrypt } from '../utils/encryption.js';
import { uploadToCloudinary } from '../middleware/upload.js';
import { createAuditLog } from '../middleware/auditLog.js';

export const createFoundItem = async (req, res) => {
  try {
    let publicImage = {};
    if (req.files?.publicImage?.[0]) {
      const result = await uploadToCloudinary(req.files.publicImage[0].buffer, 'campus-connect/found');
      publicImage = { url: result.secure_url, publicId: result.public_id };
    } else if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, 'campus-connect/found');
      publicImage = { url: result.secure_url, publicId: result.public_id };
    }

    const hiddenData = {
      serialNumber: req.body.serialNumber || '',
      uniqueMarks: req.body.uniqueMarks || '',
      colorDetails: req.body.colorDetails || '',
      missingParts: req.body.missingParts || '',
      stickers: req.body.stickers || '',
      secretCharacteristics: req.body.secretCharacteristics || '',
    };

    const hiddenDetails = encrypt(hiddenData);

    const item = await FoundItem.create({
      user: req.user._id,
      college: req.user.college,
      category: req.body.category,
      publicDescription: req.body.publicDescription,
      publicImage,
      foundLocation: req.body.foundLocation,
      dateFound: req.body.dateFound,
      hiddenDetails,
    });

    await createAuditLog({ user: req.user, action: 'report_found', resource: 'found_item', resourceId: item._id, req });

    const safeItem = item.toObject();
    delete safeItem.hiddenDetails;
    res.status(201).json({ success: true, item: safeItem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFoundItems = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status, search, location } = req.query;
    const collegeId = req.user.college?._id || req.user.college;
    const query = { status: { $ne: 'deleted' }, college: collegeId };

    if (category) query.category = category;
    if (status) query.status = status;
    if (location) query.foundLocation = { $regex: location, $options: 'i' };
    if (search) query.$text = { $search: search };

    const items = await FoundItem.find(query)
      .select('-hiddenDetails')
      .populate('user', 'name avatar institution')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await FoundItem.countDocuments(query);
    res.json({ success: true, items, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFoundItem = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id)
      .select('-hiddenDetails')
      .populate('user', 'name avatar institution');

    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    item.views += 1;
    await item.save();
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFoundItem = async (req, res) => {
  try {
    let item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updateData = { ...req.body };
    delete updateData.serialNumber;
    delete updateData.uniqueMarks;
    delete updateData.colorDetails;
    delete updateData.hiddenDetails;

    if (req.body.serialNumber || req.body.uniqueMarks) {
      const hiddenData = {
        serialNumber: req.body.serialNumber || '',
        uniqueMarks: req.body.uniqueMarks || '',
        colorDetails: req.body.colorDetails || '',
        missingParts: req.body.missingParts || '',
        stickers: req.body.stickers || '',
        secretCharacteristics: req.body.secretCharacteristics || '',
      };
      updateData.hiddenDetails = encrypt(hiddenData);
    }

    item = await FoundItem.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-hiddenDetails');
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFoundItem = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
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

export const getMyFoundItems = async (req, res) => {
  try {
    const items = await FoundItem.find({ user: req.user._id, status: { $ne: 'deleted' } })
      .select('-hiddenDetails')
      .sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addReaction = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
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
