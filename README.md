<div align="center">

<img src="docs/assets/branding/rexora-logo-on-dark.svg" alt="Rexora" width="280" />

**A social media workspace for small teams.**

Plan a post once, adapt it per channel, get it approved, schedule it, and keep the analytics in one place. Clip video and record voice in the browser, so the source file never leaves your laptop.

[![CI](https://github.com/Pixel-Yuvi/Rexora/actions/workflows/ci.yml/badge.svg)](https://github.com/Pixel-Yuvi/Rexora/actions/workflows/ci.yml)
[![tests](https://img.shields.io/badge/tests-Jest%20%2B%20Playwright-10B981?style=flat-square)](#by-the-numbers)
[![data](https://img.shields.io/badge/demo-sample%20data-4169E1?style=flat-square)](#what-is-real)
[![licence](https://img.shields.io/badge/licence-proprietary%2C%20source%20public-6B7280?style=flat-square)](#licence)

[Open the demo](https://rexora-app.netlify.app) · [Docs](docs/INDEX.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md)

</div>

<img src="docs/assets/branding/hero-inked.webp" alt="Ink drawing of a night desk: a laptop showing a video timeline and a waveform, a microphone, a calendar, scissors and a stack of cards." width="100%" />

## Why this exists

I run content for a few small clients. Every month the same mess: a caption in one document, the cut video in another folder, the approval in a chat thread, and the numbers in three platform dashboards. Nothing was hard. It was just spread out.

Rexora is my answer to that. One workspace holds the calendar, the composer, the media, the approvals and the reports. The video clipper and the voice studio run inside the tab with WebCodecs and the Web Audio API, so a client's raw footage is never uploaded anywhere. It has been built in public since 2026-11-09, and the source has been public since December 2026 so people can read it or learn from it.

It is not finished. The honest state is one screen down, and every number in this file comes from a command you can run.

## Try it

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora && npm install && npm --prefix server install
cp .env.example .env.local && cp server/.env.example server/.env && npm run dev
```

Open <http://localhost:5173>. With empty environment values the app opens the demo workspace and marks it as sample data in the top bar. You need no database, no account and no keys to look around.

The hosted demo is the same build: <https://rexora-app.netlify.app>. Sign-in, uploads and publishing need a Supabase project and provider apps. The steps are in [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## What is real

Three states only. **Works** means I ran it here. **Not proven** means the code exists but the outside call was never made, because there are no credentials in this environment. **Not there** means there is no code.

| State | Area | Notes |
|---|---|---|
| Works | Overview, analytics, calendar, posts, approvals, comments, media library, team, chat, notifications, settings, activity log. 18 workspace screens. | Sample data in the demo, real queries against Postgres when configured. |
| Works | Luxury Noir with champagne gold, plus dark, AMOLED and light themes from one token layer. | Switch in Settings under Theme & Appearance. Saved before first paint. |
| Works | Video Clipper. Trim, split, reorder, six framing presets, subtitle styles, H.264/AAC export. | On-device only. The file stays in the tab. |
| Works | Voice Studio. Multi-track recording, silence removal, six presets, 16-bit PCM WAV export. | On-device only. |
| Works | Sign-in, sessions, roles. Five roles enforced in Express and in row-level security. | JWT in HTTP-only cookies. Real sign-in needs Supabase. |
| Works | Scheduling queue with `FOR UPDATE SKIP LOCKED`, retries and stuck-job recovery. | Needs a live Postgres to exercise. |
| Not proven | YouTube, Instagram, Facebook connection. OAuth state, AES-256-GCM token storage and payload checks exist. | The HTTP call to the platform is not written. A publish returns `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` instead of a false success. |
| Not there | TikTok, X, LinkedIn. Also: the 2FA and account-deletion records live in memory, and no job completes a scheduled deletion. | — |

The long version, per screen and per endpoint, is in [`REXORA_PRODUCT_QUALITY_AUDIT.md`](REXORA_PRODUCT_QUALITY_AUDIT.md) and [`REXORA_BUG_FIX_TRACKER.md`](REXORA_BUG_FIX_TRACKER.md).

## Screens

Every image is a capture of this repository's own build, taken with Playwright at the size in the caption. The demo badge is visible because these runs use the sample dataset.

<table>
<tr>
<td width="50%"><img src="docs/assets/screenshots/overview-desktop.webp" alt="Overview screen with reach totals, the audience chart, the next dispatches and channel health." /><br /><sub><b>Overview</b>, 1440 × 900. Reach, queue health, next dispatches.</sub></td>
<td width="50%"><img src="docs/assets/screenshots/studio-desktop.webp" alt="Content Studio with a caption composer, channel picker and a phone preview." /><br /><sub><b>Content Studio</b>, 1440 × 900. One caption, per-channel overrides.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/assets/screenshots/clipper-studio-desktop.webp" alt="Video clipper with an ingest panel, a timeline, framing presets and subtitle styles." /><br /><sub><b>Video Clipper</b>, 1440 × 900. Cutting and MP4 export in the tab.</sub></td>
<td width="50%"><img src="docs/assets/screenshots/voice-studio-desktop.webp" alt="Voice studio with a multi-track recorder, waveform and audio presets." /><br /><sub><b>Voice Studio</b>, 1440 × 900. Records, cleans and exports WAV.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/assets/screenshots/calendar-desktop.webp" alt="Content calendar for one month with scheduled items on several days." /><br /><sub><b>Calendar</b>, 1440 × 900. Drag a post to a new day.</sub></td>
<td width="50%"><img src="docs/assets/screenshots/overview-mobile.webp" alt="The overview screen on a phone, stacked into one column." /><br /><sub><b>Overview on a phone</b>, 390 × 844. Same data, one column.</sub></td>
</tr>
</table>

The other 28 captures, including every screen on a phone, are in [`docs/assets/screenshots/`](docs/assets/screenshots/).

## By the numbers

Run `node scripts/repo-stats.mjs` to print these again. The script reads the tree, not a hand-written list.

| What | Count | Where it comes from |
|---|---|---|
| Workspace screens | 18 | `src/app/app/[workspaceSlug]/**/page.tsx` |
| Pages in total | 23 | `src/app/**/page.tsx` |
| API endpoints | 82 | the `.get/.post/.put/.patch/.delete` calls in `server/src/routes` |
| Controllers | 13 | `server/src/controllers` |
| Database tables | 24 | `CREATE TABLE` in `supabase/migrations`, across 10 files |
| Server tests | 112 in 17 suites | `server/src/__tests__` |
| Browser tests | 9 specs | `e2e` |
| TypeScript lines | 50,795 | `src` and `server/src` |
| Documentation pages | 182 | `docs/**/*.md` |

The tests are Jest and Playwright. Run them with `npm --prefix server test` and `npx playwright test`. The last local run printed 112 passing.

## How the pieces fit

<img src="docs/assets/branding/architecture.svg" alt="Diagram: the browser holds the Next.js screens, the clipper and the voice studio; one deployment runs the API, role checks and the publish queue; behind it sit Postgres, storage, the social platforms and an optional local model." width="100%" />

One Netlify site serves everything. The App Router renders the screens and holds `/api/[[...slug]]`, which mounts the Express app through `serverless-http`. That means one build, one deploy and one set of environment variables. Postgres carries the tenant rules in row-level security, and the API checks the same rules again, because a database alone is a thin wall. Longer version: [ARCHITECTURE.md](ARCHITECTURE.md) and [DATA_FLOW.md](DATA_FLOW.md).

## How this was built

<img src="docs/assets/mascots/rexi-welcome.webp" alt="Rexi, the Rexora guide: a small chibi character with mint hair, waving." width="96" align="right" />

The history starts on 2026-11-09 and runs to 2026-12-12. `git rev-list --count HEAD` prints the current number, which this file does not repeat, because every commit would make it wrong. The phases were not tidy.

- **2026-11-09 to 11-10.** Design system, product spec and the first bento dashboard. Most of what you see was laid out in this stretch.
- **2026-11-11.** A blunt audit found the dashboard was a demo tied to in-memory data. I wrote the numbers down and stopped calling it done. That audit is still in the repository.
- **2026-11-12 to 12-08.** Database schema and row-level security, auth, persistence, chat, analytics.
- **2026-12-09.** The clipper and the voice studio, both in the browser, no server round trip.
- **2026-12-11.** A hardening pass: removed personal data from 114 files, closed a path where a publish reported success without contacting the platform, added `noindex` to private routes.
- **2026-12-12.** Two-factor sign-in, account-deletion requests, error pages, and the deploy workflows.

Three things broke in ways worth writing down:

1. The connectors returned `success: true` with a made-up video id. Publishing now throws `501` until the transport is written. A test pins that behaviour.
2. The pull request preview check failed on every PR because it pinned a commit of an action that does not exist, and the repository has no Netlify secrets. It now checks for the credentials first and states plainly that no preview was deployed.
3. The 2FA and deletion records are in memory. That is stated in [Decision 029](planning/DECISION_LOG.md), not hidden in a promise.

<br clear="right" />

## Known issues

- No HTTP transport for YouTube, Instagram or Facebook. Publishing stops at `501`.
- The 2FA and deletion records are not in Postgres yet, so they reset when the server restarts. No worker completes a scheduled deletion.
- Rate limiting counts in memory. A multi-instance deploy would allow more requests than configured.
- Live row-level-security tests with two tenants have not been run. There is no database in this environment.
- Some package audit findings remain in `server`; the zod advisory is closed, the rest are tracked in the tracker file.

## What is next

In order, and only when it is real: the provider transport for one platform end to end, Postgres tables for the two new record types with a deletion worker, and a two-tenant RLS test in staging. The full list, including ideas that are not started, is in [ROADMAP.md](ROADMAP.md).

## Documentation

- **Using it:** [Getting started](docs/user/GETTING_STARTED.md), [appearance and themes](docs/user/APPEARANCE_AND_THEMES.md), [FAQ](FAQ.md), [account security](docs/user/ACCOUNT_SECURITY.md)
- **Building on it:** [Architecture](ARCHITECTURE.md), [API reference](API_REFERENCE.md), [database schema](DATABASE_SCHEMA.md), [local development](LOCAL_DEVELOPMENT.md), [testing](TESTING_GUIDE.md)
- **Trust:** [Security](SECURITY.md), [privacy draft](PRIVACY.md), [threat notes](SECURITY_POLICY.md), [asset licences](ASSET_LICENSES.md)
- **History:** [changelog](CHANGELOG.md), [decision log](planning/DECISION_LOG.md), [execution tracker](planning/EXECUTION_TRACKER.md)

Everything else is indexed in [docs/INDEX.md](docs/INDEX.md).

## Licence

Proprietary, source public. Read it, learn from it, quote short parts with a link. No permission to copy, redistribute or sell. The artwork and the mascots are Rexora property. Dependencies are MIT, Apache-2.0 or ISC; there is no GPL in the production bundle. Every asset is listed in [ASSET_LICENSES.md](ASSET_LICENSES.md).

<div align="center">
<sub>Built by <a href="AUTHORS.md">Yuvraj</a>. Rexi, Nova, Pixel and Astra were drawn for this project.</sub>
</div>
