import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDb(uri: string = env.MONGO_URI): Promise<void> {
  await mongoose.connect(uri);
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}

// readyState 1 === connected. Used by the health check.
export function isDbHealthy(): boolean {
  return mongoose.connection.readyState === 1;
}
