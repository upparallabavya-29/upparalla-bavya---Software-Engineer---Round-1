const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { ActivityLog, ACTIVITY_ACTIONS } = require('../models/ActivityLog');
const { sendSuccess, sendError, sendCreated, sendPaginated } = require('../utils/response');
const { createTaskValidation, updateTaskValidation } = require('../validations/taskValidation');
const { validateRequest } = require('../middleware/validateMiddleware');
const { protectRoute } = require('../middleware/authMiddleware');
const { getPagination, buildPaginationMeta, buildSortOptions } = require('../utils/pagination');
const logger = require('../utils/logger');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || '',
  deviceInfo: req.headers['user-agent'] || '',
});

// All routes require authentication
router.use(protectRoute);

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', createTaskValidation, validateRequest, async (req, res, next) => {
  try {
    const { title, description, status, priority } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      createdBy: req.user._id,
    });

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.TASK_CREATED,
      taskId: task._id,
      details: `Task "${task.title}" created`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Task created: ${task._id} by user ${req.user._id}`);

    return sendCreated(res, { task }, 'Task created successfully');
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/tasks
// @desc    Get tasks (own for User, all for Admin)
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { status, priority, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const filter = {};

    // Users can only see their own tasks
    if (req.user.role !== 'Admin') {
      filter.createdBy = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const sort = buildSortOptions(sortBy, sortOrder);

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('createdBy', 'name email')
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

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name email').lean();

    if (!task) return sendError(res, 'Task not found', 404);

    // Non-admin users can only see their own tasks
    if (req.user.role !== 'Admin' && task.createdBy._id.toString() !== req.user._id.toString()) {
      return sendError(res, 'Access denied. Not your task.', 403);
    }

    return sendSuccess(res, { task }, 'Task fetched');
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/tasks/:id
// @desc    Update a task
// @access  Private
router.patch('/:id', updateTaskValidation, validateRequest, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return sendError(res, 'Task not found', 404);

    // Non-admin users can only update their own tasks
    if (req.user.role !== 'Admin' && task.createdBy.toString() !== req.user._id.toString()) {
      return sendError(res, 'Access denied. Not your task.', 403);
    }

    const allowedUpdates = ['title', 'description', 'status', 'priority'];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email').lean();

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.TASK_UPDATED,
      taskId: task._id,
      details: `Task "${task.title}" updated`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Task updated: ${task._id} by user ${req.user._id}`);

    return sendSuccess(res, { task: updatedTask }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return sendError(res, 'Task not found', 404);

    // Non-admin users can only delete their own tasks
    if (req.user.role !== 'Admin' && task.createdBy.toString() !== req.user._id.toString()) {
      return sendError(res, 'Access denied. Not your task.', 403);
    }

    const taskTitle = task.title;
    const taskId = task._id;

    await Task.findByIdAndDelete(req.params.id);

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: req.user._id,
      action: ACTIVITY_ACTIONS.TASK_DELETED,
      taskId,
      details: `Task "${taskTitle}" deleted`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`Task deleted: ${taskId} by user ${req.user._id}`);

    return sendSuccess(res, {}, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
