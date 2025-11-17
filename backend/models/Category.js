const db = require('../config/database');

class Category {
  static async findAll() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM categories WHERE is_active = TRUE ORDER BY name ASC'
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async findAllIncludingInactive() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM categories ORDER BY name ASC'
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM categories WHERE id = ?',
        [id]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findBySlug(slug) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM categories WHERE slug = ?',
        [slug]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async create(categoryData) {
    try {
      const { name, slug, description, icon, color, is_active } = categoryData;
      const [result] = await db.query(
        `INSERT INTO categories (name, slug, description, icon, color, is_active) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, slug, description || null, icon || null, color || '#667eea', is_active !== undefined ? is_active : true]
      );
      return { id: result.insertId, ...categoryData };
    } catch (error) {
      throw error;
    }
  }

  static async update(id, categoryData) {
    try {
      const { name, slug, description, icon, color, is_active } = categoryData;
      await db.query(
        `UPDATE categories 
         SET name = ?, slug = ?, description = ?, icon = ?, color = ?, is_active = ?
         WHERE id = ?`,
        [name, slug, description || null, icon || null, color || '#667eea', is_active !== undefined ? is_active : true, id]
      );
      return { id, ...categoryData };
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      await db.query('DELETE FROM categories WHERE id = ?', [id]);
      return { id };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Category;

