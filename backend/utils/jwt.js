const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const verifyToken = (token) => {
  try {
    return { valid: true, expired: false, decoded: jwt.verify(token, JWT_SECRET) };
  } catch (err) {
    return {
      valid: false,
      expired: err.name === 'TokenExpiredError',
      decoded: null,
    };
  }
};

module.exports = { generateToken, verifyToken };
