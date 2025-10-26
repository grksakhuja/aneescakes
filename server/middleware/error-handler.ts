import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common HTTP error creators
 */
export const ErrorCreators = {
  badRequest: (message: string = "Bad request") =>
    new ApiError(400, message),

  unauthorized: (message: string = "Unauthorized") =>
    new ApiError(401, message),

  forbidden: (message: string = "Forbidden") =>
    new ApiError(403, message),

  notFound: (message: string = "Resource not found") =>
    new ApiError(404, message),

  conflict: (message: string = "Resource conflict") =>
    new ApiError(409, message),

  validationError: (message: string = "Validation error") =>
    new ApiError(422, message),

  internal: (message: string = "Internal server error") =>
    new ApiError(500, message, false),
};

/**
 * Format Zod validation errors into readable format
 */
function formatZodError(error: ZodError): string {
  const errors = error.errors.map((err) => {
    const path = err.path.join(".");
    return `${path}: ${err.message}`;
  });
  return errors.join(", ");
}

/**
 * Global error handler middleware
 * Should be registered last, after all routes
 */
export function errorHandler(
  err: Error | ApiError | ZodError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  // Log error for debugging
  if (process.env.NODE_ENV !== "production") {
    console.error("❌ Error:", err);
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation Error",
      message: "Request validation failed",
      details: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  // Handle custom API errors
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: err.message,
      message: err.message,
      ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    });
    return;
  }

  // Handle database errors
  if (err.name === "PostgresError" || err.message.includes("database")) {
    console.error("Database error:", err);
    res.status(500).json({
      error: "Database Error",
      message: "A database error occurred",
      ...(process.env.NODE_ENV !== "production" && {
        details: err.message,
      }),
    });
    return;
  }

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      error: "Invalid JSON",
      message: "Request body contains invalid JSON",
    });
    return;
  }

  // Default error response
  const statusCode = (err as any).statusCode || (err as any).status || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    error: statusCode >= 500 ? "Internal Server Error" : message,
    message: message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
}

/**
 * 404 handler for undefined routes
 * Should be registered after all routes but before error handler
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const error = new ApiError(
    404,
    `Route ${req.method} ${req.path} not found`
  );
  next(error);
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors and pass to error handler
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
