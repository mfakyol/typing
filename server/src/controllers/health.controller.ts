import type { Request, Response } from "express";
import { isDbHealthy } from "../config/db.js";

// Health/readiness reflects dependency (DB) status — non-200 when unhealthy.
export function health(_req: Request, res: Response): void {
  const db = isDbHealthy();
  res.status(db ? 200 : 503).json({ status: db ? "ok" : "degraded", db });
}
