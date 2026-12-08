const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * Helper to format a user document without exposing sensitive fields.
 */
const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  level: user.level,
  xp: user.xp,
  coins: user.coins ?? 0,
  gamesPlayed: user.gamesPlayed,
  wins: user.wins,
  losses: user.losses ?? 0,
  streak: user.streak ?? 0,
  bestTime: user.bestTime,
  matchHistory: user.matchHistory || [],
  friends: user.friends || [],
  status: user.status,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Registers a new player account and returns a JWT.
 */
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const trimmedUsername = username.trim();

    // Check if email or username is already taken
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: trimmedUsername }],
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    const user = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password, // Hashed automatically by User model pre-save hook
    });

    const token = generateToken(user._id, 'user');

    return res.status(201).json({
      token,
      role: 'user',
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a player and returns a JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Explicitly select +password because password has select: false in schema
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ error: 'Your account has been banned' });
    }

    const token = generateToken(user._id, 'user');

    return res.status(200).json({
      token,
      role: 'user',
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Protected route returning the currently logged-in user's profile.
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    user: formatUser(req.user),
  });
};

/**
 * PUT /api/auth/change-password
 * Protected route allowing a logged-in user to change their password.
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Load user with password hash to verify currentPassword
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword; // Pre-save hook hashes the new password
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/match
 * Protected route that records a completed match into the logged-in user's own MongoDB record.
 */
const recordMatch = async (req, res, next) => {
  try {
    const { won, elapsedSeconds, size = '21×21', opponents = 'A* Hunter Bot' } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const secs = Math.max(1, Number(elapsedSeconds) || 60);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');

    user.gamesPlayed += 1;
    if (won) {
      user.wins += 1;
      user.streak = (user.streak || 0) + 1;
      user.xp += 120;
      user.coins = (user.coins || 0) + 100;
      if (user.bestTime === null || secs < user.bestTime) {
        user.bestTime = secs;
      }
    } else {
      user.losses = (user.losses || 0) + 1;
      user.streak = 0;
      user.xp += 30;
      user.coins = (user.coins || 0) + 20;
    }

    user.level = Math.floor(user.xp / 500) + 1;

    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    user.matchHistory.unshift({
      date: today,
      size,
      opponents,
      result: won ? 'Escaped' : 'Eliminated',
      time: `${mm}:${ss}`,
    });
    user.matchHistory = user.matchHistory.slice(0, 10);

    await user.save();

    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/friends
 * Protected route: adds another registered player (by username) to the user's friends list.
 */
const addFriend = async (req, res, next) => {
  try {
    const targetUsername = (req.body.username || '').trim();
    if (!targetUsername) {
      return res.status(400).json({ error: 'Please enter a username' });
    }

    if (targetUsername.toLowerCase() === req.user.username.toLowerCase()) {
      return res.status(400).json({ error: 'You cannot add yourself as a friend' });
    }

    // Find target user in MongoDB (case-insensitive)
    const targetUser = await User.findOne({
      username: { $regex: `^${targetUsername.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });

    if (!targetUser) {
      return res.status(404).json({ error: `Player "${targetUsername}" not found` });
    }

    const user = await User.findById(req.user._id);
    if (user.friends.includes(targetUser.username)) {
      return res.status(409).json({ error: `${targetUser.username} is already in your friends list` });
    }

    user.friends.push(targetUser.username);
    await user.save();

    return res.status(200).json({
      message: `${targetUser.username} added as a friend`,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/auth/friends/:username
 * Protected route: removes a friend from the user's friends list.
 */
const removeFriend = async (req, res, next) => {
  try {
    const target = req.params.username;
    const user = await User.findById(req.user._id);
    user.friends = user.friends.filter((f) => f !== target);
    await user.save();

    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  changePassword,
  recordMatch,
  addFriend,
  removeFriend,
};
