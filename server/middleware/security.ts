import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import { Express } from "express";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Setup all security middleware for the Express app
 * - CORS configuration
 * - Helmet security headers
 * - Rate limiting
 */
export function setupSecurityMiddleware(app: Express): void {
  // ========================================
  // CORS Configuration
  // ========================================
  const allowedOrigins = [
    process.env.CLIENT_URL || "http://localhost:5173",
    "http://localhost:5173", // Development frontend
    "http://localhost:3000", // Development API (for testing)
  ];

  // Add production URLs if defined
  if (process.env.PRODUCTION_CLIENT_URL) {
    allowedOrigins.push(process.env.PRODUCTION_CLIENT_URL);
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) {
          callback(null, true);
          return;
        }

        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          console.warn(`⚠️  CORS blocked request from origin: ${origin}`);
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true, // Allow cookies to be sent
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
      ],
      maxAge: 86400, // 24 hours
    })
  );

  // ========================================
  // Helmet Security Headers
  // ========================================
  app.use(
    helmet({
      // Content Security Policy
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https:"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          imgSrc: ["'self'", "data:", "https:", "http:"],
          connectSrc: [
            "'self'",
            process.env.API_URL || "http://localhost:3000",
            "https:",
          ],
          fontSrc: ["'self'", "https:", "data:"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'", "https:"],
          frameSrc: ["'none'"],
        },
      },
      // Disable for development to avoid issues with file:// protocol
      crossOriginEmbedderPolicy: process.env.NODE_ENV === "production",
      // Other security headers
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      dnsPrefetchControl: { allow: false },
      frameguard: { action: "deny" },
      hidePoweredBy: true,
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
      },
      ieNoOpen: true,
      noSniff: true,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      xssFilter: true,
    })
  );

  // ========================================
  // Rate Limiting
  // ========================================

  // General API rate limiter
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // 500 requests per 15 minutes per IP
    message: {
      error: "Too many requests",
      message: "Too many requests from this IP, please try again later.",
      retryAfter: "15 minutes",
    },
    standardHeaders: true, // Return rate limit info in headers
    legacyHeaders: false, // Disable X-RateLimit headers
    // Store in memory (for production, consider Redis)
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  });

  // Stricter rate limiter for authentication endpoints
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 login attempts per 15 minutes
    message: {
      error: "Too many login attempts",
      message:
        "Too many login attempts from this IP, please try again later.",
      retryAfter: "15 minutes",
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Don't count successful logins
  });

  // Moderate rate limiter for order creation
  const orderLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // 20 orders per hour
    message: {
      error: "Too many orders",
      message:
        "Too many orders from this IP, please try again later.",
      retryAfter: "1 hour",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply rate limiters
  app.use("/api/", generalLimiter);
  app.use("/api/auth/login", authLimiter);
  app.use("/api/orders", orderLimiter);

  console.log("✅ Security middleware configured");
}

/**
 * Custom rate limiter for specific routes
 * Usage: app.use('/api/endpoint', createRateLimiter({ max: 100, windowMs: 60000 }))
 */
export function createRateLimiter(options: {
  max: number;
  windowMs: number;
  message?: string;
}) {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: {
      error: "Rate limit exceeded",
      message: options.message || "Too many requests, please try again later.",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
}
