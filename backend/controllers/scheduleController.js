const Schedule = require('../models/Schedule');

const scheduleController = {
  async getAll(req, res) {
    try {
      const schedules = await Schedule.getAll();
      res.json(schedules);
    } catch (err) {
      res.json([]);
    }
  },
  async getByCampaign(req, res) {
    try {
      const schedules = await Schedule.getByCampaign(req.params.campaignId);
      res.json(schedules);
    } catch (err) {
      res.json([]);
    }
  },
  async create(req, res) {
    try {
      const schedule = await Schedule.create(req.body);
      res.status(201).json(schedule);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = scheduleController;
