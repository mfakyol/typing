import { z } from "zod";

// Collapse whitespace and trim — mirrors the previous `clean` helper.
const cleanString = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max));

// POST /api/results — a finished run. Only whitelisted fields are accepted;
// numeric ranges are clamped in the service. wpm must be plausible (> 0).
export const submitResultSchema = z.object({
  clientId: cleanString(40).refine((s) => s.length > 0, "clientId is required"),
  name: cleanString(20).optional(),
  mode: cleanString(24).refine((s) => s.length > 0, "mode is required"),
  wpm: z.coerce.number().gt(0).max(400),
  raw: z.coerce.number().optional(),
  accuracy: z.coerce.number().optional(),
  consistency: z.coerce.number().optional(),
  correct: z.coerce.number().optional(),
  incorrect: z.coerce.number().optional(),
  extra: z.coerce.number().optional(),
  missed: z.coerce.number().optional(),
  durationMs: z.coerce.number().optional(),
});
export type SubmitResultInput = z.infer<typeof submitResultSchema>;

// GET /api/leaderboard — lenient: bad values fall back to defaults (`.catch`).
export const leaderboardQuerySchema = z.object({
  mode: cleanString(24)
    .pipe(z.string().min(1))
    .catch("time-30"),
  range: z.enum(["all", "today"]).catch("all"),
  limit: z.coerce.number().int().min(1).max(100).catch(50),
});
export type LeaderboardQuery = z.infer<typeof leaderboardQuerySchema>;

// GET /api/history — clientId optional; missing → empty history.
export const historyQuerySchema = z.object({
  clientId: cleanString(40).optional(),
});
export type HistoryQuery = z.infer<typeof historyQuerySchema>;
