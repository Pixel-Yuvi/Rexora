# REXORA — Project Roadmap

**Project:** REXORA — Sovereign Social Media Operations Platform  
**Repository:** `C:\Users\<user>\Desktop\Project\Rexora` (`main`, HEAD `b12c4f8` — Milestones 0–7 verified locally)  
**Last Verified:** 2026-12-09

---

## Phase Overview

| Phase | Name | Scope | Verified Status |
| :---: | :--- | :--- | :---: |
| **Phase A** | Critical Stabilisation & Security Baseline | Architecture baseline (`Next.js 15` + `@rexora/server` Express + `@netlify/plugin-nextjs`), scheduler RPC & lease reaper fixes, SSR/API security headers, zero-critical dependency remediation, AI endpoint hardening, FFmpeg license audit, repo hygiene. | **Completed (Verified)** |
| **Phase B** | Real Supabase Auth, Persistence & Tenant Security | `HttpOnly` cookie session transport, Supabase GoTrue + recovery auth, fail-closed `isPersistentStoreRequired()` & `/api/ready`, PostgreSQL repository layer (`profiles`, `workspaces`, `invitations`, `posts`), additive SQL `008` RLS/trigger hardening, and Posts/Calendar vertical slice. | **Completed Locally (Verified; Staging Migration Pending)** |
| **Phase C** | Media Storage, Brand Voice, Approvals, Team Removal, Activity & Sidebar Live Wiring | SQL `009` (`workspace_settings.brand_voice`, private `'rexora-media'` bucket & RLS), signed Storage upload/read URLs + DB-first delete, `DELETE /workspaces/:id/members/:memberId`, `useWorkspaceMedia` + Creative handoff + `MediaLibraryPage`, `TeamPage`, `ApprovalsPage`, `SettingsPage`, `ActivityLogPage`, `Sidebar` wiring. | **Completed (Verified)** |
| **Phase D** | Live Social Connectors, Realtime Pages, Analytics, MIT Clipper, MCP & Private GitHub | Persistent `Chat`, `Notifications`, `SocialAccounts`, `Analytics` + SQL `010`; real YouTube/Instagram/Facebook OAuth/posting/analytics connectors (live calls gated on provider creds); `Overview`, `Analytics`, `Accounts`, `Chat`, `Notifications`, `Reports` live API wiring; MIT WebCodecs + `mp4-muxer@5.2.2` replacing GPL `@ffmpeg/core`; Rexora Product MCP `/api/v1/mcp`; invalid-skill cleanup; T3 Code + OFM + Top 20 Skills/MCPs + Blender setup; private GitHub push. | **Completed Locally (Pushed to Private `Pixel-Yuvi/Rexora`)** |
| **Phase E** | Creative Studio, Local Video Clipper, Voice Studio & AI Media Workflows | E1 stale GPL purge & engine decision; E2 WebCodecs + `mp4-muxer` timeline clipper (`-1f/+1f`, Split/Dup/Undo/Redo, `AbortController` cancel, Web Worker RMS); E3 Web Audio multi-track Voice Studio (explicit opt-in mic, silence scan/cut, 6 real DSP presets, 16-bit PCM WAV & WebM export); E4 AI Creation free-default & opt-in Beichen assist; E5 Bang Motion / HyperFrames templates; E6 SQL `011` (`'audio'`, `creative_projects`), Vault retention & Content Studio audio preview; E7 `93/93` Jest & `62/64` (`2` mobile skips) Playwright verification. | **Completed Locally (Verified; SQL `011` Remote Apply Pending)** |
| **Phase F** | AI Engineering Operating System | Local RAG with source metadata, incremental rebuild and secret exclusion; CEO/worker task queue with write-scope conflicts, structured handoffs and independent review; model routing with a paid gate; 24 MCP tools; 11 operating-system documents; 26 behaviour checks; one pilot task run through the queue. | **Completed and Verified Locally (2026-12-13)** |
