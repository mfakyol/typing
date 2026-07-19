import express from "express";
import cors from "cors";
import helmet from "helmet";
import { corsOrigins, isProd, trustProxy } from "./config/env.js";
import { resultsRouter } from "./routes/results.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

// Builds the Express app (middleware + routes) and exports it — no DB connect,
// no listen. Import this in tests; `index.ts` wires deps and starts the server.
export function createApp(): express.Express {
  const app = express();

  // Correct client IP for rate limiting when behind a proxy (nginx in prod).
  app.set("trust proxy", trustProxy);

  app.use(helmet());
  app.use(
    cors({
      // Lock to the configured origins; same-origin (proxied) needs no CORS.
      origin: corsOrigins ?? (isProd ? false : true),
    })
  );
  app.use(express.json({ limit: "64kb" }));

  app.use(healthRouter);
  app.use("/api", resultsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
