const bcrypt = require('bcrypt');
const pool = require('../src/db/pool');

const adminName = process.env.ADMIN_DEFAULT_NAME || 'System Administrator';
const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || 'admin@pixelforge.local').toLowerCase();
const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Admin#12345Secure';
const rounds = Number(process.env.BCRYPT_ROUNDS || 12);

const seedAdmin = async () => {
  try {
    const hashedPassword = await bcrypt.hash(adminPassword, rounds);

    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'ADMIN')
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'ADMIN', updated_at = NOW()
       RETURNING id, name, email, role`,
      [adminName, adminEmail, hashedPassword]
    );

    console.log('Admin user ready:', rows[0]);
    console.log('Admin password:', adminPassword);
  } catch (error) {
    console.error('Failed to seed admin user:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedAdmin();
