-- Creates tables for managing payments and maintaining an audit trail.

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id VARCHAR(255),
    rental_id UUID NOT NULL REFERENCES rentals(id),
    tenant_id UUID NOT NULL REFERENCES users(id),
    amount NUMERIC(12, 2) NOT NULL,
    payment_type VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    vietqr_order_id VARCHAR(255),
    vietqr_transaction_id VARCHAR(255),
    qr_content TEXT,
    qr_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_payments_amount CHECK (amount > 0)
);

CREATE INDEX idx_payments_rental_id ON payments(rental_id);
CREATE INDEX idx_payments_tenant_id ON payments(tenant_id);
CREATE INDEX idx_payments_status ON payments(payment_status);

CREATE TABLE audit_trails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(255) NOT NULL,
    actor_id UUID,
    actor_role VARCHAR(50),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    old_value TEXT,
    new_value TEXT,
    reason TEXT
);

CREATE INDEX idx_audit_trails_actor ON audit_trails(actor_id);
CREATE INDEX idx_audit_trails_timestamp ON audit_trails(timestamp);
