const Campaign = require('../models/Campaign');

const campaignController = {
  async getAll(req, res) {
    try {
      const campaigns = await Campaign.getAll();
      res.json(campaigns);
    } catch (err) {
      // Return mock data if DB not available
      res.json([
        { campaign_id: 1, user_id: 1, name: 'Summer Sale Campaign', platform: 'instagram', campaign_type: 'manual', status: 'active', product_name: 'Summer Collection', created_at: new Date().toISOString() },
        { campaign_id: 2, user_id: 1, name: 'AI Product Launch', platform: 'youtube', campaign_type: 'automatic', status: 'active', product_name: 'AI Assistant Pro', created_at: new Date().toISOString() },
        { campaign_id: 3, user_id: 1, name: 'Holiday Special', platform: 'facebook', campaign_type: 'manual', status: 'completed', product_name: 'Gift Box Set', created_at: new Date().toISOString() }
      ]);
    }
  },
  async getById(req, res) {
    try {
      const campaign = await Campaign.getById(req.params.id);
      if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
      res.json(campaign);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async create(req, res) {
    try {
      const campaign = await Campaign.create(req.body);
      res.status(201).json(campaign);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async updateStatus(req, res) {
    try {
      await Campaign.updateStatus(req.params.id, req.body.status);
      res.json({ message: 'Campaign status updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = campaignController;
