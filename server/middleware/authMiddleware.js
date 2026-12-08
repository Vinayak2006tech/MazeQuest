const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protects user-only routes.
 * Checks for a Bearer JWT, verifies it has role "user",
 * loads the user from MongoDB, and rejects banned accounts.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authorized, token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'user') {
      return res.status(401).json({ error: 'Not authorized for user access' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ error: 'Your account has been banned' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;
