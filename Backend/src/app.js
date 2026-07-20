const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const neighborhoodRoutes = require('./routes/neighborhood');
const postRoutes = require('./routes/post');
const alertRoutes = require('./routes/alert');
const authorityRoutes = require('./routes/authority');
const businessRoutes = require('./routes/business');
const commentReactionRoutes = require('./routes/commentReaction');
const reportRoutes = require('./routes/report');
const notificationRoutes = require('./routes/notification');
const adminRoutes = require('./routes/admin');
const sosRoutes = require('./routes/sos');
const chatRoutes = require('./routes/chat');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support base64 image strings
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/neighborhoods', neighborhoodRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/authority', authorityRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api', commentReactionRoutes); // Mounts comments and reactions directly on /api

app.use('/api/report', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/chat', chatRoutes);

// Root path test route
app.get('/', (req, res) => {
  res.json({ message: 'Local Shield Social & Safety Network API is running.' });
});

// Custom 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

module.exports = app;
