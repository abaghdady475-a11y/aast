const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole(['business_owner', 'financial_analyst']), async (req, res) => {
  try {
    const query = 'SELECT * FROM financial_insights ORDER BY created_at DESC LIMIT 20';
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Financial analysis error:', err);
    res.status(500).json({ error: 'Failed to fetch spending patterns and insights.' });
  }
});

module.exports = router;
