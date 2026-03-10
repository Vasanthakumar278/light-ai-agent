const express = require('express');
const router = express.Router();
const socialPublisher = require('../services/socialPublisher');
const aiOptimizer = require('../services/aiOptimizer');

// Publish a poster/video
router.post('/publish', async (req, res) => {
    try {
        const { adData, platform, accessToken, igUserId } = req.body;
        const result = await socialPublisher.publish(adData, platform, accessToken, igUserId);
        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to publish to social media' });
    }
});

// Fetch Analytics
router.post('/analytics', async (req, res) => {
    try {
        const { mediaId, accessToken } = req.body;
        const result = await socialPublisher.fetchAnalytics(mediaId, accessToken);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// AI Optimization
router.post('/optimize', async (req, res) => {
    try {
        const { analytics } = req.body;
        const result = aiOptimizer.analyze(analytics);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate AI optimization' });
    }
});

// Get Auth URL
router.get('/auth-url', (req, res) => {
    res.json({ url: socialPublisher.getAuthUrl() });
});

module.exports = router;
