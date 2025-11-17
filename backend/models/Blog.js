const db = require('../config/database');

class Blog {
  // Create a new blog post
  static async create(blogData) {
    try {
      const {
        title,
        content,
        excerpt,
        category,
        author_id,
        author_type,
        image,
        published = false,
        featured = false
      } = blogData;

      const query = `
        INSERT INTO blogs 
        (title, content, excerpt, category, author_id, author_type, image, published, featured) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await db.query(query, [
        title,
        content,
        excerpt,
        category,
        author_id,
        author_type,
        image,
        published,
        featured
      ]);

      return { id: result.insertId, ...blogData };
    } catch (error) {
      throw error;
    }
  }

  // Get all published blogs
  static async getAllPublished() {
    try {
      const query = `
        SELECT b.*, u.username as author_name, u.full_name as author_full_name
        FROM blogs b
        JOIN users u ON b.author_id = u.id
        WHERE b.published = TRUE
        ORDER BY b.created_at DESC
      `;
      const [results] = await db.query(query);
      return results;
    } catch (error) {
      throw error;
    }
  }

  // Get blog by ID
  static async getById(id) {
    try {
      const query = `
        SELECT b.*, u.username as author_name, u.full_name as author_full_name
        FROM blogs b
        JOIN users u ON b.author_id = u.id
        WHERE b.id = ?
      `;
      const [results] = await db.query(query, [id]);
      return results[0];
    } catch (error) {
      throw error;
    }
  }

  // Get blogs by author
  static async getByAuthor(author_id) {
    try {
      const query = `
        SELECT b.*, u.username as author_name, u.full_name as author_full_name
        FROM blogs b
        JOIN users u ON b.author_id = u.id
        WHERE b.author_id = ?
        ORDER BY b.created_at DESC
      `;
      const [results] = await db.query(query, [author_id]);
      return results;
    } catch (error) {
      throw error;
    }
  }

  // Get all blogs (for admin)
  static async getAll() {
    try {
      const query = `
        SELECT b.*, u.username as author_name, u.full_name as author_full_name
        FROM blogs b
        JOIN users u ON b.author_id = u.id
        ORDER BY b.created_at DESC
      `;
      const [results] = await db.query(query);
      return results;
    } catch (error) {
      throw error;
    }
  }

  // Update blog
  static async update(id, blogData) {
    try {
      const fields = [];
      const values = [];

      Object.keys(blogData).forEach(key => {
        if (key !== 'id') {
          fields.push(`${key} = ?`);
          values.push(blogData[key]);
        }
      });

      if (fields.length === 0) {
        return { affectedRows: 0 };
      }

      const query = `UPDATE blogs SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      values.push(id);

      const [result] = await db.query(query, values);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Delete blog
  static async delete(id) {
    try {
      const query = 'DELETE FROM blogs WHERE id = ?';
      const [result] = await db.query(query, [id]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Get featured blogs
  static async getFeatured() {
    try {
      const query = `
        SELECT b.*, u.username as author_name, u.full_name as author_full_name
        FROM blogs b
        JOIN users u ON b.author_id = u.id
        WHERE b.published = TRUE AND b.featured = TRUE
        ORDER BY b.created_at DESC
        LIMIT 3
      `;
      const [results] = await db.query(query);
      return results;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Blog;