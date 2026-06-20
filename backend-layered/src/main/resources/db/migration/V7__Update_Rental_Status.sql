-- Drops the old chk_rentals_status check constraint, migrates data to the new lifecycle, and applies new constraints.
ALTER TABLE rentals DROP CONSTRAINT chk_rentals_status;

UPDATE rentals SET status = 'CREATED' WHERE status = 'PENDING';
UPDATE rentals SET status = 'COMPLETED' WHERE status = 'CANCELLED';
UPDATE rentals SET status = 'RENTING' WHERE status IN ('CONFIRMED', 'ACTIVE');

ALTER TABLE rentals ADD CONSTRAINT chk_rentals_status CHECK (status IN ('CREATED', 'RENTING', 'RETURNING', 'COMPLETED', 'DISPUTED'));
