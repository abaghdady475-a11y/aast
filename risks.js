const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole(['business_owner', 'financial_analyst']), async (req, res) => {
  try {
    const query = `
      SELECT r.*, t.amount, t.description 
      FROM risk_detections r
      LEFT JOIN transactions t ON r.transaction_id = t.id
      ORDER BY r.detected_at DESC LIMIT 20;
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Risk detection error:', err);
    res.status(500).json({ error: 'Failed to fetch risk detections.' });
  }
});

module.exports = router;
