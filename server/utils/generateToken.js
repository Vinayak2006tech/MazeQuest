const jwt = require('jsonwebtoken');

/**
 * Generates a signed JSON Web Token (JWT).
 * @param {string} id - The MongoDB document _id of the User or Admin.
 * @param {'user' | 'admin'} role - Role stored inside the token payload.
 * @returns {string} Signed JWT string.
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
