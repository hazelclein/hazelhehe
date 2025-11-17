-- Update users table to add organizer role
USE eventify_db;

-- Modify role enum to include 'organizer'
ALTER TABLE users MODIFY COLUMN role ENUM('user', 'organizer', 'admin') DEFAULT 'user';

-- Create organizer_profiles table
CREATE TABLE IF NOT EXISTS organizer_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  organization_name VARCHAR(200) NOT NULL,
  organization_type VARCHAR(100),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  website VARCHAR(255),
  description TEXT,
  profile_image VARCHAR(255),
  tax_id VARCHAR(50),
  business_license VARCHAR(255),
  social_media JSON,
  contact_person VARCHAR(100),
  contact_email VARCHAR(100),
  contact_phone VARCHAR(20),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);

-- Insert sample organizer user (password: organizer123)
INSERT INTO users (username, email, password, full_name, role) VALUES
('event_organizer', 'organizer@eventify.com', '$2a$10$otjPTO5l3wYild3Iqi0FRuIQ9RfnHmCSqBdvR.efP0YXdSsz0nHn2', 'Event Organizer', 'organizer')
ON DUPLICATE KEY UPDATE role = 'organizer';

SELECT 'Organizer role setup completed!' AS status;
