# REXORA — Complete Project History

**Written:** 2026-12-13
**Evidence base:** `git log` (74 commits), `git tag`, the phase reports in `docs/reports/`, `planning/DECISION_LOG.md` (Decisions 001–038) and `planning/EXECUTION_TRACKER.md` (sections 1–21).
**Rule for this page:** every line is something the repository or the log shows. A line that could not be checked says so.

---

## 1. The short version

| Item | Value |
| :-- | :-- |
| First commit | `fc1153e` — 2026-11-09 — `chore: initialize rexora ground state, gsd core v1.20.1, skill intelligence and 16-prompt system` |
| Commits | 74 |
| Tracked files | 1828 |
| Authors | `Yuvraj <yuvraj@rexora.local>` only (single author since Decision 037) |
| Only tag | `rexora-v1.0.0` → `49900da`, 2026-11-10 |
| Checkpoint branch | `release/stable-2026-12-13` |
| Current `main` | `7588341` (2026-12-13) |
| Other remote branches | `dependabot/npm_and_yarn/server/zod-4.6.6`, `fix/netlify-preview-workflow` |
| Public remote | `https://github.com/Pixel-Yuvi/Rexora` (public) |

The project starts as a set of planning and design documents, then becomes a working Next.js 15 application with an Express API and a Supabase schema. It ends this pass as a documented, checked product with eight submission reports and a local AI operating system.

---

## 2. Phase history

The phase names and verification lines come from `.planning/ROADMAP.md` and the phase reports. Where a phase says "verified", the evidence is in `docs/reports/`.

| Phase | What it built | Reported state |
| :-- | :-- | :-- |
| **Ground state** (2026-11-09 → 11-10) | GSD Core v1.20.1, 16 ground-state prompts, product discovery, competitor research, design reverse engineering, brand and design tokens, information architecture, UX specs, React 19 scaffold | Documented in `planning/` and `docs/phase-a` era material |
| **Phase A** — stabilisation and security baseline | Architecture baseline (Next.js 15 + `@rexora/server` Express + Netlify plugin), scheduler RPC and lease reaper fixes, SSR/API security headers, dependency remediation, AI endpoint hardening, FFmpeg licence audit | Completed and verified (`docs/reports/phase-a/`) |
| **Phase B** — real auth, persistence, tenant security | HttpOnly cookie session, Supabase GoTrue and recovery, fail-closed `/api/ready`, PostgreSQL repositories (`profiles`, `workspaces`, `invitations`, `posts`), SQL `008` RLS and triggers, posts and calendar slice | Completed locally; staging migration pending |
| **Phase C** — media, brand voice, approvals, team, activity | SQL `009`, private `rexora-media` bucket with RLS, signed upload and read URLs, member removal, media library, team, approvals, settings and activity pages, sidebar wiring | Completed and verified |
| **Phase D** — connectors, realtime, analytics, clipper, MCP | SQL `010`, YouTube/Instagram/Facebook OAuth and posting paths (live calls need provider credentials), live API wiring for overview, analytics, accounts, chat, notifications and reports, WebCodecs + `mp4-muxer` clipper replacing GPL `@ffmpeg/core`, product MCP at `/api/v1/mcp`, private GitHub push | Completed locally |
| **Phase E** — creative studio, clipper, voice studio | Timeline clipper, Web Audio voice studio with DSP presets and WAV/WebM export, free-default AI creation with opt-in paid assist, motion templates, SQL `011`, `93/93` Jest and `62 passed / 2 skipped` Playwright reported | Completed locally; SQL `011` remote apply pending |

---

## 3. Tooling history (the part that shaped the workflow)

| Date | Change | Record |
| :-- | :-- | :-- |
| 2026-12-08 | Toolchain audit: MCP matrix, OFM smoke tests, Beichen catalogue, T3 Code probe | `docs/toolchain/REXORA_TOOLCHAIN_INVENTORY.md`, `OUR_FREE_MODEL_SETUP_AND_TESTS.md`, `BEICHEN_MODEL_CATALOG.md`, `T3_CODE_SETUP_REPORT.md` |
| 2026-12-12 | `craft-anything` MCP server removed everywhere (the program was gone); replaced by one browser server | Decision 034 |
| 2026-12-12 | One tree, stale worktrees removed, `agent-browser` replaces the Playwright MCP server, in-repo BM25 RAG added | Decision 035, `planning/EXECUTION_TRACKER.md` section 19 |
| 2026-12-13 | RAG keeps itself fresh; factory gate adds submit → second-agent verify → approve | Decision 036, section 20 |
| 2026-12-13 | History rewritten to one author, trailers stripped, `.mailmap` added | Decision 037 |
| 2026-12-13 | AI authorship disclosure, honest `AUTHORS.md`, stable baseline named, checkpoint branch | Decision 038 |
| 2026-12-13 | AI operating system: knowledge retrieval tools, organisation queue, model routing gate, self-test | Decision 039, this pass |

---

## 4. What the 2026-12-13 rewrite removed

Decision 037 rewrote all 68 commits at that time with one author and removed `Co-Authored-By` and "generated with" trailers. The tree hash did not change (`a1eaa2d712585826cfc44bb058199625300b82c5` before and after).

Consequences a reader must know:

1. No commit names the agent or model that helped write it. Per-commit AI attribution is gone.
2. This history therefore cannot state an AI share from the log. `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md` refuses to give a percentage for that reason.
3. A local bundle of the old history exists at `~/rexora-pre-rewrite-2026-12-13.bundle`. It is not in the repository.

---

## 5. Current state at the end of this pass

- `main` = `origin/main` = `7588341` before this pass; this pass adds its own commits on top.
- Checks reported green on `1d1201b`: `tsc --noEmit`, ESLint with `--max-warnings 0`, 17 server suites and 114 tests, production build with 24 routes, `npm audit --omit=dev` clean in root and `server/`.
- Demo: `https://rexora-app.netlify.app` returned 307 to `/app/summit-agency/overview`, which returned 200. The deployed commit is unknown because no Netlify login exists on this machine.
- Not verified: Playwright for the final tree, live OAuth and publishing, live RLS, the Netlify deploy commit, and the Hackatime link on phantom.hackclub.com (needs the owner's login).

---

## 6. Reading order for a new agent

1. `AGENTS.md` sections 0, 7, 9, 10 and 11 — rules, one tree, RAG, factory, organisation.
2. `planning/DECISION_LOG.md` — why the shape is what it is.
3. `planning/EXECUTION_TRACKER.md` — what was done, and the open items.
4. `docs/INDEX.md` — the documentation map.
5. `REXORA_AI_AGENT_INVENTORY.md` and `REXORA_MODEL_ROUTING_GUIDE.md` — who can do what, and at what cost.
