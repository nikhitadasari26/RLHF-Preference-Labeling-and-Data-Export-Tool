const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/pairs/next?annotator_id=test_user
router.get('/next', async (req, res) => {
  try {
    const annotatorId = req.query.annotator_id || req.query.annotatorId || 'anonymous';

    // Find the next pair_id that has NOT been labeled by annotatorId
    const query = `
      SELECT DISTINCT pair_id, prompt, response_a, response_b, category
      FROM labels
      WHERE pair_id NOT IN (
        SELECT pair_id
        FROM labels
        WHERE annotator_id = $1 AND chosen IS NOT NULL
      )
      ORDER BY pair_id ASC
      LIMIT 1;
    `;

    const { rows } = await db.query(query, [annotatorId]);

    if (rows.length === 0) {
      return res.status(404).json({ detail: 'No unlabeled pairs available' });
    }

    const pair = rows[0];
    return res.status(200).json({
      id: pair.pair_id,
      prompt: pair.prompt,
      response_a: pair.response_a,
      response_b: pair.response_b,
      category: pair.category,
    });
  } catch (error) {
    console.error('Error fetching next pair:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
