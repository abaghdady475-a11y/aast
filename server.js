const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const dashboardRoutes = require('./routes/dashboard');
const analysisRoutes = require('./routes/analysis');
const predictionRoutes = require('./routes/predictions');
const riskRoutes = require('./routes/risks');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/risks', riskRoutes);

app.get('/api/health', (req, res) => {
  res.json({ message: 'Finora AI Finance API is active.' });
});

app.get('/', (req, res) => {
  res.json({ message: 'Finora AI Finance backend is running.' });
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;