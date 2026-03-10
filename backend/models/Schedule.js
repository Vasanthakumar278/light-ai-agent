const pool = require('../config/db');

const Schedule = {
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM schedules ORDER BY scheduled_time ASC');
    return rows;
  },
  async getByCampaign(campaignId) {
    const [rows] = await pool.query('SELECT * FROM schedules WHERE campaign_id = ?', [campaignId]);
    return rows;
  },
  async create(data) {
    const { campaign_id, ad_id, platform, scheduled_time } = data;
    const [result] = await pool.query(
      'INSERT INTO schedules (campaign_id, ad_id, platform, scheduled_time) VALUES (?, ?, ?, ?)',
      [campaign_id, ad_id, platform, scheduled_time]
    );
    return { schedule_id: result.insertId, ...data };
  },
  async updateStatus(id, status) {
    await pool.query('UPDATE schedules SET status = ? WHERE schedule_id = ?', [status, id]);
  }
};

module.exports = Schedule;
