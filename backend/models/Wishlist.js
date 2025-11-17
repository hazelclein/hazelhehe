const db = require('../config/database');

class Wishlist {
  static async add(userId, eventId) {
    const query = `
      INSERT INTO wishlist (user_id, event_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE created_at = created_at
    `;
    const [result] = await db.query(query, [userId, eventId]);
    return result;
  }

  static async remove(userId, eventId) {
    const query = 'DELETE FROM wishlist WHERE user_id = ? AND event_id = ?';
    const [result] = await db.query(query, [userId, eventId]);
    return result;
  }

  static async getUserWishlistIds(userId) {
    const query = 'SELECT event_id FROM wishlist WHERE user_id = ? ORDER BY created_at DESC';
    const [rows] = await db.query(query, [userId]);
    return rows.map(row => row.event_id);
  }

  static async getUserWishlistEvents(userId) {
    const query = `
      SELECT e.*
      FROM wishlist w
      JOIN events e ON w.event_id = e.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `;
    const [rows] = await db.query(query, [userId]);
    return rows.map(event => ({
      ...event,
      ticket_prices: event.ticket_prices ? JSON.parse(event.ticket_prices) : null
    }));
  }

  static async isInWishlist(userId, eventId) {
    const query = 'SELECT id FROM wishlist WHERE user_id = ? AND event_id = ? LIMIT 1';
    const [rows] = await db.query(query, [userId, eventId]);
    return rows.length > 0;
  }
}

module.exports = Wishlist;
