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
- `POST /api/results` — submit a finished run. Server whitelists + clamps every field
  (`clamp`/`clean` helpers); rejects when `clientId`/`mode` missing or `wpm <= 0`.
- `GET /api/leaderboard?mode=&range=&limit=` — best result **per `clientId`** for a mode
  (Mongo `$group`), `range=today|all`, `limit` capped at 100.
- `GET /api/history?clientId=` — that player's 50 most-recent results + per-mode bests.
- `GET /health` — currently returns `{ status: "ok" }` without checking Mongo.

## Client architecture
- Test engine lives in `client/src/lib/useTypingTest.ts` (the core hook): word
  generation, keystroke handling, live WPM/consistency sampling, and result assembly.
- `lib/words.ts` generates the word stream (common-word pool, optional punctuation /
  numbers), mirroring Monkeytype's generation. `time` mode types from a rolling batch;
  `words` mode types a fixed count.
- `lib/themes.ts` swaps a `data-theme` attribute + CSS variables (`--main`, `--sub`, …);
  themes persisted in `localStorage`. `lib/clientId.ts` owns the anonymous id + name.
- `lib/api.ts` is the only IO layer (typed `fetch` wrappers); submit is fire-and-forget
  (`.catch(() => {})`) so a failed POST never blocks the UI.
- Components: `Header`, `ConfigBar`, `TypingArea`, `Results`, `Chart`, `Leaderboard`.
- Some UI copy is Turkish (e.g. "yeni test") and hardcoded — no i18n layer yet.

## Known gaps vs. the standards (targets for the refactor)
The current code predates these docs. When refactoring, bring it in line:
- **Server is a single `index.ts`** — no `config/routes/controllers/services/models/
  schemas/errors` split, no `app.ts`/`index.ts` separation. Validation is hand-rolled
  `clamp`/`clean` instead of **Zod schemas** (`z.infer` for types).
- **No `helmet`**, CORS is wide-open `cors()` (should lock to the client origin),
  and there is **no rate limiting** on `POST /api/results` (abuse/spam vector).
- **No graceful shutdown**, `console.error` instead of structured logging, and the
  health check doesn't reflect DB connectivity.
- **No test suite** anywhere (no Vitest / `supertest` / `mongodb-memory-server` on the
  server; none on the client either). Don't claim tests exist in docs/README.
- **Client** uses a flat `lib/` mixing hooks + services + utils, and **no `@/` path
  alias** — imports are relative. Target the `frontend-structure.md` layout
  (`hooks/`, `services/`, `utils/`, `schemas/`, `stores/` as needed) with a `@/` alias.

## Conventions for this repo/owner
- **Do not add a `Co-Authored-By` trailer** to commits (owner preference).
- Prefer small, single-concern commits.

## Open follow-ups (not yet done)
- Refactor server into the layered structure + Zod validation + central error model.
- Add `helmet`, locked CORS, and rate-limiting on result submission.
- Graceful shutdown, DB-aware health check, structured logging (pino).
- Restructure `client/src/lib` per `frontend-structure.md` and add the `@/` alias.
- Add backend tests (Vitest + supertest + mongodb-memory-server).
