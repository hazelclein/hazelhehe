const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create new user
  static async create(userData) {
    try {
      const { username, email, password, full_name, role = 'user' } = userData;
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      const userRole = role === 'admin' ? 'admin' : role === 'organizer' ? 'organizer' : 'user';
      
      const query = 'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)';
      const [result] = await db.query(query, [username, email, hashedPassword, full_name, userRole]);
      
      return { id: result.insertId, username, email, full_name, role: userRole };
    } catch (error) {
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const query = 'SELECT * FROM users WHERE email = ?';
      const [results] = await db.query(query, [email]);
      return results[0];
    } catch (error) {
      throw error;
    }
  }

  // Find user by username
  static async findByUsername(username) {
    try {
      const query = 'SELECT * FROM users WHERE username = ?';
      const [results] = await db.query(query, [username]);
      return results[0];
    } catch (error) {
      throw error;
    }
  }

  // Find user by ID
  static async findById(id) {
    try {
      const query = 'SELECT id, username, email, full_name, role, created_at FROM users WHERE id = ?';
      const [results] = await db.query(query, [id]);
      return results[0];
    } catch (error) {
      throw error;
    }
  }

  // Find user by ID including password hash
  static async findByIdWithPassword(id) {
    try {
      const query = 'SELECT * FROM users WHERE id = ?';
      const [results] = await db.query(query, [id]);
      return results[0];
    } catch (error) {
      throw error;
    }
  }

  // Compare password
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get all users (admin only)
  static async getAll() {
    try {
      const query = 'SELECT id, username, email, full_name, role, created_at FROM users';
      const [results] = await db.query(query);
      return results;
    } catch (error) {
      throw error;
    }
  }

  // Get banned organizers (users who were organizers but downgraded to user role)
  static async getBannedOrganizers() {
    try {
      const query = `
        SELECT u.id, u.username, u.email, u.full_name, u.role, u.created_at, u.banned_date,
               op.organization_name, op.organization_type, op.phone, op.address,
               op.city, op.country, op.contact_person, op.contact_email, op.is_verified
        FROM users u
        LEFT JOIN organizer_profiles op ON u.id = op.user_id
        WHERE (u.role = 'user' AND op.user_id IS NOT NULL) OR u.was_organizer = 1
        ORDER BY COALESCE(u.banned_date, u.created_at) DESC
      `;
      const [results] = await db.query(query);
      return results;
    } catch (error) {
      throw error;
    }
  }

  // Update user
  static async update(id, userData) {
    try {
      const fields = [];
      const values = [];

      if (userData.full_name !== undefined) {
        fields.push('full_name = ?');
        values.push(userData.full_name);
      }

      if (userData.email !== undefined) {
        fields.push('email = ?');
        values.push(userData.email);
      }

      if (userData.role !== undefined) {
        fields.push('role = ?');
        values.push(userData.role);
      }

      if (userData.password !== undefined) {
        fields.push('password = ?');
        values.push(userData.password);
      }
      
      if (userData.banned_date !== undefined) {
        fields.push('banned_date = ?');
        values.push(userData.banned_date);
      }
      
      if (userData.was_organizer !== undefined) {
        fields.push('was_organizer = ?');
        values.push(userData.was_organizer);
      }

      if (fields.length === 0) {
        return { affectedRows: 0 };
      }

      const query = `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      values.push(id);

      const [result] = await db.query(query, values);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Delete user
  static async delete(id) {
    try {
      const query = 'DELETE FROM users WHERE id = ?';
      const [result] = await db.query(query, [id]);
      return result;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;
