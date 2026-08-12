const { Pool } = require('pg');

// DATABASE_URL example: postgres://user:pass@host:5432/kin
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('railway') ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
