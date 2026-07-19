import { z } from "zod";

// All environment access lives here — validated once, fail-fast on bad config.
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5002),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  // Comma-separated allowlist of cross-origin clients. In prod the client is
  // same-origin (nginx proxies /api), so this is usually left unset.
  CORS_ORIGIN: z.string().optional(),
  // Number of proxy hops to trust for the client IP (rate limiting). Behind
  // nginx in prod this should be 1; direct/dev leave at 0.
  TRUST_PROXY: z.coerce.number().int().min(0).optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";

export const corsOrigins: string[] | undefined = env.CORS_ORIGIN
  ? env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
  : undefined;

export const trustProxy = env.TRUST_PROXY ?? (isProd ? 1 : 0);
