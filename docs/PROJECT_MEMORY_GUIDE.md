# Rexora — Consolidated Project Overview & Agent Guide

> Compact, AI-and-human readable reference preserving architecture, security controls, current feature boundaries, and agent OS workflows.

---

## 1. Product & Architecture Summary

- **Stack:** Next.js 15 App Router + React 19 + Tailwind CSS (`src/`), Express + TypeScript REST API (`/api/v1/*`, `server/src/`), Supabase Auth & PostgreSQL Row-Level Security (`supabase/migrations/`), Netlify serverless bridge (`src/app/api/[[...slug]]/route.ts`).
- **Multi-Page Website (`src/app/(marketing)/`):**
  - `/` — Sovereign dark hero with kinetic preview, local promo video (`/rexora-promo.mp4`), real product frames, and channel status matrix.
  - `/features` — Workspace modules overview (Content Studio, Calendar, Media Library, Approvals, Team RBAC, Chat, Analytics, Activity).
  - `/studio` — Browser-native WebCodecs + `mp4-muxer` video clipper & Voice Studio showcase (`/rexora-motion.webm`).
  - `/pricing` — Sandbox, Agency Team, and Self-Hosted tiers.
  - `/security` — PostgreSQL RLS, JWT separation, AES-256-GCM envelopes, 2FA, and CSRF architecture.
- **Workspace App (`src/app/app/[workspaceSlug]/*`):** 18 workspace-scoped routes protected by auth & role middleware (`owner`, `admin`, `editor`, `analyst`, `viewer`).

---

## 2. Implementation Status & Honest Boundaries

- **Verified working locally:**
  - Multi-page website & workspace UI themes (Luxury Noir, Dark, AMOLED, Light).
  - Express API (`POST /api/v1/*`), JWT cookies, TOTP 2FA (`challenge`/`verify`/`disable`), CSRF (`rexora_csrf_token` / `X-CSRF-Token`), RBAC, workspace isolation, and RFC 7807 `application/problem+json` error responses.
  - Browser-native Creative Studio Video Clipper (`WebCodecs` + `mp4-muxer`) and Voice Studio audio processing (no GPL server dependencies).
  - Keyless `/api/v1/ai/free-agent` with deterministic offline fallback (`free_agent_fallback`) and optional `OFM_BASE_URL` / `BEICHEN_BASE_URL` opt-in.
- **Awaiting live credentials / unconfigured externally:**
  - Live Supabase multi-tenant Postgres RLS execution (runs against in-memory/sandbox repository when `SUPABASE_URL`/`SERVICE_ROLE_KEY` are unset).
  - **YouTube, Instagram, Facebook OAuth & publishing:** Connector architecture, PKCE state, and `AES-256-GCM` token encryption exist; HTTP transport fails honestly with `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` when `REXORA_ALLOW_SIMULATED_PROVIDER` is unset.
  - **TikTok, X, Twitch, LinkedIn:** Not yet implemented (`Planned`).

---

## 3. Security Controls Implemented

- **Owner bootstrap protection:** Prevents arbitrary authenticated users from self-promoting to workspace owner.
- **Two-factor authentication:** Requires primary credential verification + short-lived signed pending challenge token (`aud: rexora-2fa`) before issuing session tokens; enforced across sign-in flows.
- **Token separation & revocation:** Distinct HS256 secrets/audiences for access (`authenticated`) vs refresh (`rexora-refresh`), plus JTI + session-epoch revocation on sign-out.
- **Media & chat boundaries:** Confirm-upload enforces workspace + folder namespace (`root` default); former/non-members are blocked from private chat channels and storage deletion.
- **Secret hygiene:** `.env` files are gitignored; zero API keys or service-role tokens committed.

---

## 4. Universal Agent OS, Skills & MCP Workflow

- **Kept agents:** OpenCode, Google Antigravity and Freebuff. Other AI agents, tools, CLIs and MCP servers were removed from this PC and project.
- **One Universal Skills Store:** `C:\Users\Yuvraj\.agents\skills\`
  - The kept agents (`~/.config/opencode/skills`, `~/.gemini/skills`, `~/.freebuff/skills`) and repo `.agents/skills` resolve to this single store via directory junctions.
- **MCP Servers:** none are configured. All kept-agent MCP configs are empty.
- **CLI-only agent tools:** org queue (`npm run org`), factory gate (`npm run factory:submit`, `factory:verify`, `factory:status`), and model routing (`npm run models`). They have no MCP server and no RAG index. Use fast file search (editor search, `code_search`) instead of RAG.
- **Verification commands:**
  - Client: `npm run typecheck`, `npm run lint`, `npx next build`
  - Server: `npm --prefix server run typecheck`, `npm --prefix server run build`, `npm --prefix server test`
  - Agent OS: `npm run ai-os:verify`, `npm run agents:sync:check`
