const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');
const logger = require('../utils/logger');

const protectRoute = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return sendError(res, 'Access denied. No token provided.', 401);
    }

    const { valid, expired, decoded } = verifyToken(token);

    if (expired) {
      return sendError(res, 'Token has expired. Please log in again.', 401);
    }

    if (!valid) {
      return sendError(res, 'Invalid token. Authentication failed.', 401);
    }

    const user = await User.findById(decoded.id).select('-password').lean();

    if (!user) {
      return sendError(res, 'User no longer exists.', 401);
    }

    if (user.status === 'Inactive') {
      return sendError(res, 'Your account has been deactivated. Contact admin.', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error(`Auth middleware error: ${error.message}`);
    return sendError(res, 'Authentication failed.', 401);
  }
};

module.exports = { protectRoute };
