const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/analytics
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT pair_id, chosen, annotator_id
      FROM labels
      WHERE chosen IS NOT NULL;
    `;
    const { rows } = await db.query(query);

    const totalLabels = rows.length;
    const distribution = { A: 0, B: 0, tie: 0, skip: 0 };

    rows.forEach((r) => {
      if (distribution[r.chosen] !== undefined) {
        distribution[r.chosen] += 1;
      }
    });

    // Compute inter-rater agreement rate for pairs with > 1 label
    const pairGroups = {};
    rows.forEach((r) => {
      if (!pairGroups[r.pair_id]) {
        pairGroups[r.pair_id] = [];
      }
      pairGroups[r.pair_id].push(r.chosen);
    });

    let multiLabelPairCount = 0;
    let agreementSum = 0;

    Object.keys(pairGroups).forEach((pairId) => {
      const choices = pairGroups[pairId];
      if (choices.length > 1) {
        multiLabelPairCount++;
        const counts = {};
        let maxCount = 0;
        choices.forEach((c) => {
          counts[c] = (counts[c] || 0) + 1;
          if (counts[c] > maxCount) {
            maxCount = counts[c];
          }
        });
        agreementSum += maxCount / choices.length;
      }
    });

    let agreementRate = 1.0;
    if (multiLabelPairCount > 0) {
      agreementRate = parseFloat((agreementSum / multiLabelPairCount).toFixed(4));
    } else if (totalLabels === 0) {
      agreementRate = 0.0;
    }

    return res.status(200).json({
      total_labels: totalLabels,
      label_distribution: distribution,
      agreement_rate: agreementRate,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
