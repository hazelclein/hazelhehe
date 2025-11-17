const mysql = require('mysql2/promise');

async function checkAndUpdateMySQLConfig() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'eventnin_db'
    });

    console.log('Connected to MySQL database');

    // Check current max_allowed_packet size
    const [rows] = await connection.execute("SHOW VARIABLES LIKE 'max_allowed_packet'");
    console.log('Current max_allowed_packet:', rows[0].Value);

    // Close connection
    await connection.end();
    console.log('Connection closed');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkAndUpdateMySQLConfig();