const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/labels
router.post('/', async (req, res) => {
  try {
    const pairId = req.body.pair_id || req.body.id || req.body.pairId;
    const annotatorId = req.body.annotator_id || req.body.annotatorId;
    const chosen = req.body.chosen;

    if (!pairId || !annotatorId || !chosen) {
      return res.status(400).json({ error: 'pair_id, annotator_id, and chosen are required fields' });
    }

    const validChoices = ['A', 'B', 'tie', 'skip'];
    if (!validChoices.includes(chosen)) {
      return res.status(400).json({ error: `chosen must be one of ${validChoices.join(', ')}` });
    }

    // Check if there is an existing unassigned or matching record for this pair_id
    const unassignedQuery = `
      SELECT id, prompt, response_a, response_b, category
      FROM labels
      WHERE pair_id = $1 AND (annotator_id = '' OR annotator_id = $2 OR annotator_id IS NULL) AND chosen IS NULL
      ORDER BY id ASC
      LIMIT 1;
    `;
    const unassignedRes = await db.query(unassignedQuery, [pairId, annotatorId]);

    if (unassignedRes.rows.length > 0) {
      const targetId = unassignedRes.rows[0].id;
      const updateQuery = `
        UPDATE labels
        SET annotator_id = $1, chosen = $2, labeled_at = NOW()
        WHERE id = $3
        RETURNING *;
      `;
      await db.query(updateQuery, [annotatorId, chosen, targetId]);
    } else {
      // Fetch seed details for pair_id
      const seedQuery = `SELECT prompt, response_a, response_b, category FROM labels WHERE pair_id = $1 LIMIT 1;`;
      const seedRes = await db.query(seedQuery, [pairId]);

      if (seedRes.rows.length === 0) {
        return res.status(404).json({ error: `Pair with pair_id ${pairId} not found` });
      }

      const seed = seedRes.rows[0];
      const insertQuery = `
        INSERT INTO labels (pair_id, prompt, response_a, response_b, category, annotator_id, chosen, created_at, labeled_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING *;
      `;
      await db.query(insertQuery, [
        pairId,
        seed.prompt,
        seed.response_a,
        seed.response_b,
        seed.category,
        annotatorId,
        chosen,
      ]);
    }

    return res.status(201).json({ message: 'Label recorded successfully' });
  } catch (error) {
    console.error('Error recording label:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
