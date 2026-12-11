# Local Development

## 1. Requirements

| Tool | Version | Check |
|---|---|---|
| Node.js | 20 LTS or 22 | `node -v` |
| npm | 10 or newer | `npm -v` |
| Git | any recent | `git --version` |
| Chrome | recent | Needed by Playwright |

Windows, macOS and Linux all work. The repository is developed on Windows with Git Bash.

## 2. Install

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora
npm install
npm --prefix server install
cp .env.example .env.local
cp server/.env.example server/.env
```

Leave the Supabase values empty to run in demo mode. Nothing breaks, and no account is needed.

## 3. Run

```bash
npm run dev            # Next.js on http://localhost:5173
npm run start:backend  # Express on http://localhost:4000, if you want it separate
```

With `npm run dev` only, the API is served by the Next.js route handler at the same origin. That is the normal path.

## 4. Scripts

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

## 5. Project layout

```
src/
  app/           routes, layouts, metadata routes (robots, sitemap)
  components/    reusable UI
  features/      one folder per screen
  hooks/         client hooks
  lib/           helpers, motion, auth helper
  mocks/         demo dataset
  services/      API clients and the clipper and audio engines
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

## 6. Demo mode

Demo mode is on when `NEXT_PUBLIC_SUPABASE_URL` is empty. In demo mode:

- The workspace is `summit-agency` with sample records.
- Changes stay in the browser and may reset on reload.
- The shell shows "Demo workspace · sample data".

Press **Enter Interactive Demo Sandbox** on `/login`, or open `/app/summit-agency/overview` directly.

## 7. Capturing documentation screenshots

```bash
npm run build
CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts --project="Desktop Chrome"
```

Writes 34 images to `docs/assets/screenshots/`. Run it after a UI change so the docs never show an old interface.

## 8. Working on the clipper or voice studio

- Use Chrome or Edge on desktop for WebCodecs H.264 support.
- Microphone access needs a user gesture; automated tests cannot record real audio.
- Test with a short clip first. Memory use grows with duration.

## 9. Common setup problems

| Problem | Fix |
|---|---|
| `@next/swc-win32-x64-msvc ... not a valid Win32 application` | Harmless warning; Next falls back to WASM. Delete `node_modules` and reinstall if the build is slow. |
| Port 5173 in use | `npx next dev -p 5174` |
| Playwright cannot find Chrome | `npx playwright install chrome`, or install Chrome |
| API returns 503 on `/api/ready` | Expected without database credentials |
| Prettier and editor disagree | `npm run format` before committing |

## 10. Before you push

```bash
npm run typecheck && npm run lint && npm --prefix server test && npm run build
```

All four must pass. See [CONTRIBUTING.md](CONTRIBUTING.md).
