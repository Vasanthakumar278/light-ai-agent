const pool = require('../config/db');

const Performance = {
  async getByCampaign(campaignId) {
    const [rows] = await pool.query('SELECT * FROM performance WHERE campaign_id = ? ORDER BY recorded_at DESC', [campaignId]);
    return rows;
  },
  async create(data) {
    const { campaign_id, ad_id, views, clicks, engagement_rate, conversions, impressions, ctr } = data;
    const [result] = await pool.query(
      'INSERT INTO performance (campaign_id, ad_id, views, clicks, engagement_rate, conversions, impressions, ctr) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [campaign_id, ad_id, views, clicks, engagement_rate, conversions, impressions, ctr]
    );
    return { performance_id: result.insertId, ...data };
  }
};

module.exports = Performance;
