const bcrypt = require('bcrypt');
const query = require('../db/query');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getAccount = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, name, email, role, created_at
     FROM users
     WHERE id = $1`,
    [req.user.id]
  );

  if (!rows[0]) {
    throw new ApiError(404, 'Account not found');
  }

  res.json({ user: rows[0] });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const { rows } = await query(
    'SELECT id, password_hash FROM users WHERE id = $1',
    [req.user.id]
  );

  const user = rows[0];
  if (!user) {
    throw new ApiError(404, 'Account not found');
  }

  const isValidCurrentPassword = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isValidCurrentPassword) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  const newPasswordHash = await bcrypt.hash(newPassword, env.bcryptRounds);

  await query(
    `UPDATE users
     SET password_hash = $1, updated_at = NOW()
     WHERE id = $2`,
    [newPasswordHash, req.user.id]
  );

  res.json({ message: 'Password changed successfully' });
});

module.exports = {
  getAccount,
  changePassword
};
