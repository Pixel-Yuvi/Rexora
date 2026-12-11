<div align="center">

<img src="public/assets/branding/rexora-logo-horizontal.svg" alt="Rexora" width="300" />

# Rexora

### Your social media workspace

**Plan content. Work with your team. Clip video and record voice on your own device. Publish to your channels from one place.**

<br />

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-RLS-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Status](https://img.shields.io/badge/status-public%20demo%20%C2%B7%20sample%20data-10B981?style=flat-square)](#what-works-today)

<br />

[**Open the live demo**](https://rexora-app.netlify.app) · [Architecture](ARCHITECTURE.md) · [User guide](docs/user/GETTING_STARTED.md) · [FAQ](FAQ.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md)

</div>

<img src="docs/assets/branding/hero.webp" alt="Rexora interface: floating glass panels for analytics, a video timeline, an audio waveform and a shield." width="100%" />

---

## Start here

<img src="docs/assets/mascots/rexi-welcome.webp" alt="Rexi, the Rexora guide: a cute anime girl with mint hair, waving hello." width="112" align="right" />

**Hi, I'm Rexi.** I show people around Rexora. The short version:

Rexora is a workspace for people who publish on social media. You write content once, adapt it for each channel, get it approved by your team, schedule it, and publish it. It also has a video clipper and a voice studio that run **on your own computer**, not on a server.

- **Live demo:** <https://rexora-app.netlify.app> — the built-in demo workspace. It shows **sample data**, clearly marked.
- **Full product page:** <https://rexora.io>
- **Not open source.** The code is published so people can review it and learn from it. See [Licence](#licence).

<br clear="right" />

---

## What works today

This section is deliberately blunt. There is no point in a beautiful README that promises features that do not run.

| Area | State | Detail |
|---|---|---|
| Dashboard, analytics, calendar, posts, media library, approvals, team, chat, notifications, settings | **Works with sample data** | The UI is complete and runs. Without credentials it shows the labelled demo dataset. |
| Multi-tenant workspaces and roles | **Implemented** | Owner, Admin, Editor, Analyst, Viewer. Enforced in Express and in PostgreSQL row-level security. |
| Local video clipping | **Works on-device** | WebCodecs + `mp4-muxer`. Cuts, reframes, burns subtitles, exports H.264/AAC MP4. The original file never leaves the browser. |
| Voice Studio | **Works on-device** | Multi-track recorder, silence removal, 6 audio presets, 16-bit PCM WAV export. |
| Scheduling and the publish queue | **Implemented, needs a database** | A `FOR UPDATE SKIP LOCKED` Postgres queue with stuck-job recovery. Not exercised here: there are no credentials. The final provider call is blocked, see the row below. |
| YouTube, Instagram, Facebook connection | **Partly built** | OAuth state, token encryption and payload validation exist for these three. The HTTP call to the provider is **not written yet**, so publishing returns `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` instead of a false success. |
| TikTok, X, LinkedIn | **Not supported** | No connector exists. Do not expect them. |
| AI assistant | **Optional** | Defaults to local analysis. Can call a local model server or an opt-in provider. No cloud key is required. |

Full detail, per screen: [`REXORA_PRODUCT_QUALITY_AUDIT.md`](REXORA_PRODUCT_QUALITY_AUDIT.md).
Social provider detail: [`SOCIAL_ACCOUNT_TESTING_REPORT.md`](SOCIAL_ACCOUNT_TESTING_REPORT.md).

---

## Meet the guides

<table>
<tr>
<td align="center" width="25%"><img src="docs/assets/mascots/nova-explain.webp" alt="Nova, the technical guide: an anime boy with glasses pointing at a circuit diagram." width="150" /><br /><b>Nova</b><br /><sub>Architecture, integrations and code</sub></td>
<td align="center" width="25%"><img src="docs/assets/mascots/pixel-create.webp" alt="Pixel, the creative guide: an anime boy with a stylus and a clapperboard." width="150" /><br /><b>Pixel</b><br /><sub>Clipper, voice studio and media</sub></td>
<td align="center" width="25%"><img src="docs/assets/mascots/astra-protect.webp" alt="Astra, the security guide: an anime girl beside a glowing shield." width="150" /><br /><b>Astra</b><br /><sub>Sign-in, privacy and data safety</sub></td>
<td align="center" width="25%"><img src="docs/assets/mascots/rexi-welcome.webp" alt="Rexi, the product guide: a smiling anime girl waving." width="150" /><br /><b>Rexi</b><br /><sub>Getting started and everyday use</sub></td>
</tr>
</table>

All four are original characters made for Rexora. See [`docs/assets/mascots/MANIFEST.md`](docs/assets/mascots/MANIFEST.md).

---

## How the pieces fit

<img src="docs/assets/mascots/nova-explain.webp" alt="Nova explaining the architecture." width="96" align="right" />

**Nova here.** One Next.js application serves the screens and hosts the API. The API is an Express app mounted inside the Next.js route handler, so a single deployment runs both.

```mermaid
flowchart LR
  subgraph Browser["Your browser"]
    UI["Next.js App Router<br/>19 screens"]
    Clipper["Video Clipper<br/>WebCodecs"]
    Voice["Voice Studio<br/>Web Audio"]
  end

  subgraph App["Rexora deployment"]
    Route["/api/[[...slug]]<br/>route handler"]
    Express["Express API<br/>13 controllers"]
    Auth["JWT + RBAC<br/>middleware"]
    Worker["Publish worker<br/>SKIP LOCKED queue"]
  end

  subgraph Data["Data and providers"]
    PG[("PostgreSQL<br/>24 tables, RLS")]
    Storage[("Object storage<br/>private bucket")]
    Social["YouTube · Instagram · Facebook"]
    AI["Local model or<br/>opt-in provider"]
  end

  UI --> Route --> Express
  Express --> Auth
  Auth --> PG
  Express --> Storage
  Express --> AI
  Worker --> Social
  Clipper --> UI
  Voice --> UI
  Clipper -.->|"local file only"| Clipper
```

Full diagrams: [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`DATA_FLOW.md`](DATA_FLOW.md).

<br clear="right" />

---

## Screens

Every image below is a real capture of this repository's own build, taken with Playwright at 1440 × 900. The badge in the corner marks the demo workspace.

<table>
<tr>
<td width="50%"><img src="docs/assets/screenshots/overview-desktop.webp" alt="Overview screen with reach metrics, a reach chart, next dispatches and channel status." /><br /><sub><b>Overview</b> — reach, queue health, next dispatches</sub></td>
<td width="50%"><img src="docs/assets/screenshots/studio-desktop.webp" alt="Content Studio with caption composer, channel picker and a phone preview." /><br /><sub><b>Content Studio</b> — one caption, per-channel overrides</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/assets/screenshots/clipper-studio-desktop.webp" alt="Video clipper with ingest panel, timeline, reframe presets and subtitle styles." /><br /><sub><b>Video Clipper</b> — on-device cutting and MP4 export</sub></td>
<td width="50%"><img src="docs/assets/screenshots/approvals-desktop.webp" alt="Approvals queue listing posts waiting for review." /><br /><sub><b>Approvals</b> — nothing ships without a sign-off</sub></td>
</tr>
</table>

All 34 captures, including mobile views, are in [`docs/assets/screenshots/`](docs/assets/screenshots/).

---

## Technology

| Layer | Choice | Why |
|---|---|---|
| UI | Next.js 15 App Router, React 19, TypeScript 5.7 | Server components for shells, client components for the studio tools |
| Styling | Tailwind CSS 3.4 with a token layer | One dark identity, no per-page colour drift |
| Motion | `motion`, `animejs` | Small, interruptible transitions |
| Charts | `recharts` | Accessible SVG charts |
| API | Express 4 mounted with `serverless-http` | One deployable unit, familiar middleware |
| Database | PostgreSQL via Supabase, 24 tables | Row-level security as the last line of defence |
| Auth | Supabase JWTs in HTTP-only cookies | No token in `localStorage` |
| Secrets at rest | AES-256-GCM for social tokens | Provider tokens are never stored in plain text |
| Video | W3C WebCodecs + `mp4-muxer` (MIT) | Real MP4 export with no server and no GPL |
| Audio | Web Audio API, `OfflineAudioContext` | On-device effects and WAV writing |
| Tests | Jest, Playwright | See [`TESTING_GUIDE.md`](TESTING_GUIDE.md) |

---

## Quick start

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora

npm install
npm --prefix server install

cp .env.example .env.local        # placeholders only, safe to commit nothing
cp server/.env.example server/.env

npm run build                     # builds the API and the web app
npm run dev                       # http://localhost:5173
```

You do **not** need a database to look around. With empty environment values the app opens the demo workspace and marks it as sample data.

To use a real database and real sign-in, follow [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) and [`ENVIRONMENT_CONFIGURATION.md`](ENVIRONMENT_CONFIGURATION.md). Never commit `.env` files.

---

## Documentation

<table>
<tr><td valign="top" width="50%">

**Developers**
- [Architecture](ARCHITECTURE.md)
- [Data flow and privacy](DATA_FLOW.md)
- [API reference](API_REFERENCE.md)
- [Database schema](DATABASE_SCHEMA.md)
- [Authentication](AUTHENTICATION.md)
- [Roles and permissions](RBAC_AND_PERMISSIONS.md)
- [Local development](LOCAL_DEVELOPMENT.md)
- [Environment configuration](ENVIRONMENT_CONFIGURATION.md)
- [Deployment guide](DEPLOYMENT_GUIDE.md)
- [Testing guide](TESTING_GUIDE.md)
- [Troubleshooting](TROUBLESHOOTING.md)
- [Contributing](CONTRIBUTING.md)

</td><td valign="top" width="50%">

**Users**
- [Getting started](docs/user/GETTING_STARTED.md)
- [Create content](docs/user/CREATE_CONTENT.md)
- [Schedule posts](docs/user/SCHEDULE_POSTS.md)
- [Connect social accounts](docs/user/CONNECT_SOCIAL_ACCOUNTS.md)
- [Video clipper](docs/user/VIDEO_CLIPPER.md)
- [Voice studio](docs/user/VOICE_STUDIO.md)
- [Team collaboration](docs/user/TEAM_COLLABORATION.md)
- [Approval workflow](docs/user/APPROVAL_WORKFLOW.md)
- [Analytics and reports](docs/user/ANALYTICS_AND_REPORTS.md)
- [Account security](docs/user/ACCOUNT_SECURITY.md)

**Trust**
- [FAQ](FAQ.md)
- [Security](SECURITY.md)
- [Privacy](PRIVACY.md)
- [Terms](TERMS.md)
- [Third-party processors](THIRD_PARTY_PROCESSORS.md)

</td></tr>
</table>

---

## Licence

Rexora is **proprietary software**. The source is public for review, learning and collaboration requests. It is not open source, and no permission to copy, redistribute or sell is granted.

Runtime dependencies are permissive (MIT, Apache-2.0, ISC). Fonts are SIL OFL 1.1. There is no GPL, LGPL or AGPL code in the production bundle. Every asset is listed in [`ASSET_LICENSES.md`](ASSET_LICENSES.md).

<div align="center">
<sub>Built by the Rexora team. Rexi, Nova, Pixel and Astra are original Rexora characters.</sub>
</div>
