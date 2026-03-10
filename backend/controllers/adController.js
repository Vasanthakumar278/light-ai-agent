const Advertisement = require('../models/Advertisement');

const adController = {
  async getAll(req, res) {
    try {
      const ads = await Advertisement.getAll();
      res.json(ads);
    } catch (err) {
      res.json([]);
    }
  },
  async getByCampaign(req, res) {
    try {
      const ads = await Advertisement.getByCampaign(req.params.campaignId);
      res.json(ads);
    } catch (err) {
      res.json([]);
    }
  },
  async create(req, res) {
    try {
      const ad = await Advertisement.create(req.body);
      res.status(201).json(ad);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = adController;
