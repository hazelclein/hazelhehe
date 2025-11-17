const mysql = require('mysql2/promise');
require('dotenv').config();

async function addTestUser() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'eventify_db'
    });

    console.log('✅ Connected to database');

    // Check if user already exists
    const [existing] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      ['john@example.com']
    );

    if (existing.length > 0) {
      console.log('ℹ️  User john@example.com already exists');
      await connection.end();
      return;
    }

    // Insert test user (password: password123)
    const [result] = await connection.query(
      `INSERT INTO users (username, email, password, full_name, role) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'john_doe',
        'john@example.com',
        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'John Doe',
        'user'
      ]
    );

    console.log('✅ Test user created successfully!');
    console.log('📧 Email: john@example.com');
    console.log('🔑 Password: password123');
    console.log('👤 Role: user');

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

addTestUser();
