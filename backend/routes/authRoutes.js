const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ActivityLog, ACTIVITY_ACTIONS } = require('../models/ActivityLog');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError, sendCreated } = require('../utils/response');
const { registerValidation, loginValidation } = require('../validations/authValidation');
const { validateRequest } = require('../middleware/validateMiddleware');
const logger = require('../utils/logger');

// Helper to get client info
const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || '',
  deviceInfo: req.headers['user-agent'] || '',
});

// @route   POST /api/auth/register
// @desc    Register a new user. The account is always a normal user, whatever role is sent.
// @access  Public
router.post('/register', registerValidation, validateRequest, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return sendError(res, 'Email already registered. Please use a different email.', 409);
    }

    const user = await User.create({ name, email, password, role: 'User' });

    const token = generateToken({ id: user._id, role: user.role });

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: user._id,
      action: ACTIVITY_ACTIONS.REGISTER,
      details: `User ${user.name} registered`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`New user registered: ${email}`);

    return sendCreated(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    }, 'Registration successful');
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', loginValidation, validateRequest, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    if (user.status === 'Inactive') {
      return sendError(res, 'Account is deactivated. Please contact administrator.', 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken({ id: user._id, role: user.role });

    const { ipAddress, deviceInfo } = getClientInfo(req);
    await ActivityLog.createLog({
      userId: user._id,
      action: ACTIVITY_ACTIONS.LOGIN,
      details: `User ${user.name} logged in`,
      ipAddress,
      deviceInfo,
    });

    logger.info(`User logged in: ${email}`);

    return sendSuccess(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        lastLogin: user.lastLogin,
      },
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
const { protectRoute } = require('../middleware/authMiddleware');

router.get('/me', protectRoute, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'Profile fetched');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
