import rateLimit from "express-rate-limit";

// Result submission is the abuse vector (leaderboard spam) — cap per IP.
export const submitLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions. Please slow down." },
});
