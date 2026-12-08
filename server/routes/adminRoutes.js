const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const adminMiddleware = require('../middleware/adminMiddleware');
const validate = require('../middleware/validate');
const {
  adminLogin,
  getUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getStats,
} = require('../controllers/adminController');

const router = express.Router();

// Rate limiter: max 10 admin login requests per 15 minutes per IP
const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again after 15 minutes' },
});

// POST /api/admin/login (public, checks Admin collection only)
router.post(
  '/login',
  adminLoginLimiter,
  [
    body('email').isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  adminLogin
);

// All routes below require a valid Admin JWT
router.use(adminMiddleware);

// GET /api/admin/stats
router.get('/stats', getStats);

// GET /api/admin/users?page=1&limit=20&search=...
router.get('/users', getUsers);

// GET /api/admin/users/:id
router.get('/users/:id', getUserById);

// PATCH /api/admin/users/:id/status
router.patch(
  '/users/:id/status',
  [
    body('status')
      .isIn(['active', 'banned'])
      .withMessage('Status must be either "active" or "banned"'),
  ],
  validate,
  updateUserStatus
);

// DELETE /api/admin/users/:id
router.delete('/users/:id', deleteUser);

module.exports = router;
