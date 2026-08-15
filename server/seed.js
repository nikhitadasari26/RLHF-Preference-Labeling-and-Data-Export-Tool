const path = require('path');
const { generateAndSeedData } = require('../scripts/generate_data.js');
const { initDb } = require('./db');

async function seed() {
  try {
    await initDb();
    await generateAndSeedData();
    console.log('[Seed] Database initialization and seeding completed.');
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  seed();
}

module.exports = { seed };
