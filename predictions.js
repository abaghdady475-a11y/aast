const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole(['business_owner', 'financial_analyst']), async (req, res) => {
  try {
    const query = 'SELECT * FROM profit_predictions ORDER BY created_at DESC LIMIT 10';
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Profit predictions error:', err);
    res.status(500).json({ error: 'Failed to fetch profit predictions.' });
  }
});

module.exports = router;
