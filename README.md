<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/assets/branding/rexora-logo-horizontal.svg">
  <img src="public/assets/branding/rexora-logo-horizontal.svg" alt="REXORA Logo" width="380" />
</picture>

<br />
<br />

# REXORA

### **The Sovereign Social Media Operations Platform & Local Creative Studio**

*Next-generation multi-tenant social management, hardware-accelerated WebCodecs video clipping, browser-native multi-track voice DSP, and unified cross-network publishing.*

<br />

[![Next.js](https://img.shields.io/badge/Next.js-15.5.29-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

[![WebCodecs](https://img.shields.io/badge/Video%20Engine-WebCodecs%20%2B%20mp4--muxer%20(MIT)-23C7AD?style=for-the-badge)](docs/reports/phase-e/REXORA_FFMPEG_ENGINE_DECISION.md)
[![Audio DSP](https://img.shields.io/badge/Audio%20Studio-Web%20Audio%2016--bit%20PCM-10B981?style=for-the-badge)](docs/reports/phase-e/VOICE_STUDIO_IMPLEMENTATION_REPORT.md)
[![E2E Tests](https://img.shields.io/badge/Playwright%20E2E-62%20Passed%20%2F%200%20Failed-success?style=for-the-badge&logo=playwright&logoColor=white)](docs/reports/phase-e/CREATIVE_STUDIO_VERIFICATION_REPORT.md)
[![Unit Tests](https://img.shields.io/badge/Jest%20Backend-93%2F93%20Passed-success?style=for-the-badge&logo=jest&logoColor=white)](docs/reports/phase-e/CREATIVE_STUDIO_VERIFICATION_REPORT.md)
[![Security](https://img.shields.io/badge/Security-ASVS%20L2%20Hardened-DC2626?style=for-the-badge&logo=shield&logoColor=white)](docs/security/ASVS_VERIFICATION_MATRIX.md)
[![Zero GPL](https://img.shields.io/badge/Licensing-100%25%20Permissive%20MIT%2FOFL-blue?style=for-the-badge)](docs/reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md)

<br />

<p align="center">
  <a href="#-live-showcase-walkthrough"><strong>Live Showcase</strong></a> •
  <a href="#-key-features"><strong>Key Features</strong></a> •
  <a href="#-creative-motion-studio--voice-studio"><strong>Creative Studio</strong></a> •
  <a href="#-system-architecture"><strong>Architecture</strong></a> •
  <a href="#-quick-start"><strong>Quick Start</strong></a> •
  <a href="#-documentation-hub"><strong>Documentation Hub</strong></a> •
  <a href="#-verification--telemetry"><strong>Verification Telemetry</strong></a>
</p>

<br />

<img src="public/assets/promo/rexora-hero-animated.gif" alt="Rexora Animated Hero Banner" width="100%" style="border-radius: 16px; border: 1px solid #1E293B;" />

</div>

---

## ⚡ Highlights at a Glance

- **Hardware-Accelerated WebCodecs Auto-Clipper:** Zero-GPL browser video engine using W3C `VideoEncoder`, `AudioEncoder`, and `mp4-muxer@5.2.2` (MIT). Cuts, reframes, burns kinetic chasing subtitles, and exports true H.264/AAC MP4s in seconds without external cloud dependencies.
- **Studio-Grade Web Audio Voice Suite:** Multi-track timeline (`Main Voice`, `Voice Layer`, `Music`, `SFX`) with live oscilloscope canvas, silence detection & removal, 6 `OfflineAudioContext` Biquad/Compressor DSP presets, and pure TypeScript 16-bit PCM `.wav` export.
- **Sovereign Multi-Tenant Workspace Security:** Granular 5-tier RBAC (`Owner`, `Admin`, `Editor`, `Analyst`, `Viewer`), row-level security across 24 PostgreSQL tables, tamper-proof AES-256-GCM OAuth token encryption, and `HttpOnly` cookie session isolation.
- **Unified Social Dispatch & Keyset Scheduler:** Resumable YouTube upload protocol, Instagram 3-step media container publishing, Facebook Page feed posting, and `FOR UPDATE SKIP LOCKED` PostgreSQL background queue with automatic stuck-job reaping.
- **Consent-First Media Vault:** Isolated workspace asset storage (`images`, `videos`, `audio`) with client-side sandbox isolation, signed upload URLs, and seamless handoff into Content Studio and live mobile phone preview simulator.
- **Zero Copyleft Runtime Guarantees:** 100% permissive stack (MIT, Apache-2.0, OFL 1.1 fonts). Completely purged of GPL/AGPL runtime dependencies.

---

## 🎬 Live Showcase Walkthrough

The following automated recording demonstrates Rexora's core operations flow—from the Operations Cockpit to the WebCodecs Video Clipper, Voice Studio waveform editing, and AMOLED Governance:

<div align="center">
  <img src="public/assets/promo/rexora-showcase.gif" alt="Rexora Animated Walkthrough" width="100%" style="border-radius: 16px; border: 1px solid #1E293B; box-shadow: 0 20px 40px rgba(0,0,0,0.6);" />
</div>

---

## 💎 Visual Feature Tour

<div align="center">

### 1. Operations Cockpit & Multi-Tenant Bento
*Unified real-time analytics, audience trajectory charts, dispatch health, and instant short creation.*

<img src="public/assets/promo/01-dark-overview.png" alt="Operations Cockpit" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

---

### 2. Creative Motion Studio & Local AI Auto-Clipper
*100ms speech-boundary detection, zoomable audio envelope waveform, frame stepping (`-1f/+1f`), split/duplicate/reorder/undo-redo, OFL subtitle chasing, and hardware WebCodecs MP4 compilation.*

<img src="public/assets/promo/19-creative-studio-clipper.png" alt="Creative Studio Clipper" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

---

### 3. Multi-Track Voice Studio & Web Audio DSP
*Explicit opt-in microphone recorder, live oscilloscope meter, non-destructive silence detection & removal, 6 real Biquad/Compressor audio presets, and 16-bit PCM WAV / WebM export.*

<img src="public/assets/promo/20-voice-studio-waveform.png" alt="Voice Studio Waveform" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

---

### 4. Content Studio & Live Mobile Device Simulator
*Cross-platform authoring with per-channel caption overrides, AI hook drafting, hashtag bundles, and real-time 9:16 Reel / 1:1 Feed / Shorts interactive phone simulators.*

<img src="public/assets/promo/05-content-studio.png" alt="Content Studio" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

---

### 5. Cross-Network Analytics Intelligence
*Comprehensive rolling reach velocity, engagement rates, follower distributions, and publication heatmaps across YouTube, Instagram, and Facebook.*

<img src="public/assets/promo/03-analytics.png" alt="Analytics Intelligence" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

---

### 6. Workspace Governance & AMOLED Theme Engine
*True-black OLED `#000000` surface polarity, green-to-red aura effects, 5 granular permission tiers, and 2FA security enforcement.*

<img src="public/assets/promo/17-amoled-green-red-theme.png" alt="AMOLED Theme Engine" width="100%" style="border-radius: 12px; border: 1px solid #1E293B; margin-bottom: 24px;" />

</div>

---

## 🛠️ Key Features

### 🎞️ Creative Motion Studio & Local Video Clipper
- **Local Ingest & Safety Ceilings:** Supports `.mp4`, `.mov`, `.webm`, and `.m4v` up to `500 MB` per file with drag-and-drop, multi-file batch queues, and synthetic test video generation.
- **Web Worker Audio Analysis:** Off-main-thread 100ms RMS speech envelope extraction via [`mediaAnalyzer.worker.ts`](src/workers/mediaAnalyzer.worker.ts) with zero UI lag.
- **Interactive Multi-Segment Timeline:** Playhead scrubbing, frame stepping (`-1f`/`+1f` at 24fps), non-destructive Trim, Split at Playhead, Duplicate, Reorder, and 15-level Undo/Redo stacks.
- **6 Social Framing Formats:** `9:16 Smart Crop`, `9:16 Blur Stack`, `9:16 Split Reaction`, `4:5 Feed Portrait`, `1:1 Square`, and `16:9 Landscape` with center/left/right focal bias.
- **Kinetic Subtitle Chasing Engine:** 6 dynamic animation modes (`sweep`, `bounce-word`, `pill-highlight`, `glow-fade`, `karaoke-lead`, `underline-slide`) using self-hosted OFL fonts with `.ASS`, `.SRT`, and `.WebVTT` export.
- **W3C WebCodecs MP4 Muxing:** Direct browser GPU compilation into clean H.264/AAC MP4 containers (`mp4-muxer@5.2.2`, MIT) with `AbortController` cancellation, retry loops, and direct Media Library save.

### 🎙️ Multi-Track Voice Studio
- **Consent-First Recording:** Explicit click-to-record only (`Permissions-Policy: microphone=(self)`); zero background listening, zero auto-prompts.
- **Device Management & Live Oscilloscope:** Select input hardware, inspect permission state, and view real-time `AnalyserNode` input meters.
- **Non-Destructive Audio Operations:** Import `.wav`, `.webm`, `.mp3`, `.m4a`, and `.ogg`; perform Trim, Split at Playhead, Middle Selection Cut, and automated Silence Gap Detection (`-38 dB`, `0.35s` threshold) with 1-click silence removal.
- **6 Studio DSP Presets:** `Clean Narration`, `Podcast Voice`, `Presentation`, `Social Video Voiceover`, `Tutorial Voiceover`, and `Interview Editing` powered by real `OfflineAudioContext` Biquad Filter & Dynamics Compressor graphs.
- **Dual Export Formats:** Pure TypeScript 16-bit PCM RIFF `.wav` (`44.1 kHz` / `48 kHz`, Mono/Stereo) and browser `MediaRecorder` `.webm` Opus.

### 🤖 AI Media & Creation Workflows
- **Free Default Routing:** `/api/v1/ai/creative-assist` defaults strictly to offline deterministic analysis or local Our Free Model (`OFM_BASE_URL`), protecting users from unexpected billing.
- **Explicit Beichen Opt-In:** Secure opt-in for Beichen API (`deepseek-v4.1-flash`, `deepseek-v4-pro`) that fails with `400 BEICHEN_UNCONFIGURED` when credentials are unset—never silently falling back to paid clouds.
- **Speech-to-Text & Filler Cleaner:** Browser `SpeechRecognition` dictation, transcript import (`.srt`, `.vtt`, `.txt`), and 1-click filler-word detection (`um`, `uh`, `er`, `you know`, `basically`).
- **Studio Interop:** 1-click script handoff directly into Video Clipper captions or the Voice Studio teleprompter.

### 🏢 Enterprise Multi-Tenant Core & Security
- **Strict Role-Based Access Control:** `Owner`, `Admin`, `Editor`, `Analyst`, and `Viewer` roles enforced across frontend navigation, Express controllers, and PostgreSQL RLS.
- **Encrypted Social OAuth:** AES-256-GCM token storage with cryptographic state validation and SHA-256 PKCE challenges.
- **Fail-Closed Persistence:** Production mode requires live Supabase credentials; mock fallbacks are strictly isolated to the client-side Demo Sandbox.
- **Full Observability:** Structured JSON logging with request correlation IDs, duration tracking, and ASVS L2 security headers.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
  subgraph Client ["Client Layer (Next.js 15 + React 19)"]
    App["App Router Pages\n(/app/[slug]/*)"]
    Composer["Content Studio\n+ Device Simulator"]
    Clipper["Local Auto-Clipper\n(WebCodecs + Canvas2D)"]
    Voice["Voice Studio\n(Web Audio DSP + WAV)"]
    Worker["mediaAnalyzer.worker.ts\n(100ms RMS Worker)"]
    Muxer["mp4-muxer (MIT)\nH.264 / AAC Container"]
  end

  subgraph EdgeAPI ["Server Layer (@rexora/server Express API)"]
    AuthMW["Auth & RBAC Middleware\n(HttpOnly JWT / Capabilities)"]
    MediaCtrl["Media Controller\n(Signed URLs / Traversal Guard)"]
    CreativeCtrl["Creative Project Controller\n(/api/v1/creative/projects)"]
    AICtrl["AI Assistant Controller\n(Free OFM / Beichen Opt-In)"]
    SocialCtrl["Social Connectors\n(YT / IG / FB APIs)"]
    SchedCtrl["Publishing Engine\n(SKIP LOCKED Concurrency)"]
  end

  subgraph Storage ["Persistence & External Services"]
    SupaDB[(Supabase PostgreSQL\n24 Tables + RLS Policies)]
    SupaBucket[(Private Storage Bucket\n'rexora-media')]
    OFMGateway["Our Free Model / AI Council\n(Local Port 18900)"]
    BeichenAPI["Beichen API\n(deepseek-v4-pro Opt-In)"]
    SocialAPIs["Social Platforms\n(YouTube / Instagram / Facebook)"]
  end

  App --> AuthMW
  Composer --> MediaCtrl
  Clipper <--> Worker
  Clipper --> Muxer
  Voice --> MediaCtrl
  Clipper --> MediaCtrl

  AuthMW --> SupaDB
  MediaCtrl --> SupaBucket
  MediaCtrl --> SupaDB
  CreativeCtrl --> SupaDB
  AICtrl --> OFMGateway
  AICtrl -.->|Explicit Opt-In| BeichenAPI
  SocialCtrl --> SocialAPIs
  SchedCtrl --> SupaDB
  SchedCtrl --> SocialAPIs
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js:** `v20.x` or `v22.x` (LTS recommended)
- **Package Manager:** `npm` (v10+)
- **Operating System:** Windows, macOS, or Linux

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora

# Install root frontend dependencies
npm install

# Install server backend dependencies
npm --prefix server install
```

### 2. Configure Environment Variables

Copy the example environment files:

```bash
# Frontend environment
cp .env.example .env

# Backend server environment
cp server/.env.example server/.env
```

Key configuration variables:

| Variable | Scope | Description | Default / Example |
|---|---|---|---|
| `PORT` | Backend | Express HTTP server port | `4000` |
| `NODE_ENV` | Both | Environment mode (`development` / `production`) | `development` |
| `SUPABASE_URL` | Both | Supabase project endpoint | `https://xyz.supabase.co` |
| `SUPABASE_ANON_KEY` | Both | Public anon key for client auth | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend | High-privilege key for RLS bypass operations | `eyJhbGciOi...` |
| `SUPABASE_JWT_SECRET` | Backend | 32+ character JWT signing secret | `your-supabase-jwt-secret-32-chars-min` |
| `TOKEN_ENCRYPTION_KEY` | Backend | 32-byte (64 hex char) AES-256-GCM secret | `0123456789abcdef...` |
| `OFM_BASE_URL` | Backend | Our Free Model / local AI forwarder URL | `http://127.0.0.1:18900/v1` |
| `BEICHEN_API_KEY` | Backend | Optional Beichen API key for DeepSeek models | `sk-bc-...` |

### 3. Launch Development Environment

Run both frontend and backend concurrently:

```bash
# Terminal 1: Backend Express Server (Port 4000)
npm run start:backend

# Terminal 2: Frontend Next.js Dev Server (Port 5173 / 3000)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Click **Explore Demo Sandbox** to explore all features instantly without requiring live credentials.

---

## 🧪 Testing & Verification

Rexora is verified through an exhaustive test harness covering unit, integration, accessibility, and end-to-end browser workflows:

```bash
# Run all server Jest test suites (14 suites, 93 tests)
npm --prefix server test -- --runInBand

# Run TypeScript compiler checks
npm run typecheck
npm --prefix server run typecheck

# Run ESLint with zero-warning threshold
npm run lint

# Build full production bundles (backend + frontend)
npm run build

# Run Playwright full browser suite (Desktop Chrome + Mobile Viewport)
npx playwright test --reporter=list

# Verify Gravitas governance invariants
python .agents/skills/gravitas/scripts/doctor.py
```

### Exact Observed Telemetry

```text
================================================================================
Test Suite                   Total      Passed     Skipped    Failed    Status
--------------------------------------------------------------------------------
Backend Jest Suites             14          14           0         0      PASS
Backend Unit Tests              93          93           0         0      PASS
Playwright E2E Tests            64          62           2*        0      PASS
TypeScript (Root + Server)     N/A       Clean           0         0      PASS
ESLint (--max-warnings 0)      N/A       Clean           0         0      PASS
Production Next.js Build        23 Routes Built          0         0      PASS
Gravitas Governance Doctor     N/A       Valid           0         0      PASS
================================================================================
*Note: 2 skipped tests are intentional mobile viewport skips (physical Meta+K shortcut
and mobile software codec WebCodecs constraint; both verified 100% on Desktop Chrome).
```

---

## 📂 Documentation Hub

All technical specifications, design tokens, security audits, and phase execution reports are organized in the [`docs/`](docs/) directory:

- 📖 **[Master Documentation Hub (docs/INDEX.md)](docs/INDEX.md)** — Complete clickable index of all 160+ project documents.
- 🎨 **[Phase E Creative Studio Deliverables](docs/reports/phase-e/)**
  - [Creative Studio Execution Report](docs/reports/phase-e/CREATIVE_STUDIO_EXECUTION_REPORT.md)
  - [Verification & Telemetry Report](docs/reports/phase-e/CREATIVE_STUDIO_VERIFICATION_REPORT.md)
  - [Performance & Heap Benchmarks](docs/reports/phase-e/CREATIVE_STUDIO_PERFORMANCE_REPORT.md)
  - [License & Reference Repositories](docs/reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md)
  - [Video Clipper Technical Spec](docs/reports/phase-e/VIDEO_CLIPPER_IMPLEMENTATION_REPORT.md)
  - [Voice Studio Audio DSP Spec](docs/reports/phase-e/VOICE_STUDIO_IMPLEMENTATION_REPORT.md)
  - [AI Media Capabilities Report](docs/reports/phase-e/AI_MEDIA_CAPABILITIES_REPORT.md)
  - [Media Library Integration Matrix](docs/reports/phase-e/MEDIA_LIBRARY_INTEGRATION_REPORT.md)
- 🏗️ **[System Architecture (docs/architecture/)](docs/architecture/)** — Backend, Frontend, Database, Realtime, and Mobile architectures.
- 🔒 **[Security & Governance (docs/security/)](docs/security/)** — ASVS matrix, OAuth security, secrets policy, and RLS audits.
- 🌐 **[Integrations & Runbooks (docs/integrations/)](docs/integrations/)** — Social platforms, scheduler queue, and deployment runbooks.
- 🧰 **[Toolchain & AI Setup (docs/toolchain/)](docs/toolchain/)** — T3 Code, Our Free Model, Beichen, and Top 20 skills.

---

## ⚖️ License & Provenance

- **Application Code:** Rexora is proprietary sovereign software developed for high-performance social operations.
- **Video Processing Engine:** Built with W3C WebCodecs and [`mp4-muxer`](https://github.com/Kagami/mp4-muxer) under the **MIT License**.
- **Audio Processing Engine:** Original Rexora Web Audio DSP and 16-bit PCM RIFF WAV writer (**MIT Compatible**).
- **Typography:** Self-hosted open fonts under the **SIL Open Font License (OFL 1.1)** (`Montserrat`, `Anton`, `Bebas Neue`, `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, `Oswald`).
- **Copyleft Boundary Enforcement:** Verified **zero** GPL, LGPL, or AGPL dependencies are bundled in production distributions.

---

<div align="center">
  <sub>Engineered with precision for creators, agencies, and autonomous teams. Built with Next.js 15, Express, Supabase & WebCodecs.</sub>
</div>
