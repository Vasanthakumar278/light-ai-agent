const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const campaignRoutes = require('./routes/campaigns');
const adRoutes = require('./routes/ads');
const scheduleRoutes = require('./routes/schedules');
const analyticsRoutes = require('./routes/analytics');
const aiRoutes = require('./routes/ai');
const socialRoutes = require('./routes/social');
const instagramRoutes = require('./routes/instagram-new');
const trendRoutes = require('./routes/trends');
const posterSchedulerRoutes = require('./poster-scheduler/schedulerController');
const interactivePosterRoutes = require('./ai-interactive-poster/aiChatController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Performance optimizations
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/poster-scheduler/generated', express.static(path.join(__dirname, 'poster-scheduler', 'generated')));

// Routes
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/instagram', instagramRoutes);
app.use('/api/trends', trendRoutes);
app.use('/api/poster-scheduler', posterSchedulerRoutes);
app.use('/api/interactive-poster', interactivePosterRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Agentic Ads Server running on port ${PORT}`);
});
