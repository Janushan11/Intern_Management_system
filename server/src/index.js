require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/diary', require('./routes/diary'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/blog', require('./routes/blog'));
app.use('/api/cv', require('./routes/cv'));

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'SkillNest API' }));

// 404 handler
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`SkillNest API running on port ${PORT} [${process.env.NODE_ENV}]`));

module.exports = app;
