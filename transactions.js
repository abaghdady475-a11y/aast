const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, async (req, res) => {
  try {
    const { type, category, status } = req.query;
    let query = 'SELECT * FROM transactions WHERE 1=1';
    const params = [];

    if (type) {
      params.push(type);
      query += ` AND (transaction_type = $${params.length} OR type = $${params.length})`;
    }
    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += ' ORDER BY transaction_date DESC LIMIT 100';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch transactions error:', err);
    res.status(500).json({ error: 'Failed to fetch transactions.' });
  }
});

router.post('/', verifyToken, requireRole(['business_owner', 'financial_analyst', 'employee']), async (req, res) => {
  try {
    const { account_id, trade_id, amount, transaction_type, payment_method, description, transaction_date, category, status } = req.body;

    if (!account_id || !amount || !transaction_type || !payment_method) {
      return res.status(400).json({ error: 'Missing required transaction fields.' });
    }

    const query = `
      INSERT INTO transactions (account_id, trade_id, amount, transaction_type, payment_method, description, transaction_date, category, status, user_id)
      VALUES ($1, $2, $3, $4, $5, $6, COALESCE(CAST($7 AS DATE), CURRENT_DATE), $8, COALESCE($9, 'completed'), $10)
      RETURNING *;
    `;
    const values = [
      account_id, 
      trade_id || null, 
      amount, 
      transaction_type, 
      payment_method, 
      description || null, 
      transaction_date, 
      category || null, 
      status, 
      req.user.id
    ];

    const newTx = await db.query(query, values);
    res.status(201).json(newTx.rows[0]);
  } catch (err) {
    console.error('Create transaction error:', err);
    res.status(500).json({ error: 'Failed to create transaction.' });
  }
});

module.exports = router;
