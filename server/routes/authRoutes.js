const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  register,
  login,
  getMe,
  changePassword,
  recordMatch,
  addFriend,
  removeFriend,
} = require('../controllers/authController');

const router = express.Router();

// Rate limiter: max 10 requests per 15 minutes per IP on login/register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again after 15 minutes' },
});

// Password rule: minimum 8 characters with at least 1 letter and 1 number
const passwordRule = (field) =>
  body(field)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain at least one letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number');

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 20 })
      .withMessage('Username must be between 3 and 20 characters'),
    body('email').isEmail().withMessage('Please provide a valid email address'),
    passwordRule('password'),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// GET /api/auth/me (protected)
router.get('/me', authMiddleware, getMe);

// POST /api/auth/match (protected - saves match stats to logged-in user)
router.post('/match', authMiddleware, recordMatch);

// POST /api/auth/friends & DELETE /api/auth/friends/:username (protected)
router.post('/friends', authMiddleware, addFriend);
router.delete('/friends/:username', authMiddleware, removeFriend);

// PUT /api/auth/change-password (protected)
router.put(
  '/change-password',
  authMiddleware,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    passwordRule('newPassword'),
  ],
  validate,
  changePassword
);

module.exports = router;
