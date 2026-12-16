const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectDB } = require('./config/db');
const { seedDatabase, ensureAdditionalCompanies } = require('./seeds/seedData');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const companyRoutes = require('./routes/company');
const adminRoutes = require('./routes/admin');
const notifRoutes = require('./routes/notifications');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads (PDF resumes)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notifRoutes);

// Root health route
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'InternMatch AI Node.js Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.stack || err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Connect to DB and Start Server
async function startServer() {
  try {
    await connectDB();

    // Check if database is empty and auto-seed on first run
    const { User } = require('./models');
    const userCount = await User.count().catch(() => 0);
    if (userCount === 0) {
      console.log('[Init] No users found. Auto-seeding initial demonstration data...');
      await seedDatabase();
    } else {
      await ensureAdditionalCompanies();
    }

    app.listen(PORT, () => {
      console.log(`===================================================`);
      console.log(` InternMatch AI Backend running at http://localhost:${PORT}`);
      console.log(` Health check: http://localhost:${PORT}/health`);
      console.log(`===================================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
