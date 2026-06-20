-- Add coordinates for distance-based filtering
ALTER TABLE products ADD COLUMN latitude DOUBLE PRECISION;
ALTER TABLE products ADD COLUMN longitude DOUBLE PRECISION;

-- Seed mock coordinates for existing items
UPDATE products SET latitude = 21.0285, longitude = 105.8542 WHERE address ILIKE '%HN%' OR address ILIKE '%Hà Nội%' OR address ILIKE '%Hanoi%';
UPDATE products SET latitude = 10.7626, longitude = 106.6602 WHERE latitude IS NULL;
