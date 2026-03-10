const pool = require('../config/db');

const Advertisement = {
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM advertisements ORDER BY created_at DESC');
    return rows;
  },
  async getByCampaign(campaignId) {
    const [rows] = await pool.query('SELECT * FROM advertisements WHERE campaign_id = ?', [campaignId]);
    return rows;
  },
  async create(data) {
    const { campaign_id, title, description, template_data, video_data, platform_format } = data;
    const [result] = await pool.query(
      'INSERT INTO advertisements (campaign_id, title, description, template_data, video_data, platform_format) VALUES (?, ?, ?, ?, ?, ?)',
      [campaign_id, title, description, JSON.stringify(template_data), JSON.stringify(video_data), platform_format]
    );
    return { ad_id: result.insertId, ...data };
  },
  async updateStatus(id, status) {
    await pool.query('UPDATE advertisements SET status = ? WHERE ad_id = ?', [status, id]);
  }
};

module.exports = Advertisement;
