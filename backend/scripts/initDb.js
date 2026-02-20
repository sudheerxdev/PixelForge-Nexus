const fs = require('fs');
const path = require('path');
const pool = require('../src/db/pool');

const init = async () => {
  const schemaPath = path.resolve(__dirname, '../db/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  try {
    await pool.query(sql);
    console.log('Database schema initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize database schema:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

init();
