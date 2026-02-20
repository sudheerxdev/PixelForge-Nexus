const bcrypt = require('bcrypt');
const query = require('../db/query');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (_req, res) => {
  const { rows } = await query(
    `SELECT id, name, email, role, created_at
     FROM users
     ORDER BY created_at DESC`
  );

  res.json({ users: rows });
});

const listDevelopers = asyncHandler(async (_req, res) => {
  const { rows } = await query(
    `SELECT id, name, email, role
     FROM users
     WHERE role = 'DEVELOPER'
     ORDER BY name ASC`
  );

  res.json({ developers: rows });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows[0]) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email.toLowerCase(), passwordHash, role]
  );

  res.status(201).json({ user: rows[0] });
});

const updateUser = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { name, email, role, password } = req.body;

  const existing = await query('SELECT id FROM users WHERE id = $1', [userId]);
  if (!existing.rows[0]) {
    throw new ApiError(404, 'User not found');
  }

  const updateFields = [];
  const values = [];

  if (name) {
    values.push(name);
    updateFields.push(`name = $${values.length}`);
  }

  if (email) {
    const normalizedEmail = email.toLowerCase();
    const duplicate = await query('SELECT id FROM users WHERE email = $1 AND id <> $2', [normalizedEmail, userId]);
    if (duplicate.rows[0]) {
      throw new ApiError(409, 'Another user already uses this email address');
    }
    values.push(normalizedEmail);
    updateFields.push(`email = $${values.length}`);
  }

  if (role) {
    values.push(role);
    updateFields.push(`role = $${values.length}`);
  }

  if (password) {
    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    values.push(passwordHash);
    updateFields.push(`password_hash = $${values.length}`);
  }

  if (updateFields.length === 0) {
    throw new ApiError(400, 'No valid fields provided for update');
  }

  values.push(userId);

  const { rows } = await query(
    `UPDATE users
     SET ${updateFields.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING id, name, email, role, created_at, updated_at`,
    values
  );

  res.json({ user: rows[0] });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);

  if (Number(req.user.id) === userId) {
    throw new ApiError(400, 'You cannot delete your own account');
  }

  const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [userId]);
  if (!result.rows[0]) {
    throw new ApiError(404, 'User not found');
  }

  res.status(204).send();
});

module.exports = {
  listUsers,
  listDevelopers,
  createUser,
  updateUser,
  deleteUser
};
