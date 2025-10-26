import jwt from "jsonwebtoken";
import * as dotenv from "dotenv";

dotenv.config();

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRY = "24h"; // Token expires in 24 hours

// Warn if using default secret in production
if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  console.warn(
    "⚠️  WARNING: Using default JWT_SECRET in production! " +
    "Please set JWT_SECRET environment variable for security."
  );
}

// JWT payload interface
export interface JWTPayload {
  userId: number;
  username: string;
  email: string;
  role: string;
  iat?: number; // Issued at
  exp?: number; // Expiration time
}

/**
 * Generate a JWT token for a user
 * @param user - User object containing id, username, email, and role
 * @returns JWT token string
 */
export function generateToken(user: {
  id: number;
  username: string;
  email: string;
  role: string;
}): string {
  const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
    userId: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
    issuer: "aneescakes-api",
    audience: "aneescakes-client",
  });
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token string
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "aneescakes-api",
      audience: "aneescakes-client",
    }) as JWTPayload;

    return decoded;
  } catch (error) {
    // Token is invalid, expired, or malformed
    if (error instanceof jwt.TokenExpiredError) {
      console.log("Token expired:", error.message);
    } else if (error instanceof jwt.JsonWebTokenError) {
      console.log("Invalid token:", error.message);
    }
    return null;
  }
}

/**
 * Extract token from Authorization header or cookie
 * @param authHeader - Authorization header value (Bearer token)
 * @param cookieToken - Token from cookie
 * @returns Token string or null
 */
export function extractToken(
  authHeader?: string,
  cookieToken?: string
): string | null {
  // Check Authorization header first (Bearer token)
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.substring(7); // Remove "Bearer " prefix
  }

  // Fall back to cookie token
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Decode a token without verifying (useful for debugging)
 * @param token - JWT token string
 * @returns Decoded payload or null
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.decode(token) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
}

/**
 * Check if a token is expired without throwing an error
 * @param token - JWT token string
 * @returns True if expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as JWTPayload;
    if (!decoded || !decoded.exp) {
      return true;
    }
    // exp is in seconds, Date.now() is in milliseconds
    return decoded.exp * 1000 < Date.now();
  } catch (error) {
    return true;
  }
}

/**
 * Get token expiration time
 * @param token - JWT token string
 * @returns Expiration date or null
 */
export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as JWTPayload;
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  } catch (error) {
    return null;
  }
}
