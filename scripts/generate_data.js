const fs = require('fs');
const path = require('path');
let Pool;
try {
  Pool = require('pg').Pool;
} catch (e) {
  Pool = require('../server/node_modules/pg').Pool;
}
try {
  require('dotenv').config();
} catch (e) {}

const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/rlhf_db';
const pool = new Pool({ connectionString: databaseUrl });

async function generateResponseWithGemini(prompt, temperature = 0.7) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.LLM_API_KEY;
  if (!apiKey) return null;

  const models = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-flash-latest'];
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature }
        })
      });

      const data = await response.json();
      if (response.ok && data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text.trim();
      }
    } catch (err) {
      // Continue to next model or fallback
    }
  }
  return null;
}

async function generateAndSeedData() {
  console.log('--- Initializing Data Generation & Database Seeding ---');
  
  // Ensure tables exist
  await pool.query(`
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

  // Check existing seed count
  const countRes = await pool.query('SELECT COUNT(*) FROM labels');
  const existingCount = parseInt(countRes.rows[0].count, 10);
  console.log(`Current labels table count: ${existingCount}`);

  if (existingCount >= 50) {
    console.log('Database already contains 50+ prompt-response pairs. Seeding complete!');
    await pool.end();
    return;
  }

  // Load seed prompts
  const seedPath = path.join(__dirname, 'seed_prompts.json');
  if (!fs.existsSync(seedPath)) {
    console.error(`Error: Seed file not found at ${seedPath}`);
    process.exit(1);
  }

  const seedPrompts = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  console.log(`Loaded ${seedPrompts.length} prompt-response pairs from ${seedPath}`);

  for (let i = 0; i < seedPrompts.length; i++) {
    const item = seedPrompts[i];
    const pairId = i + 1;

    // Check if pair already exists in DB
    const checkRes = await pool.query('SELECT id FROM labels WHERE pair_id = $1', [pairId]);
    if (checkRes.rows.length === 0) {
      let respA = item.response_a;
      let respB = item.response_b;

      // Try generating live responses using Gemini API if key is available
      if (process.env.GEMINI_API_KEY || process.env.LLM_API_KEY) {
        const liveA = await generateResponseWithGemini(item.prompt, 0.3);
        const liveB = await generateResponseWithGemini(item.prompt, 0.9);
        if (liveA) respA = liveA;
        if (liveB) respB = liveB;
      }

      await pool.query(
        `INSERT INTO labels (pair_id, prompt, response_a, response_b, category, annotator_id, chosen, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NULL, NOW())`,
        [pairId, item.prompt, respA, respB, item.category, '']
      );
    }
  }

  const finalCount = await pool.query('SELECT COUNT(*) FROM labels');
  console.log(`Successfully seeded database! Total rows in labels: ${finalCount.rows[0].count}`);
  await pool.end();
}

if (require.main === module) {
  generateAndSeedData().catch((err) => {
    console.error('Data generation error:', err);
    process.exit(1);
  });
}

module.exports = { generateAndSeedData, generateResponseWithGemini };
