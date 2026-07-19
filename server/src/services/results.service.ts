import { Result } from "../models/Result.js";
import type {
  SubmitResultInput,
  LeaderboardQuery,
  HistoryQuery,
} from "../schemas/results.schema.js";

// Framework-agnostic business logic — no req/res here.

const clamp = (n: number | undefined, lo: number, hi: number, def = 0): number => {
  const v = Number(n);
  if (!Number.isFinite(v)) return def;
  return Math.min(hi, Math.max(lo, v));
};

export async function createResult(input: SubmitResultInput): Promise<void> {
  // Persist only whitelisted, clamped fields (no raw-body spread).
  await Result.create({
    clientId: input.clientId,
    name: input.name || "anon",
    mode: input.mode,
    wpm: clamp(input.wpm, 0, 400),
    raw: clamp(input.raw, 0, 500),
    accuracy: clamp(input.accuracy, 0, 100),
    consistency: clamp(input.consistency, 0, 100),
    correct: clamp(input.correct, 0, 1e5),
    incorrect: clamp(input.incorrect, 0, 1e5),
    extra: clamp(input.extra, 0, 1e5),
    missed: clamp(input.missed, 0, 1e5),
    durationMs: clamp(input.durationMs, 0, 1e7),
  });
}

export interface LeaderboardEntry {
  name: string;
  wpm: number;
  accuracy: number;
  createdAt: Date;
}

// Best result per player (clientId) for a mode.
export async function getLeaderboard({
  mode,
  range,
  limit,
}: LeaderboardQuery): Promise<LeaderboardEntry[]> {
  const match: Record<string, unknown> = { mode };
  if (range === "today") {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    match.createdAt = { $gte: start };
  }

  return Result.aggregate<LeaderboardEntry>([
    { $match: match },
    { $sort: { wpm: -1 } },
    {
      $group: {
        _id: "$clientId",
        name: { $first: "$name" },
        wpm: { $first: "$wpm" },
        accuracy: { $first: "$accuracy" },
        createdAt: { $first: "$createdAt" },
      },
    },
    { $sort: { wpm: -1 } },
    { $limit: limit },
    { $project: { _id: 0, name: 1, wpm: 1, accuracy: 1, createdAt: 1 } },
  ]);
}

export interface History {
  results: unknown[];
  best: Record<string, number>;
}

// A player's recent runs + personal best per mode.
export async function getHistory({ clientId }: HistoryQuery): Promise<History> {
  if (!clientId) return { results: [], best: {} };

  const results = await Result.find({ clientId })
    .sort({ createdAt: -1 })
    .limit(50)
    .select("mode wpm accuracy consistency createdAt")
    .lean();

  const bestAgg = await Result.aggregate<{ _id: string; wpm: number }>([
    { $match: { clientId } },
    { $group: { _id: "$mode", wpm: { $max: "$wpm" } } },
  ]);

  const best: Record<string, number> = {};
  for (const b of bestAgg) best[b._id] = b.wpm;

  return { results, best };
}
