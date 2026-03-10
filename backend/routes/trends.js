const express = require('express');
const router = express.Router();
const trendService = require('../services/trendService');

// GET /api/trends/news
router.get('/news', async (req, res) => {
    try {
        const { category } = req.query;
        const news = await trendService.getTrendingNews(category);
        res.json({ success: true, data: news });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/trends/analyze
router.get('/analyze', async (req, res) => {
    try {
        const analysis = await trendService.analyzeTrends();
        res.json({ success: true, data: analysis });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/trends/radar
router.get('/radar', async (req, res) => {
    try {
        const radar = await trendService.getLaunchRadar();
        res.json({ success: true, data: radar });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/trends/social
router.get('/social', async (req, res) => {
    try {
        const trends = await trendService.getSocialTrends();
        res.json({ success: true, data: trends });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/trends/scores
router.get('/scores', async (req, res) => {
    try {
        const scores = await trendService.getLiveScores();
        res.json({ success: true, data: scores });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/trends/opportunities
router.get('/opportunities', async (req, res) => {
    try {
        const opps = await trendService.getAdOpportunities();
        res.json({ success: true, data: opps });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
