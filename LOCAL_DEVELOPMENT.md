# Running Rexora on your machine

## What you need

| Tool | Version | Check |
|---|---|---|
| Node.js | 20 LTS or 22 | `node -v` |
| npm | 10 or newer | `npm -v` |
| Git | any recent | `git --version` |
| Chrome | recent | Playwright uses it |

Windows, macOS and Linux all work. I develop on Windows with Git Bash, so that path gets the most use.

## Get it running

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora
npm install
npm --prefix server install
cp .env.example .env.local
cp server/.env.example server/.env
```

Leave the Supabase values empty to run in demo mode. Nothing breaks, and you need no account.

## Start it

```bash
npm run dev            # Next.js on http://localhost:5173
npm run start:backend  # Express on http://localhost:4000, if you want it separate
```

With `npm run dev` alone, the API is served by the Next.js route handler on the same origin. That is the normal path, and it is the one I use.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Server build, then Next.js build |
| `npm run start` | Production Next.js server |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:server` | Jest, backend |
| `npm run test:e2e` | Playwright, browser |
| `npm run build:server` | Express build only |
| `npm run format` | Prettier write |
| `node scripts/repo-stats.mjs` | Prints the counts the README quotes |

## Where things live

```
src/
  app/           routes, layouts, metadata routes (robots, sitemap)
  components/    reusable UI
  features/      one folder per screen
  hooks/         client hooks
  lib/           helpers, motion, auth helper
  mocks/         demo dataset
  services/      API clients, and the clipper and audio engines
  styles/        tokens and globals
  workers/       the audio analysis worker
server/
  src/
    app/         createApp
    config/      env schema
    controllers/ request handlers
    middlewares/ auth, rbac, rate limit, validation, logging
    integrations/ providers and token handling
    routes/      Express routers
    services/    business logic
    database/    repositories
supabase/
  migrations/    10 SQL migrations
docs/            documentation, guides, audits, assets
e2e/             Playwright specs
```

## Demo mode

Demo mode turns on when `NEXT_PUBLIC_SUPABASE_URL` is empty. In demo mode:

- The workspace is `summit-agency`, filled with sample records.
- Changes stay in the browser and may reset on reload.
- The shell shows "Demo workspace · sample data".

Press **Enter Interactive Demo Sandbox** on `/login`, or open `/app/summit-agency/overview` directly.

## Re-capturing the screenshots

```bash
npm run build
CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts --project="Desktop Chrome"
```

This writes 34 images into `docs/assets/screenshots/`. Run it after a UI change, so the docs never show an old interface.

## Working on the clipper or the voice studio

- Use Chrome or Edge on desktop for WebCodecs H.264 support.
- Microphone access needs a user gesture, so automated tests cannot record real audio.
- Start with a short clip. Memory use grows with duration.

## Problems I hit myself

| Problem | Fix |
|---|---|
| `@next/swc-win32-x64-msvc ... not a valid Win32 application` | Harmless warning; Next falls back to WASM. Delete `node_modules` and reinstall if the build is slow. |
| Port 5173 in use | `npx next dev -p 5174` |
| Playwright cannot find Chrome | `npx playwright install chrome`, or install Chrome |
| `/api/ready` returns 503 | Expected without database credentials |
| Prettier and the editor disagree | `npm run format` before committing |

## Before you push

```bash
npm run typecheck && npm run lint && npm --prefix server test && npm run build
```

All four must pass. See [CONTRIBUTING.md](CONTRIBUTING.md).
