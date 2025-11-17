-- Update events table to add organizer_id column
USE eventnin_db;

-- Add organizer_id column
ALTER TABLE events 
ADD COLUMN organizer_id INT AFTER id;

-- Add foreign key constraint
ALTER TABLE events 
ADD CONSTRAINT fk_events_organizer 
FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE SET NULL;

-- Show updated structure
DESCRIBE events;