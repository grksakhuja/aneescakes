import { pgTable, text, serial, integer, boolean, json, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ========================================
// USERS TABLE
// ========================================
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(), // bcrypt hashed
  role: text("role").notNull().default("admin"), // 'admin', 'staff'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ========================================
// PRODUCTS TABLE
// ========================================
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  category: text("category").notNull(), // 'specialty-cake', 'sliced-cake', 'dessert', 'candy'
  price: integer("price").notNull(), // in cents (e.g., 8500 = RM 85.00)
  imageUrl: text("image_url"),
  images: json("images").$type<string[]>().default([]),
  available: boolean("available").notNull().default(true),
  inStock: boolean("in_stock").notNull().default(true),
  stockQuantity: integer("stock_quantity"), // null = unlimited
  displayOrder: integer("display_order").notNull().default(0),
  metadata: json("metadata").$type<Record<string, any>>().notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  categoryIdx: index("products_category_idx").on(table.category),
  availableIdx: index("products_available_idx").on(table.available),
  slugIdx: index("products_slug_idx").on(table.slug),
}));

// ========================================
// ORDERS TABLE
// ========================================
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(), // e.g., "ORD-20250126-0001"
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  deliveryMethod: text("delivery_method").notNull().default("pickup"), // 'pickup', 'delivery'
  deliveryAddress: text("delivery_address"),
  specialInstructions: text("special_instructions"),
  subtotal: integer("subtotal").notNull(), // in cents
  deliveryFee: integer("delivery_fee").notNull().default(0),
  total: integer("total").notNull(), // in cents
  status: text("status").notNull().default("pending"), // 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'
  paymentStatus: text("payment_status").notNull().default("pending"), // 'pending', 'paid'
  paymentMethod: text("payment_method"), // 'cash', 'touchngo', 'bank_transfer'
  notes: text("notes"), // admin notes
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  statusIdx: index("orders_status_idx").on(table.status),
  createdAtIdx: index("orders_created_at_idx").on(table.createdAt),
  orderNumberIdx: index("orders_order_number_idx").on(table.orderNumber),
}));

// ========================================
// ORDER ITEMS TABLE
// ========================================
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer("product_id").references(() => products.id, { onDelete: 'set null' }),
  productName: text("product_name").notNull(), // snapshot of name at order time
  productSlug: text("product_slug"),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: integer("unit_price").notNull(), // in cents
  totalPrice: integer("total_price").notNull(), // quantity * unit_price
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orderIdIdx: index("order_items_order_id_idx").on(table.orderId),
}));

// ========================================
// GALLERY IMAGES TABLE
// ========================================
export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  category: text("category").notNull().default("general"), // 'wedding', 'birthday', 'specialty', 'custom', 'general'
  tags: json("tags").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  instagramUrl: text("instagram_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  categoryIdx: index("gallery_images_category_idx").on(table.category),
  isActiveIdx: index("gallery_images_is_active_idx").on(table.isActive),
}));

// ========================================
// PAGE CONTENT TABLE (CMS)
// ========================================
export const pageContent = pgTable("page_content", {
  id: serial("id").primaryKey(),
  pageName: text("page_name").notNull().unique(), // 'about', 'contact', 'terms', 'privacy'
  content: json("content").notNull(), // flexible JSON structure
  updatedBy: text("updated_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ========================================
// ZOD VALIDATION SCHEMAS
// ========================================

// User schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectUserSchema = createSelectSchema(users);

// Product schemas
export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  category: z.enum(['specialty-cake', 'sliced-cake', 'dessert', 'candy'], {
    errorMap: () => ({ message: "Invalid category. Must be one of: specialty-cake, sliced-cake, dessert, candy" }),
  }),
  price: z.number().int().positive({ message: "Price must be a positive integer in cents" }),
  name: z.string().min(1, "Product name is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens"),
});

export const updateProductSchema = insertProductSchema.partial();

export const selectProductSchema = createSelectSchema(products);

// Order schemas
export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderNumber: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email("Valid email is required"),
  deliveryMethod: z.enum(['pickup', 'delivery'], {
    errorMap: () => ({ message: "Delivery method must be 'pickup' or 'delivery'" }),
  }),
  subtotal: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

export const updateOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderNumber: true,
  createdAt: true,
  updatedAt: true,
}).partial();

export const selectOrderSchema = createSelectSchema(orders);

// Order item schemas
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
  createdAt: true,
}).extend({
  quantity: z.number().int().positive("Quantity must be at least 1"),
  unitPrice: z.number().int().nonnegative(),
  totalPrice: z.number().int().nonnegative(),
});

export const selectOrderItemSchema = createSelectSchema(orderItems);

// Gallery schemas
export const insertGalleryImageSchema = createInsertSchema(galleryImages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  title: z.string().min(1, "Title is required"),
  imageUrl: z.string().url("Valid image URL is required"),
  category: z.enum(['wedding', 'birthday', 'specialty', 'custom', 'general']).default('general'),
});

export const updateGalleryImageSchema = insertGalleryImageSchema.partial();

export const selectGalleryImageSchema = createSelectSchema(galleryImages);

// Page content schemas
export const insertPageContentSchema = createInsertSchema(pageContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  pageName: z.enum(['about', 'contact', 'terms', 'privacy'], {
    errorMap: () => ({ message: "Page name must be one of: about, contact, terms, privacy" }),
  }),
});

export const updatePageContentSchema = insertPageContentSchema.partial().required({ pageName: true });

export const selectPageContentSchema = createSelectSchema(pageContent);

// ========================================
// TYPESCRIPT TYPES
// ========================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;

export type GalleryImage = typeof galleryImages.$inferSelect;
export type NewGalleryImage = typeof galleryImages.$inferInsert;

export type PageContent = typeof pageContent.$inferSelect;
export type NewPageContent = typeof pageContent.$inferInsert;

// ========================================
// HELPER TYPES
// ========================================

export type OrderWithItems = Order & {
  items: OrderItem[];
};

export type ProductCategory = 'specialty-cake' | 'sliced-cake' | 'dessert' | 'candy';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid';
export type DeliveryMethod = 'pickup' | 'delivery';
export type GalleryCategory = 'wedding' | 'birthday' | 'specialty' | 'custom' | 'general';
