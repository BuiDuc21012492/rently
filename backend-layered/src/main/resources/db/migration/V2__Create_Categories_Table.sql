-- Creates product categories used by search and product classification.
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    icon_url TEXT
);

CREATE INDEX idx_categories_slug ON categories(slug);
