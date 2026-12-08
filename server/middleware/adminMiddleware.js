const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

/**
 * Protects admin-only routes.
 * Verifies the Bearer JWT, returns 403 if a non-admin token is used,
 * and confirms the admin still exists in the Admin collection.
 */
const adminMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authorized, token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Reject normal user tokens with 403 Forbidden
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: admin access required' });
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(401).json({ error: 'Admin account no longer exists' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = adminMiddleware;
