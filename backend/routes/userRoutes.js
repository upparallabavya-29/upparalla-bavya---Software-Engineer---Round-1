const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response');
const { protectRoute } = require('../middleware/authMiddleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateMiddleware');

router.use(protectRoute);

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'Profile fetched');
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/users/profile
// @desc    Update current user profile
// @access  Private
router.patch(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { name } = req.body;
      const updates = {};
      if (name) updates.name = name;

      const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updates },
        { new: true, runValidators: true }
      ).lean();

      return sendSuccess(res, { user }, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
