const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const query = require('../db/query');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { rows } = await query(
    `SELECT id, name, email, password_hash, role
     FROM users
     WHERE email = $1`,
    [email.toLowerCase()]
  );

  const user = rows[0];
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const csrfToken = crypto.randomBytes(32).toString('hex');

  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      csrfToken
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );

  res.json({
    accessToken,
    csrfToken,
    expiresIn: env.jwtExpiresIn,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

module.exports = { login };
