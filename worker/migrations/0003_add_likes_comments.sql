-- Add likes and comments to storefront_items
ALTER TABLE storefront_items ADD COLUMN likes INTEGER DEFAULT 0;
ALTER TABLE storefront_items ADD COLUMN comments TEXT DEFAULT '[]';
