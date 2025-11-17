const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Create connection
const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'eventnin_db'
});

const newPassword = 'admin123';
const newHash = '$2a$10$otjPTO5l3wYild3Iqi0FRuIQ9RfnHmCSqBdvR.efP0YXdSsz0nHn2';

connection.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
  
  console.log('✅ Connected to database');
  
  // Update admin password
  const updateQuery = `UPDATE users SET password = ? WHERE email = 'admin@eventnin.com'`;
  
  connection.query(updateQuery, [newHash], (err, result) => {
    if (err) {
      console.error('❌ Update failed:', err.message);
      connection.end();
      process.exit(1);
    }
    
    console.log('✅ Admin password updated successfully');
    console.log('   Affected rows:', result.affectedRows);
    
    // Verify the update
    const selectQuery = `SELECT username, email, role FROM users WHERE email = 'admin@eventnin.com'`;
    
    connection.query(selectQuery, (err, results) => {
      if (err) {
        console.error('❌ Verification failed:', err.message);
      } else if (results.length > 0) {
        console.log('\n✅ Admin user verified:');
        console.log('   Username:', results[0].username);
        console.log('   Email:', results[0].email);
        console.log('   Role:', results[0].role);
        console.log('\n🔑 Login credentials:');
        console.log('   Email: admin@eventnin.com');
        console.log('   Password: admin123');
      } else {
        console.log('⚠️  Admin user not found in database');
      }
      
      connection.end();
      console.log('\n✅ Database connection closed');
    });
  });
});
