import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { submitLimiter } from "../middleware/rateLimit.js";
import * as controller from "../controllers/results.controller.js";
import {
  submitResultSchema,
  leaderboardQuerySchema,
  historyQuerySchema,
} from "../schemas/results.schema.js";

// Endpoint → middleware + handler wiring only.
export const resultsRouter = Router();

resultsRouter.post(
  "/results",
  submitLimiter,
  validate(submitResultSchema, "body"),
  controller.submit
);

resultsRouter.get(
  "/leaderboard",
  validate(leaderboardQuerySchema, "query"),
  controller.leaderboard
);

resultsRouter.get(
  "/history",
  validate(historyQuerySchema, "query"),
  controller.history
);
