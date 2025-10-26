import { Request, Response, NextFunction } from "express";
import { verifyToken, extractToken, JWTPayload } from "../services/jwt";

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware to require authentication
 * Verifies JWT token and attaches user to request
 * Returns 401 if no valid token is provided
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    // Extract token from Authorization header or cookie
    const token = extractToken(
      req.headers.authorization,
      req.cookies?.token
    );

    // No token provided
    if (!token) {
      res.status(401).json({
        error: "Authentication required",
        message: "No authentication token provided. Please log in.",
      });
      return;
    }

    // Verify token
    const payload = verifyToken(token);

    // Invalid or expired token
    if (!payload) {
      res.status(401).json({
        error: "Invalid token",
        message: "Your session has expired or is invalid. Please log in again.",
      });
      return;
    }

    // Attach user to request
    req.user = payload;

    // Continue to next middleware
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({
      error: "Authentication error",
      message: "An error occurred during authentication.",
    });
  }
}

/**
 * Middleware to require admin role
 * Must be used after requireAuth
 * Returns 403 if user is not an admin
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // First check if user is authenticated
  requireAuth(req, res, () => {
    // Check if user has admin role
    if (!req.user || req.user.role !== "admin") {
      res.status(403).json({
        error: "Admin access required",
        message: "You do not have permission to access this resource.",
      });
      return;
    }

    // User is admin, continue
    next();
  });
}

/**
 * Optional authentication middleware
 * Attaches user to request if valid token is provided
 * Does NOT return error if no token or invalid token
 * Useful for endpoints that work for both auth'd and non-auth'd users
 */
export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    // Extract token
    const token = extractToken(
      req.headers.authorization,
      req.cookies?.token
    );

    // If token exists, try to verify it
    if (token) {
      const payload = verifyToken(token);

      // Attach user if token is valid
      if (payload) {
        req.user = payload;
      }
    }

    // Continue regardless of token validity
    next();
  } catch (error) {
    // Log error but don't fail the request
    console.error("Optional auth error:", error);
    next();
  }
}

/**
 * Middleware to check if user is the owner of a resource or is an admin
 * Useful for routes where users can only access their own data
 */
export function requireOwnerOrAdmin(userIdField: string = "userId") {
  return (req: Request, res: Response, next: NextFunction): void => {
    requireAuth(req, res, () => {
      const resourceUserId = req.params[userIdField] || req.body[userIdField];
      const currentUserId = req.user?.userId;

      // Admin can access everything
      if (req.user?.role === "admin") {
        next();
        return;
      }

      // Check if user owns the resource
      if (currentUserId && currentUserId.toString() === resourceUserId?.toString()) {
        next();
        return;
      }

      // Neither admin nor owner
      res.status(403).json({
        error: "Access denied",
        message: "You can only access your own resources.",
      });
    });
  };
}
