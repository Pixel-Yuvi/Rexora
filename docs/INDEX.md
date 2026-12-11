# REXORA — Documentation Hub & Index

> Centralized technical index organizing architecture specifications, Supabase RLS & ASVS security matrices, integration runbooks, developer toolchain setup, and verified milestone execution reports (Phases A–E).

---

## Quick Navigation

| Category | Scope | Directory |
|---|---|---|
| **Phase E Creative Studio Deliverables** | Video Clipper (WebCodecs MIT), Voice Studio, AI Media, Media Vault, License & Perf Reports | [`docs/reports/phase-e/`](./reports/phase-e/) |
| **System Architecture & Design** | Next.js 15 App Router, `@rexora/server` Express API, Database Schema, Sovereign Dark Bento UI | [`docs/architecture/`](./architecture/) |
| **Security & Compliance** | ASVS Verification Matrix, OAuth PKCE, Secrets Management, RLS & License Audits | [`docs/security/`](./security/) |
| **Social Connectors & Operations** | YouTube, Instagram, Facebook APIs, Publishing Scheduler, Netlify & Production Runbooks | [`docs/integrations/`](./integrations/) |
| **AI Agents & Toolchain** | Gravitas Core, GSD Core, T3 Code, Our Free Model, Beichen, Top 20 Skills & MCP Collection | [`docs/toolchain/`](./toolchain/) |
| **Historical Phase A–B & QA Logs** | Initial Stabilisation, Persistence Vertical Slice, Playwright & Visual QA | [`docs/reports/`](./reports/) |

---

## 1. Phase E — Creative Studio & Local Media Reports

- [CREATIVE_STUDIO_EXECUTION_REPORT.md](./reports/phase-e/CREATIVE_STUDIO_EXECUTION_REPORT.md) — End-to-end Phase E acceptance matrix, skills, agents, MCPs, and repo ledger
- [CREATIVE_STUDIO_VERIFICATION_REPORT.md](./reports/phase-e/CREATIVE_STUDIO_VERIFICATION_REPORT.md) — Verified telemetry (`93/93` Jest, `62 passed / 2 skipped` Playwright, `typecheck`, `lint`, `build`, `gravitas doctor`)
- [CREATIVE_STUDIO_PERFORMANCE_REPORT.md](./reports/phase-e/CREATIVE_STUDIO_PERFORMANCE_REPORT.md) — Production Chrome runtime timings, WebCodecs MP4 / WAV sizes & heap profile (`1.42 kB` route chunk)
- [CREATIVE_STUDIO_LICENSE_REPORT.md](./reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md) — Zero GPL/AGPL dependency verification (`mp4-muxer@5.2.2` MIT, OFL fonts)
- [CREATIVE_STUDIO_REFERENCE_INVENTORY.md](./reports/phase-e/CREATIVE_STUDIO_REFERENCE_INVENTORY.md) — Reference repository & skill license boundary audit
- [REXORA_FFMPEG_ENGINE_DECISION.md](./reports/phase-e/REXORA_FFMPEG_ENGINE_DECISION.md) — Architecture decision comparing Mode A WebCodecs vs local FFmpeg & LGPL WASM
- [VIDEO_CLIPPER_IMPLEMENTATION_REPORT.md](./reports/phase-e/VIDEO_CLIPPER_IMPLEMENTATION_REPORT.md) — Local timeline clipper (`-1f/+1f`, Split/Duplicate/Undo/Redo, Web Worker RMS, `.mp4`/`.ass`/`.srt`/`.vtt`)
- [VOICE_STUDIO_IMPLEMENTATION_REPORT.md](./reports/phase-e/VOICE_STUDIO_IMPLEMENTATION_REPORT.md) — Multi-track recorder, silence scan/removal, 6 Web Audio DSP presets & 16-bit PCM WAV export
- [AI_MEDIA_CAPABILITIES_REPORT.md](./reports/phase-e/AI_MEDIA_CAPABILITIES_REPORT.md) — Free-default AI Creation routes, filler scanner & explicit opt-in Beichen guards
- [MEDIA_LIBRARY_INTEGRATION_REPORT.md](./reports/phase-e/MEDIA_LIBRARY_INTEGRATION_REPORT.md) — SQL `011` (`'audio'`, `creative_projects` RLS), Media Vault filters & Content Studio handoff

---

## 2. Core Architecture & Design System

- [ARCHITECTURE.md](./architecture/ARCHITECTURE.md) • [BACKEND_ARCHITECTURE.md](./architecture/BACKEND_ARCHITECTURE.md) • [FRONTEND_ARCHITECTURE.md](./architecture/FRONTEND_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./architecture/DATABASE_SCHEMA.md) • [DATABASE_MIGRATIONS.md](./architecture/DATABASE_MIGRATIONS.md)
- [API_REFERENCE.md](./architecture/API_REFERENCE.md) • [ANALYTICS_ARCHITECTURE.md](./architecture/ANALYTICS_ARCHITECTURE.md) • [REALTIME_ARCHITECTURE.md](./architecture/REALTIME_ARCHITECTURE.md)
- [DESIGN_SYSTEM.md](./architecture/DESIGN_SYSTEM.md) • [DESIGN_DIRECTION.md](./architecture/DESIGN_DIRECTION.md) • [COMPETITOR_UI_RESEARCH.md](./architecture/COMPETITOR_UI_RESEARCH.md)

---

## 3. Security, Governance & Toolchain Setup

- **Root Governance:** [AGENTS.md](../AGENTS.md) • [PROJECT.md](../PROJECT.md) • [PROJECT_RULES.md](../PROJECT_RULES.md) • [SECURITY_POLICY.md](../SECURITY_POLICY.md) • [ASSET_LICENSES.md](../ASSET_LICENSES.md) • [LEGAL.md](../LEGAL.md)
- **Security Audits:** [ASVS_VERIFICATION_MATRIX.md](./security/ASVS_VERIFICATION_MATRIX.md) • [OAUTH_SECURITY.md](./security/OAUTH_SECURITY.md) • [SECRETS_MANAGEMENT.md](./security/SECRETS_MANAGEMENT.md) • [OPEN_SOURCE_LICENSE_AUDIT.md](./security/OPEN_SOURCE_LICENSE_AUDIT.md) • [Cloudflare Security Assessment](./audits/CLOUDFLARE_SECURITY_AUDIT.md)
- **Toolchain & AI Setup:** [T3_CODE_AGENT_SETUP.md](./toolchain/T3_CODE_AGENT_SETUP.md) • [OUR_FREE_MODEL_SETUP_AND_TESTS.md](./toolchain/OUR_FREE_MODEL_SETUP_AND_TESTS.md) • [BEICHEN_PROVIDER_SETUP.md](./toolchain/BEICHEN_PROVIDER_SETUP.md) • [REXORA_TOP_20_SKILLS.md](./toolchain/REXORA_TOP_20_SKILLS.md) • [REXORA_MCP_TOOL_COLLECTION.md](./toolchain/REXORA_MCP_TOOL_COLLECTION.md) • [REXORA_BLENDER_AGENT_SETUP.md](./toolchain/REXORA_BLENDER_AGENT_SETUP.md)

---

## 4. Integrations, Operations & Milestones

- **Social & Publishing:** [YOUTUBE_INTEGRATION.md](./integrations/YOUTUBE_INTEGRATION.md) • [INSTAGRAM_INTEGRATION.md](./integrations/INSTAGRAM_INTEGRATION.md) • [FACEBOOK_INTEGRATION.md](./integrations/FACEBOOK_INTEGRATION.md) • [PUBLISHING_ENGINE.md](./integrations/PUBLISHING_ENGINE.md) • [BACKGROUND_JOBS.md](./integrations/BACKGROUND_JOBS.md)
- **Operations & Deployment:** [NETLIFY_DEPLOYMENT.md](./integrations/NETLIFY_DEPLOYMENT.md) • [CI_CD_DOCUMENTATION.md](./integrations/CI_CD_DOCUMENTATION.md) • [OPERATIONS_RUNBOOK.md](./integrations/OPERATIONS_RUNBOOK.md)
- **Milestone Archives:** [`docs/reports/phase-a/`](./reports/phase-a/) • [`docs/reports/phase-b/`](./reports/phase-b/) • [`docs/reports/milestones/`](./reports/milestones/)
