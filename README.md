# Typing Test

A minimal, fast typing-speed test in the browser: type against the clock, watch
your **WPM and accuracy** live, and see a per-second performance chart when the
run ends. Results land on a global **leaderboard**, and your own history is kept
so you can track progress over time.

**Live demo:** [typing.fatihakyol.com](https://typing.fatihakyol.com)

![typing screenshot](assets/screenshot.png)

## Features

**Test**
- Configurable test settings from a compact config bar
- Live WPM and accuracy while typing, with per-second chart on the results screen
- Instant restart — no page reload, no account required

**Leaderboard & history**
- Global leaderboard of submitted runs
- Personal history of past results
- Submissions are rate-limited and Zod-validated server-side

**UX**
- EN / TR interface
- Responsive layout built with Tailwind CSS

## Tech Stack

- **Frontend** — React 19, Vite, TypeScript, Tailwind CSS v4
- **Backend** — Node.js, Express, MongoDB + Mongoose, Zod, Helmet, rate limiting
- **Deployment** — Docker Compose + nginx

## Getting Started

**Prerequisites:** Node.js 20+ and MongoDB (local, Docker, or Atlas).

```bash
# Optional: MongoDB via Docker
docker run -d --name typing-mongo -p 27017:27017 mongo:7
```

**Backend**

```bash
cd server
npm install
npm run dev               # http://localhost:3001
```

**Frontend**

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

## Project Structure

```
typing/
├── client/                  # React + Vite SPA — test UI, results chart, leaderboard
├── server/                  # Express API — results, leaderboard, history
├── deploy/                  # nginx host config
└── docker-compose.prod.yml  # Production stack
```

## Deployment

Production runs via Docker Compose behind the host nginx, which terminates TLS
and reverse-proxies the domain to the app container.

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## License

MIT — built as a portfolio project.
