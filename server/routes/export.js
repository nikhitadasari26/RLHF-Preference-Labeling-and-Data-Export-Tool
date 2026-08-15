const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/export?category=code_generation
router.get('/', async (req, res) => {
  try {
    const category = req.query.category;
    let query = `
      SELECT prompt, response_a, response_b, category, annotator_id, chosen
      FROM labels
      WHERE chosen IN ('A', 'B')
    `;
    const params = [];

    if (category) {
      query += ` AND category = $1`;
      params.push(category);
    }

    query += ` ORDER BY id ASC;`;

    const { rows } = await db.query(query, params);

    res.setHeader('Content-Type', 'application/x-jsonlines');
    res.setHeader('Content-Disposition', 'attachment; filename="labels.jsonl"');

    const lines = rows.map((row) => {
      const chosenText = row.chosen === 'A' ? row.response_a : row.response_b;
      const rejectedText = row.chosen === 'A' ? row.response_b : row.response_a;

      return JSON.stringify({
        prompt: row.prompt,
        chosen: chosenText,
        rejected: rejectedText,
        metadata: {
          category: row.category,
          annotator_id: row.annotator_id,
        },
      });
    });

    const jsonlOutput = lines.length > 0 ? lines.join('\n') + '\n' : '';
    return res.status(200).send(jsonlOutput);
  } catch (error) {
    console.error('Error exporting labels:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
