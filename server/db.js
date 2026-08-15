const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/rlhf_db';

const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5000,
});

async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS labels (
        id SERIAL PRIMARY KEY,
        pair_id INTEGER NOT NULL,
        prompt TEXT NOT NULL,
        response_a TEXT NOT NULL,
        response_b TEXT NOT NULL,
        category VARCHAR(255) NOT NULL,
        annotator_id VARCHAR(255) NOT NULL DEFAULT '',
        chosen VARCHAR(50) NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        labeled_at TIMESTAMP NULL
      );
    `);
    console.log('[DB] Labels table initialized successfully.');
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDb,
};
