const { sendError } = require('../utils/response');

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 'Authentication required.', 401);
  }

  if (req.user.role !== 'Admin') {
    return sendError(res, 'Access denied. Admin privileges required.', 403);
  }

  next();
};

module.exports = { adminOnly };
