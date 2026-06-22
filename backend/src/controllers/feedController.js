import LostItem from '../models/LostItem.js';
import FoundItem from '../models/FoundItem.js';

export const getFeed = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, category, location, status, search, dateFrom, dateTo } = req.query;
    const skip = (page - 1) * limit;

    const collegeId = req.user.college?._id || req.user.college;
    const lostQuery = { status: { $nin: ['deleted', 'archived'] }, college: collegeId };
    const foundQuery = { status: { $nin: ['deleted', 'archived'] }, college: collegeId };
    
    console.log('User College:', req.user.college);
    console.log('College ID for Query:', collegeId);
    console.log('Lost Query:', lostQuery);

    if (category) {
      lostQuery.category = category;
      foundQuery.category = category;
    }
    if (location) {
      lostQuery.lastSeenLocation = { $regex: location, $options: 'i' };
      foundQuery.foundLocation = { $regex: location, $options: 'i' };
    }
    if (status) {
      lostQuery.status = status;
      foundQuery.status = status;
    }
    if (dateFrom || dateTo) {
      const dateFilter = {};
      if (dateFrom) dateFilter.$gte = new Date(dateFrom);
      if (dateTo) dateFilter.$lte = new Date(dateTo);
      lostQuery.createdAt = dateFilter;
      foundQuery.createdAt = dateFilter;
    }

    let feed = [];

    if (!type || type === 'lost') {
      const lostItems = await LostItem.find(lostQuery)
        .populate('user', 'name avatar institution')
        .sort({ createdAt: -1 })
        .lean();
      feed.push(...lostItems.map((item) => ({ ...item, feedType: 'lost' })));
    }

    if (!type || type === 'found') {
      const foundItems = await FoundItem.find(foundQuery)
        .select('-hiddenDetails')
        .populate('user', 'name avatar institution')
        .sort({ createdAt: -1 })
        .lean();
      feed.push(...foundItems.map((item) => ({ ...item, feedType: 'found' })));
    }

    if (search) {
      const searchLower = search.toLowerCase();
      feed = feed.filter(
        (item) =>
          item.itemName?.toLowerCase().includes(searchLower) ||
          item.publicDescription?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower) ||
          item.category?.toLowerCase().includes(searchLower)
      );
    }

    feed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = feed.length;
    const paginatedFeed = feed.slice(skip, skip + parseInt(limit));

    res.json({ success: true, feed: paginatedFeed, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const globalSearch = async (req, res) => {
  try {
    const { q, category, location, dateFrom, dateTo, type, status } = req.query;
    const results = { lost: [], found: [] };

    // Restrict to user's college only
    const collegeId = req.user.college?._id || req.user.college;
    const lostQuery = { status: { $ne: 'deleted' }, college: collegeId };
    const foundQuery = { status: { $ne: 'deleted' }, college: collegeId };

    if (q) {
      lostQuery.$text = { $search: q };
      foundQuery.$text = { $search: q };
    }
    if (category) {
      lostQuery.category = category;
      foundQuery.category = category;
    }
    if (location) {
      lostQuery.lastSeenLocation = { $regex: location, $options: 'i' };
      foundQuery.foundLocation = { $regex: location, $options: 'i' };
    }
    if (status) {
      lostQuery.status = status;
      foundQuery.status = status;
    }

    if (!type || type === 'lost') {
      results.lost = await LostItem.find(lostQuery)
        .populate('user', 'name avatar')
        .limit(20)
        .sort({ createdAt: -1 });
    }
    if (!type || type === 'found') {
      results.found = await FoundItem.find(foundQuery)
        .select('-hiddenDetails')
        .populate('user', 'name avatar')
        .limit(20)
        .sort({ createdAt: -1 });
    }

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
