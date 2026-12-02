const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/summary', verifyToken, requireRole(['business_owner', 'financial_analyst']), async (req, res) => {
  try {
    const incomeQuery = `
      SELECT COALESCE(SUM(amount), 0) as total_income 
      FROM transactions 
      WHERE transaction_type = 'income' OR type = 'income';
    `;
    const expenseQuery = `
      SELECT COALESCE(SUM(amount), 0) as total_expenses 
      FROM transactions 
      WHERE transaction_type = 'expense' OR type = 'expense';
    `;

    const incomeRes = await db.query(incomeQuery);
    const expenseRes = await db.query(expenseQuery);

    const total_income = parseFloat(incomeRes.rows[0].total_income);
    const total_expenses = parseFloat(expenseRes.rows[0].total_expenses);
    const net_profit = total_income - total_expenses;

    res.json({
      total_income,
      total_expenses,
      net_profit,
      financial_summary: 'Dashboard metrics calculated successfully.'
    });
  } catch (err) {
    console.error('Dashboard summary error:', err);
    res.status(500).json({ error: 'Failed to calculate financial dashboard summary.' });
  }
});

module.exports = router;
