-- Creates rentable product listings owned by platform users.
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(180) NOT NULL,
    description TEXT,
    price_per_day NUMERIC(12, 2) NOT NULL,
    category_id UUID NOT NULL REFERENCES categories(id),
    status VARCHAR(30) NOT NULL,
    address TEXT NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_products_price CHECK (price_per_day > 0),
    CONSTRAINT chk_products_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'))
);

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_owner_id ON products(owner_id);
CREATE INDEX idx_products_address ON products USING gin(to_tsvector('simple', address));
CREATE INDEX idx_products_name ON products USING gin(to_tsvector('simple', name));
CREATE INDEX idx_products_price_per_day ON products(price_per_day);
CREATE INDEX idx_products_created_at ON products(created_at);
