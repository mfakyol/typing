import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const PORT = Number(process.env.PORT) || 5002;
const MONGO_URI = process.env.MONGO_URI;

// ---- Model ----
const resultSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true },
    name: { type: String, default: "anon" },
    // e.g. "time-30", "words-25", "quote"
    mode: { type: String, required: true },
    wpm: Number,
    raw: Number,
    accuracy: Number,
    consistency: Number,
    correct: Number,
    incorrect: Number,
    extra: Number,
    missed: Number,
    durationMs: Number,
  },
  { timestamps: true }
);
resultSchema.index({ mode: 1, wpm: -1 });
resultSchema.index({ clientId: 1, createdAt: -1 });

const Result = mongoose.model("Result", resultSchema);

const clamp = (n: unknown, lo: number, hi: number, def = 0): number => {
  const v = Number(n);
  if (!Number.isFinite(v)) return def;
  return Math.min(hi, Math.max(lo, v));
};
const clean = (s: unknown, max: number): string =>
  String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const app = express();
app.use(cors());
app.use(express.json({ limit: "64kb" }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Submit a finished test.
app.post("/api/results", async (req, res, next) => {
  try {
    const b = req.body ?? {};
    const clientId = clean(b.clientId, 40);
    const mode = clean(b.mode, 24);
    if (!clientId || !mode) {
      res.status(400).json({ error: "clientId and mode are required." });
      return;
    }
    const wpm = clamp(b.wpm, 0, 400);
    // Ignore implausible / empty runs.
    if (wpm <= 0) {
      res.status(400).json({ error: "Invalid result." });
      return;
    }
    await Result.create({
      clientId,
      name: clean(b.name, 20) || "anon",
      mode,
      wpm,
      raw: clamp(b.raw, 0, 500),
      accuracy: clamp(b.accuracy, 0, 100),
      consistency: clamp(b.consistency, 0, 100),
      correct: clamp(b.correct, 0, 1e5),
      incorrect: clamp(b.incorrect, 0, 1e5),
      extra: clamp(b.extra, 0, 1e5),
      missed: clamp(b.missed, 0, 1e5),
      durationMs: clamp(b.durationMs, 0, 1e7),
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Leaderboard: best result per player for a mode.
app.get("/api/leaderboard", async (req, res, next) => {
  try {
    const mode = clean(req.query.mode, 24) || "time-30";
    const range = req.query.range === "today" ? "today" : "all";
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

    const match: Record<string, unknown> = { mode };
    if (range === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      match.createdAt = { $gte: start };
    }

    const rows = await Result.aggregate([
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

    res.json({ mode, range, entries: rows });
  } catch (err) {
    next(err);
  }
});

// A player's own recent history + personal bests (keyed by localStorage id).
app.get("/api/history", async (req, res, next) => {
  try {
    const clientId = clean(req.query.clientId, 40);
    if (!clientId) {
      res.json({ results: [], best: {} });
      return;
    }
    const results = await Result.find({ clientId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("mode wpm accuracy consistency createdAt")
      .lean();

    const bestAgg = await Result.aggregate([
      { $match: { clientId } },
      { $group: { _id: "$mode", wpm: { $max: "$wpm" } } },
    ]);
    const best: Record<string, number> = {};
    for (const b of bestAgg) best[b._id] = b.wpm;

    res.json({ results, best });
  } catch (err) {
    next(err);
  }
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Server error." });
});

async function start() {
  if (!MONGO_URI) {
    console.error("Missing MONGO_URI");
    process.exit(1);
  }
  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected");
  app.listen(PORT, "0.0.0.0", () => console.log(`typing server on :${PORT}`));
}

void start();
