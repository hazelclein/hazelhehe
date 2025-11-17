const mysql = require('mysql2/promise');
require('dotenv').config();

// Konfigurasi koneksi ke MySQL XAMPP menggunakan environment variables dengan Promise
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'eventify_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// Test koneksi
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database successfully!');
    console.log('📊 Database: ' + (process.env.DB_NAME || 'eventify_db'));
    connection.release();
  } catch (err) {
    console.error('❌ Error connecting to database:', err.message);
    console.error('Please make sure:');
    console.error('1. MySQL is running in XAMPP');
    console.error('2. Database "eventify_db" exists');
    console.error('3. Check .env file configuration');
  }
})();

module.exports = pool;