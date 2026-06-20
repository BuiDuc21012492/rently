-- Seeds initial product categories for the platform.
INSERT INTO categories (id, name, slug, icon_url) VALUES
('8a7b3b4f-8b27-4c4c-a1c1-4b13689c1c4f', 'Điện tử', 'electronic', null),
('7b7c3c5f-9c27-4c4c-a1c1-4b13689c1c5f', 'Thể thao', 'sports', null),
('6c7d3d6f-ac27-4c4c-a1c1-4b13689c1c6f', 'Dã ngoại', 'camping', null),
('5d7e3e7f-bc27-4c4c-a1c1-4b13689c1c7f', 'Âm nhạc', 'music', null),
('4e7f3f8f-cc27-4c4c-a1c1-4b13689c1c8f', 'Phương tiện', 'vehicles', null),
('3f8a3a9f-dc27-4c4c-a1c1-4b13689c1c9f', 'Gia dụng', 'household', null)
ON CONFLICT (slug) DO NOTHING;
