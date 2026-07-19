import type { Server } from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDb, disconnectDb } from "./config/db.js";

// Composition root: connect dependencies, start listening, wire graceful shutdown.
async function start(): Promise<void> {
  await connectDb();
  console.log("MongoDB connected");

  const app = createApp();
  const server: Server = app.listen(env.PORT, "0.0.0.0", () =>
    console.log(`typing server on :${env.PORT}`)
  );

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`${signal} received — shutting down`);
    // Stop accepting connections, drain in-flight, close DB.
    server.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
    // Force-exit if drain hangs.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
