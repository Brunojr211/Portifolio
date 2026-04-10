require('./config/env');
require('./utils/db');

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const questionRoutes = require('./routes/questionRoutes');
const historyRoutes = require('./routes/historyRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const billingRoutes = require('./routes/billingRoutes');
const planRoutes = require('./routes/planRoutes');
const { stripeWebhookController } = require('./controllers/billingController');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

app.use(helmet());
app.use(morgan('combined'));

app.post('/billing/webhook', express.raw({ type: 'application/json' }), stripeWebhookController);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/public', express.static(path.join(__dirname, '../public')));

app.get('/health', (req, res) => res.status(200).json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/question', questionRoutes);
app.use('/history', historyRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/billing', billingRoutes);
app.use('/plans', planRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.use(errorMiddleware);

module.exports = app;
