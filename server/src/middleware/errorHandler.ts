import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { isProd } from "../config/env.js";

// Unknown route → 404.
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found.", code: "NOT_FOUND" });
}

// Single central error handler. Known AppErrors are formatted; everything else
// is a generic 500 with no internal detail leaked in production.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error(err);
  res.status(500).json({
    error: "Server error.",
    ...(isProd ? {} : { detail: err instanceof Error ? err.message : String(err) }),
  });
}
