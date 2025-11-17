const mysql = require('mysql2/promise');

async function updateMySQLConfig() {
  try {
    // Create connection with admin privileges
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

    // Note: We cannot change max_allowed_packet dynamically for the current session
    // It needs to be changed in the MySQL configuration file (my.ini or my.cnf)
    console.log('To increase max_allowed_packet:');
    console.log('1. Locate your MySQL configuration file (my.ini or my.cnf)');
    console.log('2. Add or modify the line: max_allowed_packet=32M');
    console.log('3. Restart the MySQL service');
    console.log('4. The change will take effect after restart');

    // Close connection
    await connection.end();
    console.log('Connection closed');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

updateMySQLConfig();