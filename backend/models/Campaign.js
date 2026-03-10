const pool = require('../config/db');

const Campaign = {
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM campaigns ORDER BY created_at DESC');
    return rows;
  },
  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM campaigns WHERE campaign_id = ?', [id]);
    return rows[0];
  },
  async create(data) {
    const { user_id, name, platform, campaign_type, product_name, product_description, target_goal, ads_per_day } = data;
    const [result] = await pool.query(
      'INSERT INTO campaigns (user_id, name, platform, campaign_type, product_name, product_description, target_goal, ads_per_day) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [user_id || 1, name, platform, campaign_type, product_name, product_description, target_goal, ads_per_day || 1]
    );
    return { campaign_id: result.insertId, ...data };
  },
  async updateStatus(id, status) {
    await pool.query('UPDATE campaigns SET status = ? WHERE campaign_id = ?', [status, id]);
  }
};

module.exports = Campaign;
