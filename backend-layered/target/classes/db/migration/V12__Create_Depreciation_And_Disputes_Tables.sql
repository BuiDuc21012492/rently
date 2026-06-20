-- Create depreciation_assessments table
CREATE TABLE depreciation_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rental_id UUID NOT NULL UNIQUE REFERENCES rentals(id) ON DELETE CASCADE,
    lessor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    depreciation_amount NUMERIC(12, 2) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create elements collection table for depreciation evidence urls
CREATE TABLE depreciation_evidence_urls (
    assessment_id UUID NOT NULL REFERENCES depreciation_assessments(id) ON DELETE CASCADE,
    url TEXT NOT NULL
);

-- Create disputes table
CREATE TABLE disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rental_id UUID NOT NULL UNIQUE REFERENCES rentals(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason VARCHAR(500) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create elements collection table for dispute evidence urls
CREATE TABLE dispute_evidence_urls (
    dispute_id UUID NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
    url TEXT NOT NULL
);

-- Create admin_decisions table
CREATE TABLE admin_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rental_id UUID NOT NULL UNIQUE REFERENCES rentals(id) ON DELETE CASCADE,
    admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_depreciation NUMERIC(12, 2) NOT NULL,
    final_depreciation NUMERIC(12, 2) NOT NULL,
    decision_note VARCHAR(500) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_depreciation_assessments_rental_id ON depreciation_assessments(rental_id);
CREATE INDEX idx_disputes_rental_id ON disputes(rental_id);
CREATE INDEX idx_admin_decisions_rental_id ON admin_decisions(rental_id);
