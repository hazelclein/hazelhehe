-- Create database
CREATE DATABASE IF NOT EXISTS eventify_db;
USE eventify_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_username (username)
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  date DATE NOT NULL,
  time VARCHAR(20),
  location VARCHAR(200),
  image VARCHAR(255),
  price VARCHAR(50),
  attendees INT DEFAULT 0,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  ticket_type VARCHAR(50),
  quantity INT DEFAULT 1,
  total_price DECIMAL(10, 2),
  payment_method VARCHAR(50),
  payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Insert sample users
-- Admin user (password: admin123)
INSERT INTO users (username, email, password, full_name, role) VALUES
('admin', 'admin@eventify.com', '$2a$10$otjPTO5l3wYild3Iqi0FRuIQ9RfnHmCSqBdvR.efP0YXdSsz0nHn2', 'Admin User', 'admin');

-- Regular user (password: password123)
INSERT INTO users (username, email, password, full_name, role) VALUES
('john_doe', 'john@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Doe', 'user');

-- Insert sample events
INSERT INTO events (title, description, category, date, time, location, image, price, attendees, featured) VALUES
('Summer Music Festival 2024', 'Join us for the biggest music festival of the year featuring top artists from around the world', 'music', '2024-12-15', '18:00 - 23:00', 'Central Park, New York', 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400&h=300&fit=crop', 'From $45', 1234, TRUE),
('Tech Conference 2024', 'Annual technology conference featuring the latest innovations and industry leaders', 'conference', '2024-12-20', '09:00 - 17:00', 'Convention Center, San Francisco', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop', 'From $99', 856, TRUE),
('Art Exhibition: Modern Masters', 'Explore contemporary art from renowned artists around the globe', 'art', '2024-12-10', '10:00 - 20:00', 'Metropolitan Museum, NYC', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=300&fit=crop', 'From $25', 432, FALSE),
('Food & Wine Festival', 'Taste exquisite cuisines and fine wines from world-class chefs', 'food', '2024-12-18', '12:00 - 22:00', 'Harbor Bay, Miami', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop', 'From $75', 678, FALSE),
('Marathon 2024', 'Annual city marathon - run for a cause and stay healthy', 'sports', '2024-12-05', '06:00 - 12:00', 'City Center, Boston', 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=400&h=300&fit=crop', 'From $30', 2341, FALSE),
('Comedy Night Live', 'Laugh out loud with top comedians performing live', 'entertainment', '2024-12-22', '20:00 - 23:00', 'Comedy Club, LA', 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=400&h=300&fit=crop', 'From $40', 234, FALSE);
