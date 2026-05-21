const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const { ActivityLog, ACTIVITY_ACTIONS } = require('../models/ActivityLog');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { protectRoute } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { getPagination, buildPaginationMeta, buildSortOptions } = require('../utils/pagination');
const logger = require('../utils/logger');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || '',
  deviceInfo: req.headers['user-agent'] || '',
});

// All routes require auth + admin role
router.use(protectRoute, adminOnly);

// @route   GET /api/admin/users
// @desc    Get all users with pagination, search, filter, sort
// @access  Admin
router.get('/users', async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { search, role, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) filter.role = role;
    if (status) filter.status = status;

    const sort = buildSortOptions(sortBy, sortOrder);

    const [users, total] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const pagination = buildPaginationMeta(total, page, limit);

    return sendPaginated(res, users, pagination, 'Users fetched');
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user (and optionally their tasks)
// @access  Admin
router.delete('/users/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { deleteTasks } = req.query;

    // Prevent admin from deleting themselves
    if (id === req.user._id.toString()) {
      return sendError(res, 'Administrators cannot delete their own account.', 400);
    }

    const user = await User.findById(id);
    if (!user) return sendError(res, 'User not found', 404);

    const userName = user.name;

    // Optionally remove related tasks
    if (deleteTasks === 'true') {
      await Task.deleteMany({ createdBy: id });
      logger.info(`Tasks deleted for user ${id}`);
    }

    await User.findByIdAndDelete(id);

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.USER_DELETED,
      details: `Admin deleted user "${userName}" (${user.email})`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Admin ${req.user._id} deleted user ${id}`);

    return sendSuccess(res, {}, `User "${userName}" deleted successfully`);
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/admin/users/:id/status
// @desc    Update user status (Active/Inactive)
// @access  Admin
router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Active', 'Inactive'].includes(status)) {
      return sendError(res, 'Status must be Active or Inactive', 400);
    }

    if (id === req.user._id.toString()) {
      return sendError(res, 'Cannot change your own status.', 400);
    }

    const user = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).lean();

    if (!user) return sendError(res, 'User not found', 404);

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.STATUS_CHANGED,
      details: `User "${user.name}" status changed to ${status}`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Admin ${req.user._id} changed user ${id} status to ${status}`);

    return sendSuccess(res, { user }, 'User status updated successfully');
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/tasks
// @desc    Get all tasks with pagination, filters
// @access  Admin
router.get('/tasks', async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const {
      search,
      status,
      priority,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      dateFrom,
      dateTo,
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const sort = buildSortOptions(sortBy, sortOrder);

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('createdBy', 'name email role')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(filter),
    ]);

    const pagination = buildPaginationMeta(total, page, limit);

    return sendPaginated(res, tasks, pagination, 'Tasks fetched');
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/tasks/:id
// @desc    Admin delete any task
// @access  Admin
router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 'Task not found', 404);

    const taskTitle = task.title;
    const taskId = task._id;
    await Task.findByIdAndDelete(req.params.id);

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.TASK_DELETED,
      taskId,
      details: `Admin deleted task "${taskTitle}"`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Admin ${req.user._id} deleted task ${taskId}`);

    return sendSuccess(res, {}, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/activity
// @desc    Get activity logs with pagination, filters
// @access  Admin
router.get('/activity', async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { userId, action, search, sortBy = 'timestamp', sortOrder = 'desc' } = req.query;

    const filter = {};
    if (userId) filter.userId = userId;
    if (action) filter.action = action;
    if (search) {
      filter.details = { $regex: search, $options: 'i' };
    }

    const sort = buildSortOptions(sortBy, sortOrder);

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate('userId', 'name email role')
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

// @route   GET /api/admin/analytics
// @desc    Get analytics summary
// @access  Admin
router.get('/analytics', async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalTasks,
      taskByStatus,
      taskByPriority,
      recentActivity,
      userGrowth,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'Active' }),
      User.countDocuments({ status: 'Inactive' }),
      Task.countDocuments(),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      ActivityLog.find()
        .populate('userId', 'name email')
        .sort({ timestamp: -1 })
        .limit(10)
        .lean(),
      User.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    const taskStatusMap = {};
    taskByStatus.forEach((t) => { taskStatusMap[t._id] = t.count; });

    const taskPriorityMap = {};
    taskByPriority.forEach((t) => { taskPriorityMap[t._id] = t.count; });

    const analytics = {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: inactiveUsers,
      },
      tasks: {
        total: totalTasks,
        pending: taskStatusMap['Pending'] || 0,
        inProgress: taskStatusMap['InProgress'] || 0,
        completed: taskStatusMap['Completed'] || 0,
        byPriority: {
          low: taskPriorityMap['Low'] || 0,
          medium: taskPriorityMap['Medium'] || 0,
          high: taskPriorityMap['High'] || 0,
        },
      },
      recentActivity,
      userGrowth,
    };

    return sendSuccess(res, { analytics }, 'Analytics fetched');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
