-- Adds deposit_amount column to products and rentals tables with standard numeric precision.
ALTER TABLE products ADD COLUMN deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE rentals ADD COLUMN deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00;

-- Apply check constraints to make sure deposit is non-negative
ALTER TABLE products ADD CONSTRAINT chk_products_deposit CHECK (deposit_amount >= 0);
ALTER TABLE rentals ADD CONSTRAINT chk_rentals_deposit CHECK (deposit_amount >= 0);
