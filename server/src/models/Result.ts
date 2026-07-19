import mongoose, { type InferSchemaType } from "mongoose";

// A single finished typing run, attributed to an anonymous per-browser clientId.
const resultSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true },
    name: { type: String, default: "anon" },
    // Composite mode key, e.g. "time-30", "words-25".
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

// Leaderboard: best result per mode. History: a player's recent runs.
resultSchema.index({ mode: 1, wpm: -1 });
resultSchema.index({ clientId: 1, createdAt: -1 });

export type ResultDoc = InferSchemaType<typeof resultSchema>;

export const Result = mongoose.model("Result", resultSchema);
