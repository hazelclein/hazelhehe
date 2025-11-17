const db = require('../config/database');

class Event {
  static async findAll() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM events ORDER BY date DESC'
      );
      // Parse ticket_prices JSON for each event
      return rows.map(event => ({
        ...event,
        ticket_prices: event.ticket_prices ? JSON.parse(event.ticket_prices) : null
      }));
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM events WHERE id = ?',
        [id]
      );
      const event = rows[0];
      if (event && event.ticket_prices) {
        event.ticket_prices = JSON.parse(event.ticket_prices);
      }
      return event;
    } catch (error) {
      throw error;
    }
  }

  static async create(eventData) {
    try {
      const { title, description, category, date, time, location, image, price, currency, ticket_prices, featured } = eventData;
      
      // Convert ticket_prices object to JSON string
      const ticketPricesJson = ticket_prices ? JSON.stringify(ticket_prices) : null;
      
      const [result] = await db.query(
        `INSERT INTO events (title, description, category, date, time, location, image, price, currency, ticket_prices, attendees, featured) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, description, category, date, time, location, image, price, currency || 'USD', ticketPricesJson, 0, featured || false]
      );
      return { id: result.insertId, ...eventData };
    } catch (error) {
      throw error;
    }
  }

  static async update(id, eventData) {
    try {
      const { title, description, category, date, time, location, image, price, currency, ticket_prices, featured } = eventData;
      
      // Convert ticket_prices object to JSON string
      const ticketPricesJson = ticket_prices ? JSON.stringify(ticket_prices) : null;
      
      await db.query(
        `UPDATE events 
         SET title = ?, description = ?, category = ?, date = ?, time = ?, 
             location = ?, image = ?, price = ?, currency = ?, ticket_prices = ?, featured = ?
         WHERE id = ?`,
        [title, description, category, date, time, location, image, price, currency || 'USD', ticketPricesJson, featured, id]
      );
      return { id, ...eventData };
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      await db.query('DELETE FROM events WHERE id = ?', [id]);
      return { id };
    } catch (error) {
      throw error;
    }
  }

  static async findByCategory(category) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM events WHERE category = ? ORDER BY date DESC',
        [category]
      );
      // Parse ticket_prices JSON for each event
      return rows.map(event => ({
        ...event,
        ticket_prices: event.ticket_prices ? JSON.parse(event.ticket_prices) : null
      }));
    } catch (error) {
      throw error;
    }
  }

  static async findFeatured() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM events WHERE featured = true ORDER BY date DESC'
      );
      // Parse ticket_prices JSON for each event
      return rows.map(event => ({
        ...event,
        ticket_prices: event.ticket_prices ? JSON.parse(event.ticket_prices) : null
      }));
    } catch (error) {
      throw error;
    }
  }

  static async findByOrganizer(organizerId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM events WHERE organizer_id = ? ORDER BY date DESC',
        [organizerId]
      );
      // Parse ticket_prices JSON for each event
      return rows.map(event => ({
        ...event,
        ticket_prices: event.ticket_prices ? JSON.parse(event.ticket_prices) : null
      }));
    } catch (error) {
      throw error;
    }
  }

  static async deleteByOrganizer(organizerId) {
    try {
      await db.query('DELETE FROM events WHERE organizer_id = ?', [organizerId]);
      return { organizerId };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Event;