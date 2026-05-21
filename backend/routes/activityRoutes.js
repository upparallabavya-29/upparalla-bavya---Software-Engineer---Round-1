const express = require('express');
const router = express.Router();
const { ActivityLog } = require('../models/ActivityLog');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { protectRoute } = require('../middleware/authMiddleware');
const { getPagination, buildPaginationMeta, buildSortOptions } = require('../utils/pagination');

router.use(protectRoute);

// @route   GET /api/activity/my
// @desc    Get current user's own activity logs
// @access  Private
router.get('/my', async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { action, sortBy = 'timestamp', sortOrder = 'desc' } = req.query;

    const filter = { userId: req.user._id };
    if (action) filter.action = action;

    const sort = buildSortOptions(sortBy, sortOrder);

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate('taskId', 'title')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(filter),
    ]);

    const pagination = buildPaginationMeta(total, page, limit);

    return sendPaginated(res, logs, pagination, 'Activity logs fetched');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
