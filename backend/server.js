require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'learnhub-api' }));

app.use('/api', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', enrollmentRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)[0]?.message || 'Validation failed';
    return res.status(400).json({ message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier' });
  }

  if (error.code === 11000) {
    return res.status(400).json({ message: 'Duplicate value for a unique field' });
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Not authorized, token is invalid or expired' });
  }

  const statusCode = error.statusCode || 500;
  return res.status(statusCode).json({ message: error.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing from the environment');
    process.exit(1);
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing from the environment');
    process.exit(1);
  }

  try {
    await connectDB();
    app.listen(PORT, () => console.log(`LearnHub API running on port ${PORT}`));
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

module.exports = app;
