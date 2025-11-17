-- Create categories table
USE eventnin_db;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(100),
  color VARCHAR(20) DEFAULT '#667eea',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_is_active (is_active)
);

-- Insert default categories
INSERT INTO categories (name, slug, description, icon, color) VALUES
('All Events', 'all', 'All available events', 'calendar', '#667eea'),
('Music', 'music', 'Concerts, festivals, and music events', 'music', '#f093fb'),
('Sports', 'sports', 'Sports competitions and games', 'activity', '#4facfe'),
('Art & Culture', 'art', 'Art exhibitions and cultural events', 'palette', '#43e97b'),
('Technology', 'technology', 'Tech conferences and workshops', 'cpu', '#fa709a'),
('Food & Drink', 'food', 'Food festivals and culinary events', 'coffee', '#fee140'),
('Conference', 'conference', 'Business and professional conferences', 'users', '#30cfd0'),
('Entertainment', 'entertainment', 'Shows, comedy, and entertainment', 'film', '#a8edea');

