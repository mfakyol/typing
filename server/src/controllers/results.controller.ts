import type { Request, Response, NextFunction } from "express";
import * as service from "../services/results.service.js";
import type {
  SubmitResultInput,
  LeaderboardQuery,
  HistoryQuery,
} from "../schemas/results.schema.js";

// Thin HTTP layer: read validated input from res.locals, delegate, shape response.

export async function submit(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await service.createResult(res.locals.validated as SubmitResultInput);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function leaderboard(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = res.locals.validated as LeaderboardQuery;
    const entries = await service.getLeaderboard(query);
    res.json({ mode: query.mode, range: query.range, entries });
  } catch (err) {
    next(err);
  }
}

export async function history(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await service.getHistory(res.locals.validated as HistoryQuery);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
