-- Update events table to add currency and ticket_prices columns
USE eventnin_db;

-- Add currency column (default USD)
ALTER TABLE events 
ADD COLUMN currency VARCHAR(10) DEFAULT 'USD' AFTER price;

-- Add ticket_prices column (JSON format)
ALTER TABLE events 
ADD COLUMN ticket_prices JSON AFTER currency;

-- Update existing events with default ticket prices
UPDATE events SET 
  currency = 'USD',
  ticket_prices = JSON_OBJECT(
    'regular', 45.00,
    'vip', 99.00,
    'premium', 149.00
  )
WHERE ticket_prices IS NULL;

-- Show updated structure
DESCRIBE events;
