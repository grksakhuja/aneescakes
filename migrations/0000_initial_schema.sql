-- Anee's Cakes E-Commerce Platform
-- Initial Database Schema Migration
-- Version: 1.0.0
-- Date: 2025-10-26

-- ========================================
-- USERS TABLE
-- ========================================
CREATE TABLE "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "username" text NOT NULL UNIQUE,
  "email" text NOT NULL UNIQUE,
  "password" text NOT NULL,
  "role" text NOT NULL DEFAULT 'admin',
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- PRODUCTS TABLE
-- ========================================
CREATE TABLE "products" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "description" text,
  "category" text NOT NULL,
  "price" integer NOT NULL,
  "image_url" text,
  "images" json DEFAULT '[]'::json,
  "available" boolean NOT NULL DEFAULT true,
  "in_stock" boolean NOT NULL DEFAULT true,
  "stock_quantity" integer,
  "display_order" integer NOT NULL DEFAULT 0,
  "metadata" json DEFAULT '{}'::json,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- ORDERS TABLE
-- ========================================
CREATE TABLE "orders" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_number" text NOT NULL UNIQUE,
  "customer_name" text NOT NULL,
  "customer_email" text NOT NULL,
  "customer_phone" text,
  "delivery_method" text NOT NULL DEFAULT 'pickup',
  "delivery_address" text,
  "special_instructions" text,
  "subtotal" integer NOT NULL,
  "delivery_fee" integer NOT NULL DEFAULT 0,
  "total" integer NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "payment_status" text NOT NULL DEFAULT 'pending',
  "payment_method" text,
  "notes" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- ORDER ITEMS TABLE
-- ========================================
CREATE TABLE "order_items" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_id" integer NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "product_id" integer REFERENCES "products"("id") ON DELETE SET NULL,
  "product_name" text NOT NULL,
  "product_slug" text,
  "quantity" integer NOT NULL DEFAULT 1,
  "unit_price" integer NOT NULL,
  "total_price" integer NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- GALLERY IMAGES TABLE
-- ========================================
CREATE TABLE "gallery_images" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "image_url" text NOT NULL,
  "thumbnail_url" text,
  "category" text NOT NULL DEFAULT 'general',
  "tags" json DEFAULT '[]'::json,
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "instagram_url" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- PAGE CONTENT TABLE (CMS)
-- ========================================
CREATE TABLE "page_content" (
  "id" serial PRIMARY KEY NOT NULL,
  "page_name" text NOT NULL UNIQUE,
  "content" json NOT NULL,
  "updated_by" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Products indexes
CREATE INDEX "products_category_idx" ON "products"("category");
CREATE INDEX "products_available_idx" ON "products"("available");
CREATE INDEX "products_slug_idx" ON "products"("slug");

-- Orders indexes
CREATE INDEX "orders_status_idx" ON "orders"("status");
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");
CREATE INDEX "orders_order_number_idx" ON "orders"("order_number");

-- Order items indexes
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");

-- Gallery indexes
CREATE INDEX "gallery_images_category_idx" ON "gallery_images"("category");
CREATE INDEX "gallery_images_is_active_idx" ON "gallery_images"("is_active");

-- ========================================
-- COMMENTS
-- ========================================

COMMENT ON TABLE "users" IS 'Admin and staff users for managing the platform';
COMMENT ON TABLE "products" IS 'Product catalog - cakes, desserts, and confections';
COMMENT ON TABLE "orders" IS 'Customer orders with delivery and payment information';
COMMENT ON TABLE "order_items" IS 'Individual items within each order (denormalized for history)';
COMMENT ON TABLE "gallery_images" IS 'Gallery showcase images for Instagram integration';
COMMENT ON TABLE "page_content" IS 'CMS content for About, Contact, and other pages';

COMMENT ON COLUMN "products"."price" IS 'Price in cents (e.g., 8500 = RM 85.00)';
COMMENT ON COLUMN "products"."stock_quantity" IS 'NULL means unlimited stock';
COMMENT ON COLUMN "orders"."order_number" IS 'Human-readable order identifier (e.g., ORD-20250126-0001)';
COMMENT ON COLUMN "orders"."subtotal" IS 'Sum of all order items in cents';
COMMENT ON COLUMN "orders"."total" IS 'Subtotal + delivery fee in cents';
