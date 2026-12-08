const Admin = require('../models/Admin');

/**
 * Ensures a default Admin account exists on server startup.
 * If resetIfExists is true (used by `npm run seed:admin`), it also resets
 * the admin's password to the current ADMIN_PASSWORD in .env.
 */
const seedAdmin = async (resetIfExists = false) => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env — skipping admin seed.');
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email: normalizedEmail });

  if (!existingAdmin) {
    await Admin.create({
      name: 'MazeQuest Admin',
      email: normalizedEmail,
      password, // Automatically hashed by the Admin pre-save hook
    });
    console.log(`Seeded default admin account: ${normalizedEmail}`);
  } else if (resetIfExists) {
    existingAdmin.password = password; // Pre-save hook will re-hash this password
    await existingAdmin.save();
    console.log(`Reset password for existing admin account: ${normalizedEmail}`);
  }
};

// Allow running directly from the command line: `npm run seed:admin`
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
      await seedAdmin(true);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Admin seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seedAdmin;
