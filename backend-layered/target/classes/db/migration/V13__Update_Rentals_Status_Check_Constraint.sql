-- Update check constraint on rentals status to include DEPRECIATION_SUBMITTED and CANCELLED
ALTER TABLE rentals DROP CONSTRAINT IF EXISTS chk_rentals_status;
ALTER TABLE rentals ADD CONSTRAINT chk_rentals_status CHECK (status IN ('CREATED', 'RENTING', 'RETURNING', 'DEPRECIATION_SUBMITTED', 'DISPUTED', 'COMPLETED', 'CANCELLED'));
