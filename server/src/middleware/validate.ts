import type { Request, Response, NextFunction } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../errors/AppError.js";

type Source = "body" | "query" | "params";

// Validate one request source against a Zod schema. On success the parsed
// (coerced) data is placed on `res.locals.validated` for the controller.
export const validate =
  (schema: ZodTypeAny, source: Source = "body") =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const first = result.error.issues[0];
      next(AppError.badRequest(first?.message ?? "Invalid request.", "VALIDATION"));
      return;
    }
    res.locals.validated = result.data;
    next();
  };
