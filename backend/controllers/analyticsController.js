const performanceLearning = require('../services/performanceLearning');

const analyticsController = {
  async getByCampaign(req, res) {
    try {
      const data = performanceLearning.generateSimulatedData(req.params.campaignId);
      const analysis = performanceLearning.analyze(data);
      res.json({ performance_data: data, analysis });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async getOverview(req, res) {
    try {
      const overview = {
        total_campaigns: 0,
        active_campaigns: 0,
        total_ads: 0,
        total_views: 0,
        total_clicks: 0,
        avg_engagement: '0%',
        avg_ctr: '0%',
        monthly_trend: [
          { month: 'Jan', views: 0, clicks: 0 },
          { month: 'Feb', views: 0, clicks: 0 },
          { month: 'Mar', views: 0, clicks: 0 },
          { month: 'Apr', views: 0, clicks: 0 },
          { month: 'May', views: 0, clicks: 0 },
          { month: 'Jun', views: 0, clicks: 0 }
        ],
        platform_breakdown: [
          { platform: 'Instagram', percentage: 0, views: 0 },
          { platform: 'YouTube', percentage: 0, views: 0 },
          { platform: 'Facebook', percentage: 0, views: 0 }
        ]
      };
      res.json(overview);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = analyticsController;
