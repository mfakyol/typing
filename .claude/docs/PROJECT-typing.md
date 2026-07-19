# Project-Specific — Typing (Monkeytype-style speed test)

Notes unique to **this** repo. General standards live in the sibling docs
(`nodejs-backend-security.md`, `backend-file-structure.md`, `frontend-structure.md`).

## What it is
- A Monkeytype-style typing speed test. **No accounts** — players are attributed by
  an anonymous per-browser `clientId` (nanoid in `localStorage`). Submitting a finished
  run records WPM/accuracy/consistency; the app shows a global leaderboard and the
  player's own recent history + personal bests.

## Topology
- Two independent apps, deployed separately:
  - `client/` — React 19 + Vite + TypeScript SPA, Tailwind v4. Dev on `:5173`.
  - `server/` — Express API, dev on `:5002`. Serves **only** `/api/*` and `/health`
    — it does **not** serve the app HTML.
- **Implication:** any app-level CSP belongs at the client host (nginx / `index.html`),
  **not** in the server. The static app is served by nginx (`client/nginx/default.conf`),
  which also reverse-proxies `/api/` → `server:5002` in production.
- Vite dev server proxies `/api` → `:5002` (`client/vite.config.ts`).
- Prod: Docker Compose (`docker-compose.prod.yml`); Mongo is a shared external
  container (`shared-mongo`) on the external `shared` Docker network.

## Data / env
- MongoDB via Mongoose. **`MONGO_URI` is required** (note: `MONGO_URI`, not
  `MONGODB_URI`) — the server exits if missing. See `.env.example` for the shared-mongo
  connection-string format and the one-time DB-user creation command.
- Single model: `Result` — `{ clientId, name, mode, wpm, raw, accuracy, consistency,
  correct, incorrect, extra, missed, durationMs }` with `timestamps`.
  - `mode` is a composite string like `"time-30"` / `"words-25"` (`${type}-${amount}`).
  - Indexes: `{ mode: 1, wpm: -1 }` (leaderboard) and `{ clientId: 1, createdAt: -1 }`
    (history). There is **no** `User` collection.

## API surface (3 routes + health)
- `POST /api/results` — submit a finished run. Zod-validated + whitelisted/clamped in
  `results.service`; rejects when `clientId`/`mode` missing or `wpm` not in `(0, 400]`.
  Rate-limited (30/min per IP) via `submitLimiter`.
- `GET /api/leaderboard?mode=&range=&limit=` — best result **per `clientId`** for a mode
  (Mongo `$group`), `range=today|all`, `limit` capped at 100. Query is lenient: bad
  values fall back to defaults (Zod `.catch`).
- `GET /api/history?clientId=` — that player's 50 most-recent results + per-mode bests.
- `GET /health` — reflects DB connectivity (503 + `{ status: "degraded" }` when Mongo
  is disconnected).

## Backend layout (server/src)
Layered per `backend-file-structure.md`, one-way deps
`routes → middleware → controllers → services → models`:
- `config/` — `env.ts` (Zod-validated env, fail-fast), `db.ts` (connect/disconnect/health).
- `schemas/results.schema.ts` — Zod request DTOs; types via `z.infer`.
- `routes/`, `controllers/`, `services/results.service.ts` (framework-agnostic),
  `models/Result.ts`, `errors/AppError.ts`, `middleware/` (`validate`, `rateLimit`,
  `errorHandler`+`notFound`).
- `app.ts` builds the app (helmet, locked CORS, body limit, routes) — import in tests;
  `index.ts` connects Mongo, listens, wires graceful shutdown.
- Validated data flows controller-ward on `res.locals.validated`.

## Client architecture (client/src)
Structured per `frontend-structure.md`; all intra-`src` imports use the `@/` alias
(configured in `tsconfig.json` + `vite.config.ts`).
- `hooks/useTypingTest.ts` — the core engine: word generation, keystroke handling, live
  WPM/consistency sampling, result assembly. `hooks/useTheme.ts` owns theme state.
- `utils/words.ts` (word stream, Monkeytype-style; `time` = rolling batch, `words` =
  fixed count), `utils/themes.ts` (`data-theme` + CSS vars), `utils/clientId.ts`
  (anonymous id + name).
- `services/results.service.ts` — the only IO layer; returns a discriminated
  `ApiResult<T>` (`{ success, data } | { success, error }`) instead of throwing. Submit
  is still fire-and-forget so a failed POST never blocks the UI.
- `types/` — shared domain (`typing.ts`) + API DTOs (`api.ts`).
- `components/typing/` (`TypingArea`, `ConfigBar`, `Results`, `Chart`),
  `components/layout/Header`; `pages/TestPage` + `pages/LeaderboardPage` compose them.
- User-facing copy (mostly Turkish) is centralized in `i18n/strings.ts` (single locale).

## Conventions for this repo/owner
- **Do not add a `Co-Authored-By` trailer** to commits (owner preference).
- Prefer small, single-concern commits.

## Open follow-ups (not yet done)
- Structured logging (pino) instead of `console.*` on the server.
- Backend tests (Vitest + supertest + mongodb-memory-server); client has no test suite.
- Real i18n (multiple locales) — `i18n/strings.ts` is currently a single-locale dict.
