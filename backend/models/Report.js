const db = require('../config/database');

class Report {
  static async create(reportData) {
    const { event_id, user_id, reason, description, reporter_name, reporter_email } = reportData;
    const query = `
      INSERT INTO reports (event_id, user_id, reason, description, reporter_name, reporter_email, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    
    // Ensure all parameters are not undefined, use null for missing values
    const params = [
      event_id || null,
      user_id || null,
      reason || null,
      description || '',
      reporter_name || null,
      reporter_email || null
    ];
    
    const result = await db.execute(query, params);
    return { id: result.insertId, ...reportData, created_at: new Date() };
  }

  static async getAll() {
    const query = `
      SELECT r.*, e.title as event_title, u.username as reporter_username
      FROM reports r
      LEFT JOIN events e ON r.event_id = e.id
      LEFT JOIN users u ON r.user_id = u.id
      ORDER BY r.created_at DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  static async getById(id) {
    const query = `
      SELECT r.*, e.title as event_title, u.username as reporter_username
      FROM reports r
      LEFT JOIN events e ON r.event_id = e.id
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `;
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }

  static async getByEventId(eventId) {
    const query = `
      SELECT r.*, u.username as reporter_username
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.event_id = ?
      ORDER BY r.created_at DESC
    `;
    const [rows] = await db.execute(query, [eventId]);
    return rows;
  }

  static async update(id, updateData) {
    const { status, admin_notes } = updateData;
    const query = `
      UPDATE reports 
      SET status = ?, admin_notes = ?, updated_at = NOW()
      WHERE id = ?
    `;
    const params = [status, admin_notes, id];
    await db.execute(query, params);
    return { id, ...updateData, updated_at: new Date() };
  }

  static async delete(id) {
    const query = 'DELETE FROM reports WHERE id = ?';
    await db.execute(query, [id]);
    return { id };
  }
}

module.exports = Report;