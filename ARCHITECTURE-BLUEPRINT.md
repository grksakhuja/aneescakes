# 🏗️ E-Commerce Platform Architecture Blueprint

**Building a Production-Ready Stock-Based E-commerce Platform**

*A comprehensive guide for building a modern, scalable e-commerce platform from scratch using proven patterns from the Sarm project and lessons learned from CakeCraftPro.*

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Database Architecture](#database-architecture)
5. [Backend Architecture](#backend-architecture)
6. [Frontend Architecture](#frontend-architecture)
7. [Authentication & Security](#authentication--security)
8. [Testing Strategy](#testing-strategy)
9. [Step-by-Step Implementation](#step-by-step-implementation)
10. [Best Practices](#best-practices)
11. [Common Pitfalls](#common-pitfalls)

---

## 🎯 Project Overview

### What We're Building
A stock-based e-commerce platform for a bakery/dessert business with:
- Product catalog management
- Shopping cart functionality
- Order processing
- Admin dashboard
- Gallery/Instagram integration
- Content management for About/Contact pages

### What We're NOT Building
- Complex multi-step product builders (learned from CakeCraftPro)
- Feature-heavy customization flows
- Overly complex UI with excessive animations

### Core Principles
1. **Database-first**: All products in database, not JSON files
2. **Modular backend**: Feature-based route modules (~200 lines each)
3. **Security-first**: JWT auth, rate limiting, Helmet from day 1
4. **Simple UX**: Straightforward product browsing and checkout
5. **Admin-friendly**: Easy product and order management

---

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM (type-safe, performant)
- **Validation**: Zod (runtime + compile-time types)
- **Authentication**: JWT with HttpOnly cookies
- **Security**: Helmet, express-rate-limit, CORS
- **Email**: Nodemailer (configurable SMTP)

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter (lightweight)
- **State Management**:
  - Zustand (cart, local state)
  - React Context (auth, theme)
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **UI Components**: shadcn/ui (Radix UI + Tailwind)
- **Styling**: Tailwind CSS

### DevOps
- **Hosting**: Railway / Vercel / Fly.io
- **Database**: Railway PostgreSQL / Neon
- **Migrations**: Drizzle Kit
- **Environment**: dotenv for local, platform env vars for prod

---

## 📁 Project Structure

```
project-root/
├── client/                     # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/              # Route pages
│   │   │   ├── admin/          # Admin pages
│   │   │   │   ├── dashboard.tsx
│   │   │   │   ├── products.tsx
│   │   │   │   ├── orders.tsx
│   │   │   │   └── gallery.tsx
│   │   │   ├── home.tsx
│   │   │   ├── products.tsx
│   │   │   ├── product-detail.tsx
│   │   │   ├── cart.tsx
│   │   │   ├── checkout.tsx
│   │   │   └── order-confirmation.tsx
│   │   ├── components/         # Reusable components
│   │   │   ├── ui/             # Atomic UI components (shadcn/ui)
│   │   │   ├── layout/         # Layout components
│   │   │   ├── admin/          # Admin-specific components
│   │   │   └── products/       # Product-related components
│   │   ├── lib/                # Utilities
│   │   │   ├── stores/         # Zustand stores
│   │   │   │   ├── cart-store.ts
│   │   │   │   └── auth-store.ts
│   │   │   ├── queryClient.ts  # React Query setup
│   │   │   └── utils.ts
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── use-auth.ts
│   │   │   ├── use-cart.ts
│   │   │   └── use-toast.ts
│   │   ├── contexts/           # React Context providers
│   │   │   ├── AuthContext.tsx
│   │   │   └── ThemeContext.tsx
│   │   ├── types/              # TypeScript types
│   │   ├── App.tsx             # Main routing
│   │   └── main.tsx            # Entry point
│   └── index.html
├── server/                     # Backend (Express + TypeScript)
│   ├── routes/                 # API route modules
│   │   ├── index.ts            # Route registration
│   │   ├── auth.ts             # Authentication routes
│   │   ├── products.ts         # Products API (public)
│   │   ├── orders.ts           # Orders API
│   │   ├── gallery.ts          # Gallery/Instagram
│   │   ├── content.ts          # CMS content
│   │   └── admin/              # Admin-only routes
│   │       ├── products.ts     # Product CRUD
│   │       ├── orders.ts       # Order management
│   │       └── gallery.ts      # Gallery management
│   ├── middleware/             # Express middleware
│   │   ├── auth.ts             # requireAuth, requireAdmin
│   │   ├── security.ts         # Helmet, CORS setup
│   │   ├── rate-limit.ts       # Rate limiting config
│   │   └── error-handler.ts   # Global error handler
│   ├── services/               # Business logic
│   │   ├── jwt.ts              # JWT utilities
│   │   ├── email.ts            # Email service
│   │   ├── cache.ts            # Caching layer
│   │   └── storage.ts          # Database repository
│   ├── utils/                  # Helper functions
│   │   ├── slugify.ts
│   │   └── validation.ts
│   ├── db.ts                   # Database connection
│   ├── index.ts                # Express app entry
│   └── seed.ts                 # Database seeding
├── shared/                     # Shared between client/server
│   └── schema.ts               # Drizzle schema + Zod validation
├── migrations/                 # Database migrations
│   ├── 0000_initial.sql
│   ├── 0001_add_products.sql
│   └── meta/
├── .env.example                # Environment variables template
├── drizzle.config.ts           # Drizzle configuration
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🗄️ Database Architecture

### Core Tables

#### 1. Users Table
```sql
CREATE TABLE "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "username" text NOT NULL UNIQUE,
  "email" text NOT NULL UNIQUE,
  "password" text NOT NULL, -- bcrypt hashed
  "role" text NOT NULL DEFAULT 'admin', -- 'admin', 'staff'
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
```

#### 2. Products Table (CRITICAL)
```sql
CREATE TABLE "products" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "description" text,
  "category" text NOT NULL, -- 'specialty-cake', 'sliced-cake', 'dessert', 'candy'
  "price" integer NOT NULL, -- in cents (e.g., 8500 = RM 85.00)
  "image_url" text,
  "images" json DEFAULT '[]'::json, -- array of image URLs
  "available" boolean NOT NULL DEFAULT true,
  "in_stock" boolean NOT NULL DEFAULT true,
  "stock_quantity" integer, -- null = unlimited
  "display_order" integer NOT NULL DEFAULT 0,
  "metadata" json DEFAULT '{}'::json, -- flexible for product-specific data
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX "products_category_idx" ON "products"("category");
CREATE INDEX "products_available_idx" ON "products"("available");
CREATE INDEX "products_slug_idx" ON "products"("slug");
```

#### 3. Orders Table
```sql
CREATE TABLE "orders" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_number" text NOT NULL UNIQUE, -- e.g., "ORD-20250126-0001"
  "customer_name" text NOT NULL,
  "customer_email" text NOT NULL,
  "customer_phone" text,
  "delivery_method" text NOT NULL DEFAULT 'pickup', -- 'pickup', 'delivery'
  "delivery_address" text,
  "special_instructions" text,
  "subtotal" integer NOT NULL, -- in cents
  "delivery_fee" integer NOT NULL DEFAULT 0,
  "total" integer NOT NULL, -- in cents
  "status" text NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'
  "payment_status" text NOT NULL DEFAULT 'pending', -- 'pending', 'paid'
  "notes" text, -- admin notes
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX "orders_status_idx" ON "orders"("status");
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");
CREATE INDEX "orders_order_number_idx" ON "orders"("order_number");
```

#### 4. Order Items Table
```sql
CREATE TABLE "order_items" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_id" integer NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "product_id" integer REFERENCES "products"("id") ON DELETE SET NULL,
  "product_name" text NOT NULL, -- snapshot of name at order time
  "product_slug" text,
  "quantity" integer NOT NULL DEFAULT 1,
  "unit_price" integer NOT NULL, -- in cents
  "total_price" integer NOT NULL, -- quantity * unit_price
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");
```

#### 5. Gallery Images Table
```sql
CREATE TABLE "gallery_images" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "image_url" text NOT NULL,
  "thumbnail_url" text,
  "category" text NOT NULL DEFAULT 'general', -- 'wedding', 'birthday', 'specialty', 'custom'
  "tags" json DEFAULT '[]'::json,
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "instagram_url" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
```

#### 6. Page Content Table (CMS)
```sql
CREATE TABLE "page_content" (
  "id" serial PRIMARY KEY NOT NULL,
  "page_name" text NOT NULL UNIQUE, -- 'about', 'contact', 'terms'
  "content" json NOT NULL, -- flexible JSON structure
  "updated_by" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
```

### Drizzle Schema (`shared/schema.ts`)

```typescript
import { pgTable, text, serial, integer, boolean, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Products
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  category: text("category").notNull(),
  price: integer("price").notNull(), // cents
  imageUrl: text("image_url"),
  images: json("images").$type<string[]>().default([]),
  available: boolean("available").notNull().default(true),
  inStock: boolean("in_stock").notNull().default(true),
  stockQuantity: integer("stock_quantity"), // null = unlimited
  displayOrder: integer("display_order").notNull().default(0),
  metadata: json("metadata").$type<Record<string, any>>().notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Orders
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  deliveryMethod: text("delivery_method").notNull().default("pickup"),
  deliveryAddress: text("delivery_address"),
  specialInstructions: text("special_instructions"),
  subtotal: integer("subtotal").notNull(),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  total: integer("total").notNull(),
  status: text("status").notNull().default("pending"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Order Items
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer("product_id").references(() => products.id, { onDelete: 'set null' }),
  productName: text("product_name").notNull(),
  productSlug: text("product_slug"),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: integer("unit_price").notNull(),
  totalPrice: integer("total_price").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Gallery
export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  category: text("category").notNull().default("general"),
  tags: json("tags").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  instagramUrl: text("instagram_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Page Content
export const pageContent = pgTable("page_content", {
  id: serial("id").primaryKey(),
  pageName: text("page_name").notNull().unique(),
  content: json("content").notNull(),
  updatedBy: text("updated_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Zod Validation Schemas
export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).refine(data => {
  const validCategories = ['specialty-cake', 'sliced-cake', 'dessert', 'candy'];
  return validCategories.includes(data.category);
}, {
  message: "Invalid category",
  path: ["category"],
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderNumber: true,
  createdAt: true,
  updatedAt: true,
});

// Export types
export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type PageContent = typeof pageContent.$inferSelect;
```

---

## 🔧 Backend Architecture

### 1. Database Connection (`server/db.ts`)

```typescript
import { drizzle } from "drizzle-orm/node-postgres";
import postgres from "postgres";
import * as schema from "../shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Create connection pool
export const queryClient = postgres(process.env.DATABASE_URL, {
  max: 10, // connection pool size
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

// Create Drizzle instance
export const db = drizzle(queryClient, { schema });

// Graceful shutdown
process.on("SIGINT", async () => {
  await queryClient.end();
  process.exit(0);
});
```

### 2. JWT Service (`server/services/jwt.ts`)

```typescript
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-in-production";
const JWT_EXPIRY = "24h";

export interface JWTPayload {
  userId: number;
  username: string;
  role: string;
}

export function generateToken(user: { id: number; username: string; role: string }): string {
  return jwt.sign(
    {
      userId: user.id,
      username: user.username,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

export function extractToken(authHeader?: string, cookieToken?: string): string | null {
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  return cookieToken || null;
}
```

### 3. Auth Middleware (`server/middleware/auth.ts`)

```typescript
import { Request, Response, NextFunction } from "express";
import { verifyToken, extractToken } from "../services/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req.headers.authorization, req.cookies?.token);

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  (req as any).user = payload;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    const user = (req as any).user;

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    next();
  });
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req.headers.authorization, req.cookies?.token);

  if (token) {
    const payload = verifyToken(token);
    if (payload) {
      (req as any).user = payload;
    }
  }

  next();
}
```

### 4. Security Middleware (`server/middleware/security.ts`)

```typescript
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import { Express } from "express";

export function setupSecurityMiddleware(app: Express) {
  // CORS
  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }));

  // Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", process.env.API_URL || "http://localhost:3000"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  // General rate limiting
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // 500 requests per window
    message: "Too many requests from this IP, please try again later",
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Auth rate limiting (stricter)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10, // 10 login attempts
    message: "Too many login attempts, please try again later",
  });

  app.use("/api/", generalLimiter);
  app.use("/api/auth/", authLimiter);
}
```

### 5. Products Route (`server/routes/products.ts`)

```typescript
import { Router } from "express";
import { db } from "../db";
import { products } from "../../shared/schema";
import { eq, and, asc } from "drizzle-orm";
import type { Request, Response } from "express";

const router = Router();

// GET /api/products - List products
router.get("/", async (req: Request, res: Response) => {
  try {
    const { category, available = 'true' } = req.query;

    let query = db.select().from(products);

    const filters = [];
    if (available === 'true') {
      filters.push(eq(products.available, true));
      filters.push(eq(products.inStock, true));
    }
    if (category && typeof category === 'string') {
      filters.push(eq(products.category, category));
    }

    if (filters.length > 0) {
      query = query.where(and(...filters));
    }

    const result = await query.orderBy(asc(products.displayOrder), asc(products.name));

    res.json(result);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      error: "Failed to fetch products",
      message: error.message
    });
  }
});

// GET /api/products/:slug - Get product by slug
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, req.params.slug))
      .limit(1);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({
      error: "Failed to fetch product",
      message: error.message
    });
  }
});

export default router;
```

### 6. Route Registration (`server/routes/index.ts`)

```typescript
import { Express } from "express";
import authRoutes from "./auth";
import productsRoutes from "./products";
import ordersRoutes from "./orders";
import galleryRoutes from "./gallery";
import contentRoutes from "./content";
import adminProductsRoutes from "./admin/products";
import adminOrdersRoutes from "./admin/orders";
import { requireAdmin } from "../middleware/auth";

export function registerRoutes(app: Express) {
  // Public routes
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productsRoutes);
  app.use("/api/gallery", galleryRoutes);
  app.use("/api/content", contentRoutes);

  // Semi-protected routes (some endpoints public)
  app.use("/api/orders", ordersRoutes);

  // Admin-only routes
  app.use("/api/admin/products", requireAdmin, adminProductsRoutes);
  app.use("/api/admin/orders", requireAdmin, adminOrdersRoutes);

  console.log("✅ Routes registered");
}
```

### 7. Main Server (`server/index.ts`)

```typescript
import express from "express";
import cookieParser from "cookie-parser";
import { setupSecurityMiddleware } from "./middleware/security";
import { registerRoutes } from "./routes";

const app = express();
const PORT = process.env.PORT || 3000;

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Security middleware
setupSecurityMiddleware(app);

// API routes
registerRoutes(app);

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Error:", err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

---

## 🎨 Frontend Architecture

### 1. Cart Store (`client/src/lib/stores/cart-store.ts`)

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  productId: number;
  name: string;
  slug: string;
  price: number; // cents
  quantity: number;
  imageUrl?: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const id = `${item.productId}-${Date.now()}`;
        set((state) => ({
          items: [...state.items, { ...item, id }],
        }));
      },

      removeItem: (itemId) => {
        set((state) => ({
          items: state.items.filter(item => item.id !== itemId),
        }));
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set((state) => ({
          items: state.items.map(item =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
```

### 2. Products Page (`client/src/pages/products.tsx`)

```typescript
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useCartStore } from "@/lib/stores/cart-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Products() {
  const { addItem } = useCartStore();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch products
  const { data: products, isLoading } = useQuery({
    queryKey: ["/api/products", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory
        ? `/api/products?category=${selectedCategory}`
        : "/api/products";
      const response = await apiRequest(url, "GET");
      return response.json();
    },
  });

  const handleAddToCart = (product: any) => {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
    });

    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const categories = [
    { id: null, name: "All" },
    { id: "specialty-cake", name: "Specialty Cakes" },
    { id: "sliced-cake", name: "Cake Slices" },
    { id: "dessert", name: "Desserts" },
    { id: "candy", name: "Candy" },
  ];

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Our Products
        </h1>
        <p className="text-lg text-gray-600">
          Fresh baked goods and sweet treats
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-8 flex-wrap justify-center">
        {categories.map((cat) => (
          <Button
            key={cat.id || 'all'}
            variant={selectedCategory === cat.id ? "default" : "outline"}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product: any) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-gray-200 relative">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <Badge className="absolute top-2 right-2">
                  {product.category}
                </Badge>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
                <p className="text-gray-600 mb-4 text-sm">{product.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-primary">
                    RM {(product.price / 100).toFixed(2)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add to Cart
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 3. Checkout Page (`client/src/pages/checkout.tsx`)

```typescript
import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart-store";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function Checkout() {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    deliveryMethod: "pickup",
    deliveryAddress: "",
    specialInstructions: "",
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("/api/orders", "POST", orderData);
      return response.json();
    },
    onSuccess: (data) => {
      clearCart();
      toast({
        title: "Order Placed!",
        description: `Your order #${data.orderNumber} has been received.`,
      });
      setLocation(`/order-confirmation?orderNumber=${data.orderNumber}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const orderData = {
      ...formData,
      items: items.map(item => ({
        productId: item.productId,
        productName: item.name,
        productSlug: item.slug,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
      })),
      subtotal: getTotalPrice(),
      deliveryFee: formData.deliveryMethod === 'delivery' ? 1000 : 0, // RM 10
      total: getTotalPrice() + (formData.deliveryMethod === 'delivery' ? 1000 : 0),
    };

    createOrderMutation.mutate(orderData);
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
        <Button onClick={() => setLocation('/products')}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="customerName">Full Name</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="customerPhone">Phone</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Delivery Method</Label>
                  <RadioGroup
                    value={formData.deliveryMethod}
                    onValueChange={(value) => setFormData({ ...formData, deliveryMethod: value })}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pickup" id="pickup" />
                      <Label htmlFor="pickup">Pickup (Free)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="delivery" id="delivery" />
                      <Label htmlFor="delivery">Delivery (RM 10.00)</Label>
                    </div>
                  </RadioGroup>
                </div>

                {formData.deliveryMethod === 'delivery' && (
                  <div>
                    <Label htmlFor="deliveryAddress">Delivery Address</Label>
                    <Textarea
                      id="deliveryAddress"
                      value={formData.deliveryAddress}
                      onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                      required
                      rows={3}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="specialInstructions">Special Instructions (Optional)</Label>
                  <Textarea
                    id="specialInstructions"
                    value={formData.specialInstructions}
                    onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? "Placing Order..." : "Place Order"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>RM {((item.price * item.quantity) / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>RM {(getTotalPrice() / 100).toFixed(2)}</span>
                </div>
                {formData.deliveryMethod === 'delivery' && (
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>RM 10.00</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>
                    RM {((getTotalPrice() + (formData.deliveryMethod === 'delivery' ? 1000 : 0)) / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Strategy

### Philosophy: Simple, Focused, Effective

**Goal**: Prevent regressions without over-engineering. Focus on critical paths that impact users.

### Testing Pyramid

```
        /\
       /  \      E2E Tests (Few)
      /    \     - Critical user flows only
     /------\
    /        \   Integration Tests (Some)
   /          \  - API endpoints
  /------------\ - Database operations
 /              \
/________________\ Unit Tests (Many, but selective)
                   - Business logic
                   - Utilities
```

### Tech Stack

```bash
# Testing dependencies
npm install -D vitest @vitest/ui
npm install -D @testing-library/react @testing-library/user-event
npm install -D @playwright/test
npm install -D supertest @types/supertest
```

### 1. API Integration Tests (CRITICAL)

**Location**: `server/__tests__/`

**What to test**:
- All CRUD operations work
- Authentication/authorization
- Validation errors return proper codes
- Database transactions work correctly

**Example**: `server/__tests__/products.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../index';
import { db } from '../db';
import { products } from '../../shared/schema';

describe('Products API', () => {
  let authToken: string;
  let testProductId: number;

  beforeAll(async () => {
    // Login as admin to get token
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    authToken = res.body.token;
  });

  afterAll(async () => {
    // Cleanup test data
    if (testProductId) {
      await db.delete(products).where(eq(products.id, testProductId));
    }
  });

  describe('GET /api/products', () => {
    it('should return list of products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should filter by category', async () => {
      const res = await request(app)
        .get('/api/products?category=specialty-cake')
        .expect(200);

      expect(res.body.every(p => p.category === 'specialty-cake')).toBe(true);
    });

    it('should only return available products by default', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body.every(p => p.available === true)).toBe(true);
    });
  });

  describe('POST /api/admin/products', () => {
    it('should create product with valid data', async () => {
      const newProduct = {
        name: 'Test Cake',
        slug: 'test-cake',
        description: 'A test cake',
        category: 'specialty-cake',
        price: 5000, // RM 50.00
        available: true,
        inStock: true,
        displayOrder: 0,
      };

      const res = await request(app)
        .post('/api/admin/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newProduct)
        .expect(201);

      expect(res.body.name).toBe('Test Cake');
      expect(res.body.price).toBe(5000);
      testProductId = res.body.id;
    });

    it('should reject invalid category', async () => {
      const invalidProduct = {
        name: 'Invalid',
        slug: 'invalid',
        category: 'invalid-category', // Invalid!
        price: 1000,
      };

      await request(app)
        .post('/api/admin/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidProduct)
        .expect(400);
    });

    it('should require authentication', async () => {
      await request(app)
        .post('/api/admin/products')
        .send({ name: 'Test' })
        .expect(401);
    });
  });

  describe('PUT /api/admin/products/:id', () => {
    it('should update product', async () => {
      const res = await request(app)
        .put(`/api/admin/products/${testProductId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ price: 6000 })
        .expect(200);

      expect(res.body.price).toBe(6000);
    });
  });

  describe('DELETE /api/admin/products/:id', () => {
    it('should delete product', async () => {
      await request(app)
        .delete(`/api/admin/products/${testProductId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify deletion
      await request(app)
        .get(`/api/products/${testProductId}`)
        .expect(404);
    });
  });
});
```

### 2. Authentication Tests (CRITICAL)

**Example**: `server/__tests__/auth.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../index';

describe('Authentication', () => {
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'admin123'
        })
        .expect(200);

      expect(res.body.token).toBeDefined();
      expect(res.body.user.username).toBe('admin');
    });

    it('should reject invalid credentials', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'wrong-password'
        })
        .expect(401);
    });

    it('should enforce rate limiting', async () => {
      // Make 11 failed login attempts
      for (let i = 0; i < 11; i++) {
        await request(app)
          .post('/api/auth/login')
          .send({ username: 'admin', password: 'wrong' });
      }

      // 12th attempt should be rate limited
      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'wrong' });

      expect(res.status).toBe(429); // Too Many Requests
    });
  });

  describe('Protected Routes', () => {
    it('should reject requests without token', async () => {
      await request(app)
        .get('/api/admin/orders')
        .expect(401);
    });

    it('should accept requests with valid token', async () => {
      // Login first
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'admin123' });

      const token = loginRes.body.token;

      // Access protected route
      await request(app)
        .get('/api/admin/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });
  });
});
```

### 3. Order Flow Tests (CRITICAL)

**Example**: `server/__tests__/orders.test.ts`

```typescript
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index';

describe('Order Flow', () => {
  let productId: number;

  beforeAll(async () => {
    // Get a product to order
    const res = await request(app).get('/api/products');
    productId = res.body[0].id;
  });

  it('should create order with valid data', async () => {
    const orderData = {
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      customerPhone: '0123456789',
      deliveryMethod: 'pickup',
      items: [
        {
          productId: productId,
          productName: 'Test Product',
          productSlug: 'test-product',
          quantity: 2,
          unitPrice: 5000,
          totalPrice: 10000,
        }
      ],
      subtotal: 10000,
      deliveryFee: 0,
      total: 10000,
    };

    const res = await request(app)
      .post('/api/orders')
      .send(orderData)
      .expect(201);

    expect(res.body.orderNumber).toBeDefined();
    expect(res.body.total).toBe(10000);
    expect(res.body.status).toBe('pending');
  });

  it('should validate required fields', async () => {
    const invalidOrder = {
      customerName: '', // Empty!
      items: []  // Empty!
    };

    const res = await request(app)
      .post('/api/orders')
      .send(invalidOrder)
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('should calculate delivery fee correctly', async () => {
    const orderData = {
      customerName: 'Jane Doe',
      customerEmail: 'jane@example.com',
      deliveryMethod: 'delivery',
      deliveryAddress: '123 Main St',
      items: [
        {
          productId: productId,
          productName: 'Test Product',
          quantity: 1,
          unitPrice: 5000,
          totalPrice: 5000,
        }
      ],
      subtotal: 5000,
      deliveryFee: 1000, // RM 10
      total: 6000,
    };

    const res = await request(app)
      .post('/api/orders')
      .send(orderData)
      .expect(201);

    expect(res.body.deliveryFee).toBe(1000);
    expect(res.body.total).toBe(6000);
  });
});
```

### 4. E2E Tests (Critical User Flows Only)

**Location**: `tests/e2e/`

**What to test**:
- Browse products → Add to cart → Checkout → Order confirmation
- Admin login → Manage products → Manage orders

**Example**: `tests/e2e/checkout-flow.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Complete Checkout Flow', () => {
  test('user can browse, add to cart, and checkout', async ({ page }) => {
    // 1. Visit products page
    await page.goto('/products');
    await expect(page.locator('h1')).toContainText('Our Products');

    // 2. Add product to cart
    const firstProduct = page.locator('[data-testid="product-card"]').first();
    await firstProduct.locator('button:has-text("Add to Cart")').click();

    // Verify toast notification
    await expect(page.locator('[data-testid="toast"]')).toContainText('Added to Cart');

    // 3. Go to cart
    await page.locator('[data-testid="cart-icon"]').click();
    await expect(page).toHaveURL(/\/cart/);
    await expect(page.locator('[data-testid="cart-item"]')).toHaveCount(1);

    // 4. Proceed to checkout
    await page.locator('button:has-text("Proceed to Checkout")').click();
    await expect(page).toHaveURL(/\/checkout/);

    // 5. Fill checkout form
    await page.fill('[name="customerName"]', 'Test User');
    await page.fill('[name="customerEmail"]', 'test@example.com');
    await page.fill('[name="customerPhone"]', '0123456789');
    await page.check('[value="pickup"]');

    // 6. Place order
    await page.locator('button:has-text("Place Order")').click();

    // 7. Verify order confirmation
    await expect(page).toHaveURL(/\/order-confirmation/);
    await expect(page.locator('h1')).toContainText('Order Confirmed');
    await expect(page.locator('[data-testid="order-number"]')).toBeVisible();
  });

  test('validation prevents empty checkout', async ({ page }) => {
    // Add product first
    await page.goto('/products');
    await page.locator('[data-testid="product-card"]').first().locator('button').click();

    // Go to checkout
    await page.goto('/checkout');

    // Try to submit empty form
    await page.locator('button:has-text("Place Order")').click();

    // Should show validation errors
    await expect(page.locator('text=Name is required')).toBeVisible();
    await expect(page.locator('text=Valid email is required')).toBeVisible();

    // Should NOT navigate away
    await expect(page).toHaveURL(/\/checkout/);
  });
});
```

### 5. Component Tests (Selective)

**Only test complex/critical components**

**Example**: `client/src/components/__tests__/CartItem.test.tsx`

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CartItem } from '../CartItem';

describe('CartItem', () => {
  const mockItem = {
    id: '1',
    productId: 1,
    name: 'Test Cake',
    slug: 'test-cake',
    price: 5000, // RM 50.00
    quantity: 2,
    imageUrl: 'https://example.com/image.jpg',
  };

  const mockOnRemove = vi.fn();
  const mockOnUpdateQuantity = vi.fn();

  it('renders item details correctly', () => {
    render(
      <CartItem
        item={mockItem}
        onRemove={mockOnRemove}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    expect(screen.getByText('Test Cake')).toBeInTheDocument();
    expect(screen.getByText('RM 50.00')).toBeInTheDocument();
    expect(screen.getByText('RM 100.00')).toBeInTheDocument(); // 2 × 50
  });

  it('calls onUpdateQuantity when quantity changes', () => {
    render(
      <CartItem
        item={mockItem}
        onRemove={mockOnRemove}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    const increaseButton = screen.getByRole('button', { name: /increase/i });
    fireEvent.click(increaseButton);

    expect(mockOnUpdateQuantity).toHaveBeenCalledWith('1', 3);
  });

  it('calls onRemove when remove button clicked', () => {
    render(
      <CartItem
        item={mockItem}
        onRemove={mockOnRemove}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    const removeButton = screen.getByRole('button', { name: /remove/i });
    fireEvent.click(removeButton);

    expect(mockOnRemove).toHaveBeenCalledWith('1');
  });
});
```

### 6. Utility Function Tests

**Example**: `shared/__tests__/validation.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { insertProductSchema } from '../schema';

describe('Product Validation', () => {
  it('accepts valid product data', () => {
    const validProduct = {
      name: 'Chocolate Cake',
      slug: 'chocolate-cake',
      description: 'Delicious chocolate cake',
      category: 'specialty-cake',
      price: 8500,
      available: true,
      inStock: true,
      displayOrder: 1,
      metadata: {},
    };

    const result = insertProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it('rejects invalid category', () => {
    const invalidProduct = {
      name: 'Test',
      slug: 'test',
      category: 'invalid-category',
      price: 100,
    };

    const result = insertProductSchema.safeParse(invalidProduct);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain('Invalid category');
  });

  it('requires positive price', () => {
    const invalidProduct = {
      name: 'Test',
      slug: 'test',
      category: 'specialty-cake',
      price: -100, // Negative!
    };

    const result = insertProductSchema.safeParse(invalidProduct);
    expect(result.success).toBe(false);
  });
});
```

### Test Organization

```
project-root/
├── server/
│   ├── __tests__/
│   │   ├── setup.ts           # Test setup & teardown
│   │   ├── auth.test.ts       # Authentication tests
│   │   ├── products.test.ts   # Products CRUD
│   │   ├── orders.test.ts     # Order flow
│   │   └── helpers.ts         # Test utilities
├── client/
│   └── src/
│       └── components/
│           └── __tests__/
│               ├── CartItem.test.tsx
│               └── ProductCard.test.tsx
├── shared/
│   └── __tests__/
│       └── validation.test.ts
└── tests/
    └── e2e/
        ├── checkout-flow.spec.ts
        └── admin-flow.spec.ts
```

### Test Configuration

**vitest.config.ts**:
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./server/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.spec.ts',
      ],
    },
  },
});
```

**playwright.config.ts**:
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

### Test Scripts in package.json

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

### CI/CD Integration

**GitHub Actions** (`.github/workflows/test.yml`):
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run migrations
        run: npm run db:migrate
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test

      - name: Run unit & integration tests
        run: npm run test:coverage
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test

      - name: Install Playwright
        run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npm run test:e2e

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

### What NOT to Test

❌ **Don't test**:
- Third-party library internals
- Simple getters/setters
- Obvious code (e.g., `return x + y`)
- UI styling/layout (unless critical)
- Every single component

✅ **DO test**:
- All API endpoints
- Authentication & authorization
- Business logic (pricing, order calculations)
- Critical user flows (checkout, admin operations)
- Validation rules
- Error handling

### Testing Checklist

Before pushing code:
- [ ] All API endpoint tests pass
- [ ] Authentication tests pass
- [ ] Order flow tests pass
- [ ] E2E checkout flow works
- [ ] No TypeScript errors
- [ ] Coverage > 70% for critical paths

### Regression Prevention Strategy

1. **Add test for every bug fix** - When you fix a bug, write a test that would have caught it
2. **Test before refactoring** - Ensure tests pass before and after refactoring
3. **Run tests in CI** - Automated testing on every commit
4. **Review test coverage** - Focus on critical business logic
5. **Keep tests fast** - Slow tests won't get run

---

## 📝 Step-by-Step Implementation

### Step 1: Initialize Project

```bash
# Create project
mkdir my-ecommerce-platform
cd my-ecommerce-platform

# Initialize package.json
npm init -y

# Install dependencies
npm install express typescript @types/express @types/node
npm install drizzle-orm postgres drizzle-zod zod
npm install jsonwebtoken bcrypt @types/jsonwebtoken @types/bcrypt
npm install helmet express-rate-limit cors cookie-parser
npm install nodemailer @types/nodemailer
npm install dotenv

# Install dev dependencies
npm install -D tsx drizzle-kit @types/cors @types/cookie-parser

# Frontend dependencies
npm install react react-dom @tanstack/react-query wouter
npm install zustand react-hook-form @hookform/resolvers
npm install @radix-ui/react-dialog @radix-ui/react-select
npm install tailwindcss postcss autoprefixer
npm install -D vite @vitejs/plugin-react
```

### Step 2: Setup TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "allowJs": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./dist",
    "rootDir": "."
  },
  "include": ["server/**/*", "shared/**/*", "client/src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Step 3: Setup Drizzle

```typescript
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

### Step 4: Create Schema & Generate Migration

**Option A: Single Consolidated Migration (RECOMMENDED)**

Create a single migration file with the complete schema. This is cleaner for greenfield projects.

**File**: `migrations/0000_initial_schema.sql`

```sql
-- Complete E-Commerce Platform Schema
-- Version: 1.0.0
-- Date: 2025-01-26

-- Users table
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

-- Products table (core inventory)
CREATE TABLE "products" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "description" text,
  "category" text NOT NULL,
  "price" integer NOT NULL, -- in cents
  "image_url" text,
  "images" json DEFAULT '[]'::json,
  "available" boolean NOT NULL DEFAULT true,
  "in_stock" boolean NOT NULL DEFAULT true,
  "stock_quantity" integer, -- null = unlimited
  "display_order" integer NOT NULL DEFAULT 0,
  "metadata" json DEFAULT '{}'::json,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Orders table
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
  "notes" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Order items table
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

-- Gallery images table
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
  "instagram_url" text UNIQUE,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Page content table (CMS)
CREATE TABLE "page_content" (
  "id" serial PRIMARY KEY NOT NULL,
  "page_name" text NOT NULL UNIQUE,
  "content" json NOT NULL,
  "updated_by" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX "products_category_idx" ON "products"("category");
CREATE INDEX "products_available_idx" ON "products"("available");
CREATE INDEX "products_slug_idx" ON "products"("slug");
CREATE INDEX "orders_status_idx" ON "orders"("status");
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");
CREATE INDEX "orders_order_number_idx" ON "orders"("order_number");
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");
CREATE INDEX "gallery_images_category_idx" ON "gallery_images"("category");
CREATE INDEX "gallery_images_is_active_idx" ON "gallery_images"("is_active");
```

**Option B: Use Drizzle Kit to Generate**

```bash
# Generate migration from schema
npx drizzle-kit generate

# Push to database
npx drizzle-kit push
```

**Recommendation**: Use Option A (single consolidated migration) for new projects. It's cleaner, easier to understand, and represents the complete schema in one place. You can always add incremental migrations later as the schema evolves.

### Step 5: Seed Database

```bash
# Create seed script (see detailed seed example above)
npx tsx server/seed.ts
```

### Step 6: Start Development

```bash
# Terminal 1: Backend
npm run dev:server

# Terminal 2: Frontend
npm run dev:client
```

---

## ⚠️ Common Pitfalls to Avoid

### 1. **Don't Store Products in JSON Files**
❌ Bad: `pricing-structure.json` with hardcoded items
✅ Good: Database table with admin CRUD interface

### 2. **Don't Use In-Memory Sessions**
❌ Bad: `const sessions = new Map()`
✅ Good: JWT tokens with HttpOnly cookies

### 3. **Don't Create Monolithic Route Files**
❌ Bad: 1000-line `routes.ts`
✅ Good: Feature modules (~200 lines each)

### 4. **Don't Skip Security from Day 1**
❌ Bad: No rate limiting, no Helmet
✅ Good: Security middleware from initial commit

### 5. **Don't Build Complex Builders Unless Necessary**
❌ Bad: 7-step multi-page builder
✅ Good: Simple product selection + checkout

### 6. **Don't Mix Business Logic in Components**
❌ Bad: Pricing calculations in React components
✅ Good: Backend API for all calculations

### 7. **Don't Ignore TypeScript Errors**
❌ Bad: `// @ts-ignore` everywhere
✅ Good: Proper types with Zod validation

### 8. **Don't Forget Database Indexes**
❌ Bad: Slow queries on large tables
✅ Good: Indexes on category, slug, status

---

## 🎯 Best Practices

### 1. **API Response Format**
Always use consistent response structure:

```typescript
// Success
{ data: { ... }, message?: string }

// Error
{ error: string, message: string, details?: any }
```

### 2. **Price Storage**
Store all prices in cents (integers):

```typescript
// ❌ Bad
price: 85.50

// ✅ Good
price: 8550 // RM 85.50

// Display
`RM ${(price / 100).toFixed(2)}`
```

### 3. **Environment Variables**
```bash
# .env.example
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
JWT_SECRET=your-secret-key-change-in-production
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 4. **Error Handling Pattern**
```typescript
try {
  // Operation
  const result = await db.select()...;
  res.json(result);
} catch (error) {
  console.error("Descriptive error:", error);
  res.status(500).json({
    error: "User-friendly error message",
    message: error.message
  });
}
```

### 5. **Validation Pattern**
```typescript
const validation = schema.safeParse(req.body);

if (!validation.success) {
  return res.status(400).json({
    error: "Validation Error",
    details: validation.error.errors
  });
}

// Use validated data
const data = validation.data;
```

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Set all environment variables in platform
- [ ] Run database migrations
- [ ] Seed initial data (admin user, products)
- [ ] Test all API endpoints
- [ ] Test admin authentication
- [ ] Test checkout flow end-to-end

### Production Settings
- [ ] Change JWT_SECRET to strong random value
- [ ] Enable HTTPS/SSL
- [ ] Set secure cookie flags
- [ ] Configure CORS for production domain
- [ ] Set up monitoring (Sentry, LogRocket)
- [ ] Configure backup strategy

---

## 📚 Additional Resources

### Documentation Links
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand](https://github.com/pmndrs/zustand)
- [shadcn/ui](https://ui.shadcn.com/)
- [Express.js](https://expressjs.com/)

### Example Repositories
Reference the Sarm project for additional patterns and examples.

---

## 🎉 Conclusion

This blueprint provides a complete, production-ready architecture for building a stock-based e-commerce platform. By following these patterns and avoiding the pitfalls identified in CakeCraftPro, you'll have a maintainable, scalable, and secure application from day one.

**Key Takeaways:**
1. Database-first for all products
2. Modular backend architecture
3. Security from the start
4. Simple, focused UX
5. Type-safety everywhere
6. Proper error handling
7. Clear separation of concerns

Good luck building! 🚀
