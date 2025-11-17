const db = require('../config/database');

class Booking {
  static async create(bookingData) {
    try {
      const { user_id, event_id, ticket_type, quantity, total_price, payment_method, payment_status } = bookingData;
      
      // Start transaction
      await db.query('START TRANSACTION');
      
      try {
        // Check if user already has ANY booking for this event (regardless of ticket type)
        const [existingUserBookings] = await db.query(
          'SELECT id, quantity FROM bookings WHERE user_id = ? AND event_id = ?',
          [user_id, event_id]
        );
        
        let result;
        if (existingUserBookings.length > 0) {
          // Check if user already has this specific ticket type for this event
          const [existingTicketTypeBookings] = await db.query(
            'SELECT id, quantity FROM bookings WHERE user_id = ? AND event_id = ? AND ticket_type = ?',
            [user_id, event_id, ticket_type]
          );
          
          if (existingTicketTypeBookings.length > 0) {
            // User already has this ticket type for this event, update quantity
            const existingBooking = existingTicketTypeBookings[0];
            const newQuantity = existingBooking.quantity + quantity;
            const newTotalPrice = (total_price / quantity) * newQuantity; // Recalculate total price
            
            await db.query(
              'UPDATE bookings SET quantity = ?, total_price = ? WHERE id = ?',
              [newQuantity, newTotalPrice, existingBooking.id]
            );
            
            result = { insertId: existingBooking.id };
          } else {
            // User has booking for this event but not this ticket type, create new booking
            const [insertResult] = await db.query(
              `INSERT INTO bookings (user_id, event_id, ticket_type, quantity, total_price, payment_method, payment_status) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [user_id, event_id, ticket_type, quantity, total_price, payment_method, payment_status || 'completed']
            );
            
            result = insertResult;
          }
        } else {
          // Create new booking (first time user is booking for this event)
          const [insertResult] = await db.query(
            `INSERT INTO bookings (user_id, event_id, ticket_type, quantity, total_price, payment_method, payment_status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [user_id, event_id, ticket_type, quantity, total_price, payment_method, payment_status || 'completed']
          );
          
          result = insertResult;
        }
        
        // Update event attendees count - only increment if this is the user's first booking for this event
        if (existingUserBookings.length === 0) {
          await db.query(
            'UPDATE events SET attendees = COALESCE(attendees, 0) + 1 WHERE id = ?',
            [event_id]
          );
        }
        
        // Commit transaction
        await db.query('COMMIT');
        
        return { id: result.insertId, ...bookingData };
      } catch (error) {
        // Rollback transaction on error
        await db.query('ROLLBACK');
        throw error;
      }
    } catch (error) {
      throw error;
    }
  }

  static async getByEventId(eventId) {
    try {
      const [rows] = await db.query(
        `SELECT b.*, u.username, u.full_name, u.email 
         FROM bookings b 
         JOIN users u ON b.user_id = u.id 
         WHERE b.event_id = ? 
         ORDER BY b.created_at DESC`,
        [eventId]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getByUserId(userId) {
    try {
      const [rows] = await db.query(
        `SELECT b.*, e.title as event_title, e.date as event_date 
         FROM bookings b 
         JOIN events e ON b.event_id = e.id 
         WHERE b.user_id = ? 
         ORDER BY b.created_at DESC`,
        [userId]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getByOrganizerId(organizerId) {
    try {
      const [rows] = await db.query(
        `SELECT b.*, u.username, u.full_name, u.email, e.title as event_title 
         FROM bookings b 
         JOIN users u ON b.user_id = u.id 
         JOIN events e ON b.event_id = e.id 
         WHERE e.organizer_id = ? 
         ORDER BY b.created_at DESC`,
        [organizerId]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async countByEventId(eventId) {
    try {
      const [rows] = await db.query(
        'SELECT COUNT(*) as count FROM bookings WHERE event_id = ?',
        [eventId]
      );
      return rows[0].count;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      await db.query('DELETE FROM bookings WHERE id = ?', [id]);
      return { id };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Booking;