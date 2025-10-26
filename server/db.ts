import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../shared/schema";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Validate required environment variables
if (!process.env.DATABASE_URL) {
  throw new Error(
    "❌ DATABASE_URL environment variable is required. " +
    "Please create a .env file based on .env.example"
  );
}

const isDevelopment = process.env.NODE_ENV !== "production";

// Create PostgreSQL connection
// Connection pool configuration
export const queryClient = postgres(process.env.DATABASE_URL, {
  max: isDevelopment ? 5 : 10, // connection pool size
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : false,
  idle_timeout: 20,
  connect_timeout: 10,
  onnotice: isDevelopment ? () => {} : undefined, // Suppress notices in development
});

// Create Drizzle ORM instance
export const db = drizzle(queryClient, {
  schema,
  logger: isDevelopment, // Enable query logging in development
});

// Test database connection
export async function testConnection() {
  try {
    // Simple query to test connection
    await queryClient`SELECT 1`;
    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    return false;
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🔌 Closing database connection...");
  await queryClient.end({ timeout: 5 });
  console.log("✅ Database connection closed");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n🔌 Closing database connection...");
  await queryClient.end({ timeout: 5 });
  console.log("✅ Database connection closed");
  process.exit(0);
});

// Export types
export type Database = typeof db;
