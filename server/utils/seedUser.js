const User = require('../models/User');

/**
 * Seeds a sample player account in MongoDB so you can test user login right away.
 * Run manually via: npm run seed:user
 */
const seedUser = async () => {
  const email = (process.env.DEMO_USER_EMAIL || 'player@mazequest.io').toLowerCase().trim();
  const username = process.env.DEMO_USER_NAME || 'Arjun_07';
  const password = process.env.DEMO_USER_PASSWORD || 'Player123!';

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (!existing) {
    await User.create({
      username,
      email,
      password, // Hashed automatically by User pre-save hook
    });
    console.log(`Seeded user account in MongoDB: ${email} (username: ${username})`);
  } else {
    console.log(`User already exists in MongoDB: ${existing.email}`);
  }
};

if (require.main === module) {
  require('dotenv').config();
  const mongoose = require('mongoose');

  if (!process.env.MONGO_URI) {
    console.error('Error: MONGO_URI is missing in .env');
    process.exit(1);
  }

  mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
      await seedUser();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('User seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seedUser;
