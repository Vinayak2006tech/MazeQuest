const { validationResult } = require('express-validator');

/**
 * Checks express-validator results attached to the request.
 * Returns HTTP 400 with the first validation error message if invalid.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
};

module.exports = validate;
