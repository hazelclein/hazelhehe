-- COMPREHENSIVE DATABASE FIX
-- This will fix all issues with events table
USE eventnin_db;

-- Step 1: Remove any problematic foreign keys on events table
SET @fk_name = NULL;
SET @fk_name = (
  SELECT CONSTRAINT_NAME 
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
  WHERE TABLE_SCHEMA = 'eventnin_db' 
  AND TABLE_NAME = 'events' 
  AND COLUMN_NAME = 'organizer_id' 
  AND REFERENCED_TABLE_NAME = 'users'
  LIMIT 1
);

SET @drop_fk = IF(
  @fk_name IS NOT NULL,
  CONCAT('ALTER TABLE events DROP FOREIGN KEY ', @fk_name),
  'SELECT "No FK to drop" AS info'
);
PREPARE stmt FROM @drop_fk;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 2: Add missing columns if they don't exist
-- Add currency column
SET @col_exists = (
  SELECT COUNT(*) 
  FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'eventnin_db' 
  AND TABLE_NAME = 'events' 
  AND COLUMN_NAME = 'currency'
);

SET @add_currency = IF(
  @col_exists = 0,
  'ALTER TABLE events ADD COLUMN currency VARCHAR(10) DEFAULT "USD" AFTER price',
  'SELECT "Currency column exists" AS info'
);
PREPARE stmt FROM @add_currency;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add ticket_prices column
SET @col_exists = (
  SELECT COUNT(*) 
  FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'eventnin_db' 
  AND TABLE_NAME = 'events' 
  AND COLUMN_NAME = 'ticket_prices'
);

SET @add_ticket_prices = IF(
  @col_exists = 0,
  'ALTER TABLE events ADD COLUMN ticket_prices JSON DEFAULT NULL AFTER currency',
  'SELECT "Ticket_prices column exists" AS info'
);
PREPARE stmt FROM @add_ticket_prices;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add organizer_id column
SET @col_exists = (
  SELECT COUNT(*) 
  FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'eventnin_db' 
  AND TABLE_NAME = 'events' 
  AND COLUMN_NAME = 'organizer_id'
);

SET @add_organizer = IF(
  @col_exists = 0,
  'ALTER TABLE events ADD COLUMN organizer_id INT DEFAULT NULL AFTER ticket_prices',
  'SELECT "Organizer_id column exists" AS info'
);
PREPARE stmt FROM @add_organizer;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 3: Update existing events to have default currency
UPDATE events SET currency = 'USD' WHERE currency IS NULL OR currency = '';

-- Step 4: Verify table structure
SELECT 'Events table structure:' AS info;
DESCRIBE events;

-- Step 5: Test query
SELECT 'Testing events query:' AS info;
SELECT id, title, category, date, price, currency FROM events LIMIT 3;

SELECT 'Database fix completed successfully!' AS status;
