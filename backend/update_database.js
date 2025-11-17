const mysql = require('mysql2/promise');
require('dotenv').config();

async function addOrganizerIdColumn() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'eventnin_db'
    });

    console.log('Connected to database');

    // Add currency column if it doesn't exist
    try {
      await connection.execute(`
        ALTER TABLE events 
        ADD COLUMN currency VARCHAR(10) DEFAULT 'USD' AFTER price
      `);
      console.log('Added currency column');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('Currency column already exists');
      } else {
        console.error('Error adding currency column:', error.message);
      }
    }

    // Add ticket_prices column if it doesn't exist
    try {
      await connection.execute(`
        ALTER TABLE events 
        ADD COLUMN ticket_prices JSON AFTER currency
      `);
      console.log('Added ticket_prices column');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('Ticket_prices column already exists');
      } else {
        console.error('Error adding ticket_prices column:', error.message);
      }
    }

    // Add organizer_id column if it doesn't exist
    try {
      await connection.execute(`
        ALTER TABLE events 
        ADD COLUMN organizer_id INT AFTER id
      `);
      console.log('Added organizer_id column');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('Organizer_id column already exists');
      } else {
        console.error('Error adding organizer_id column:', error.message);
      }
    }

    // Add foreign key constraint if it doesn't exist
    try {
      await connection.execute(`
        ALTER TABLE events 
        ADD CONSTRAINT fk_events_organizer 
        FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE SET NULL
      `);
      console.log('Added foreign key constraint');
    } catch (error) {
      if (error.message.includes('Duplicate foreign key constraint name')) {
        console.log('Foreign key constraint already exists');
      } else {
        console.error('Error adding foreign key constraint:', error.message);
      }
    }

    await connection.end();
    console.log('Database update completed');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

addOrganizerIdColumn();