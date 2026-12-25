# Freebuff baseline report — 2026-12-25

**Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`https://github.com/Pixel-Yuvi/Rexora`)
**Branch:** `main` at `b60a475` (1 commit ahead of `origin/main` `7f5deff`, 0 behind)
**Worktrees:** 1. **Stash:** empty. **Tags:** `rexora-submitted-baseline`, `rexora-v1.0.0`.
**Purpose:** verified starting point before any redesign or engineering work.

> This report was written while another agent (Antigravity) was editing shared files in the same working tree (latest edit seen at 12:57 IST). My checks below ran at about 12:55 IST, before those edits. Nothing was committed, pushed, or deployed.

---

## 1. Checks I ran

| Check | Command | Result | Label |
| :--- | :--- | :--- | :--- |
| Root typecheck | `npm run typecheck` | exit `0` | VERIFIED FACT (12:55 IST) |
| Root lint | `npm run lint` (`--max-warnings 0`) | exit `0` | VERIFIED FACT (12:55 IST) |
| Server typecheck | `npm --prefix server run typecheck` | exit `0` | VERIFIED FACT (12:55 IST) |
| Server tests | `npm --prefix server test` | `20/20` suites, `158/158` tests passed | VERIFIED FACT (12:55 IST) |
| Env files | `ls .env* server/.env*` | only `.env.example`, `server/.env.example` | VERIFIED FACT |
| Dev server on 5173 | `netstat` | nothing listening at check time | VERIFIED FACT |
| Production build | not run by me in this session | `UNVERIFIED` (Antigravity reports exit 0 before its edits) |

Because Antigravity changed files after the test run, these checks must be rerun once the tree stops changing.

## 2. Tools I verified on this PC

- Node `v26.12.1`, npm `12.2.3`, git `2.56.0.windows.2`, gh `2.108.0`
- Local binaries: `tsc` `5.9.3`, `eslint` `v9.39.5`, `next` `v15.5.29`, `playwright` `1.65.0`
- Python `3.15.3`
- `ffmpeg`: **not installed** (so native FFmpeg clipper work is `BLOCKED`)
- Stack from `package.json`: Express API in `server/`, React 19, Next.js 15.5, Tailwind 3.4, Supabase Postgres migrations in `supabase/migrations/`.

## 3. What exists and what I verified

- **Pages:** 32 route files under `src/app/**/page.tsx` (10 marketing, 18 workspace under `/app/[workspaceSlug]/*`, plus login, auth callback, demo, pending approval, 402).
- **API:** 86 endpoints across 14 route files (`server/src/routes/*.ts`), 13 controllers.
- **Database:** 28 `CREATE TABLE` statements across 12 migrations. No live database credentials here, so remote state is `BLOCKED`.
- **Server tests:** 20 suites / 158 tests, all passing at 12:55 IST.
- **Browser specs:** 10 files in `e2e/`. Not run by me.
- **Auth code:**
  - Server routes exist for sign-up, sign-in, refresh, sign-out, 2FA challenge, magic link, password reset/update, Google/GitHub OAuth, Supabase session, profile read/update, account deletion (`server/src/routes/authRoutes.ts`).
  - Client has Sign In / Sign Up / Magic Link / Reset tabs in `src/features/auth/LoginPage.tsx`, plus a sandbox entry.
  - `PATCH /api/v1/auth/profile` accepts `fullName`, `avatarUrl`, `timezone`, `preferredTheme`, `uiPreferences`.
  - **Defect (verified by grep):** `preferredTheme` allows only `dark | light | system` (`server/src/routes/authRoutes.ts:67`) and `profiles.preferred_theme` CHECK allows only `dark, light, system` (`supabase/migrations/20261110000001_core_schema.sql:29`), while the UI also offers `luxury` and `amoled`.
  - Live sign-up cannot work without Supabase values; none are present (`BLOCKED`).
- **Pricing:** `src/app/(marketing)/pricing/page.tsx` states that no hosted billing is active and no checkout exists. My search found no Stripe or subscription code in `src/` or `server/src/`.
- **Pixel water logo and character customization:** present in the working tree from my 24 Dec work (`PixelRexoraLogo.tsx`, `CharacterAvatar.tsx`, `CharacterProfileCard.tsx`, `character-avatars.ts`). Profile data is stored in browser `localStorage` only (`rexora_character_profiles_v1`), not in the backend.
- **Billing (Stripe):** absent. `UNVERIFIED / NOT PRESENT`.

## 4. Confirmed defects and gaps (checked myself)

| Item | Evidence | Label |
| :--- | :--- | :--- |
| AI assistant sends drafts to unauthenticated `https://api.kilo.ai/api/gateway/chat/completions` (lane `kilo_free_live`) | `server/src/services/aiAssistantService.ts:199` | VERIFIED FACT (line found by search; full behavior not re-traced) |
| Instagram and Facebook connectors return fake OAuth tokens (`IGQV_*`, `EAAB_*`) in exchange/refresh | `server/src/integrations/instagram/instagramConnector.ts:62,93`; `server/src/integrations/facebook/facebookConnector.ts:60,91` | VERIFIED FACT |
| YouTube connector HTTP transport exists in uncommitted work; 20 mocked tests pass, live call not tested | `server/src/integrations/youtube/youtubeConnector.ts`; `server/src/__tests__/youtube.connector.test.ts` | VERIFIED FACT (tests), live call `BLOCKED` (no keys) |
| Scheduler uses in-process `setInterval(30000)`; does not run on serverless hosts | per Antigravity audit (`schedulerWorker.ts:26`); not re-read by me | INFERENCE from other agent; `UNVERIFIED` by me |
| Migration 14 (`20261225000014_profile_theme_and_preferences.sql`) is described in `REXORA_BACKEND_ARCHITECTURE.md`, but the file does not exist on disk | `ls supabase/migrations/*14*` returned none | VERIFIED FACT (file absent at check time) |

## 5. Unfinished work from other agents and from me

**A. Staged (6 files, agent policy DR-045):** `AGENTS.md`, `AGENT_SKILL_POLICY.md`, `docs/AGENT_REFERENCE.md`, `planning/DECISION_LOG.md`, `planning/EXECUTION_STATUS.md`, `planning/EXECUTION_TRACKER.md`.

**B. Uncommitted work from 24 Dec (other agent, YouTube and clipper):**
- `server/src/integrations/youtube/youtubeConnector.ts`, `integrationErrors.ts`, `providerInterface.ts`, `socialAccountService.ts`, tests `analytics.test.ts`, `connectors.test.ts`, `competitiveFeatures.test.ts`, new `youtube.connector.test.ts`.
- `src/services/localAutoClipper*.ts`, `src/features/creative/CreativeStudioPage.tsx`.
- `promo/index.html` plus untracked `promo/.thumbnails/`, `promo/.waveform-cache/`.
- Status: tests pass; work is unfinished and uncommitted.

**C. Uncommitted work from 24 Dec (mine, Phase 1):** pixel logo, character profile modal/avatar, Discord card deletion, navbar/header/team/settings updates, `globals.css` cleanup, count updates in `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md`, and `REXORA_MASTER_PROMPT.md`.

**D. Active work by Antigravity today (25 Dec, in progress right now):**
- New docs: `docs/architecture/REXORA_{BASELINE_AUDIT,IMPLEMENTATION_TRACKER,DESIGN_SYSTEM,INFORMATION_ARCHITECTURE,AI_ARCHITECTURE,BACKEND_ARCHITECTURE,SKILL_APPROVAL}.md` and `docs/security/REXORA_SECURITY_AUDIT.md`.
- Edits seen: `src/app/layout.tsx`, `src/app/providers/ThemeProvider.tsx`, `src/components/ui/skeleton.tsx`, `src/components/ui/card.tsx`, and new `loading.tsx` files for overview, analytics, posts, calendar, media, studio, and the workspace root.
- **Risk:** Antigravity and I are editing the same tree. AGENTS.md says two agents must not edit the same tree. I have not touched Antigravity's files.

**E. Other agent docs versus code:** `AGENT_SKILL_POLICY.md` still lists `fastapi-patterns`, which is not installed and does not match the Express stack.

## 6. Freebuff audit reports and skill shortlist

- **Freebuff audit reports:** none found in `.freebuff/` (only `.gitignore`, `project-id`, `sponsored-runtime/.gitignore`) or in `~/.freebuff/` (`AGENTS.md`, `mcp.json`, `skills` link). Old `research/SKILL_*.md` files are from 2026-11-09 and are stale. `REXORA_MASTER_PROMPT.md` (mine, 24 Dec) is intact.
- **Proposed skill shortlist (from Antigravity's `REXORA_SKILL_APPROVAL.md`, 25 Dec 2026):**
  - Canonical store: `C:\Users\Yuvraj\.agents\skills` — 39 curated skills, about 3.8 MB.
  - Already available: UI/frontend (10), React/Next/TS (4), motion/media (6), backend/DB (6), security/QA (10), ECC governance (3).
  - Optional approval: add official `supabase/agent-skills` (`supabase-postgres-best-practices`, Apache-2.0) to the shared store.
  - Deferred: UI UX Pro Max, Three.js/R3F skill, Open Design desktop app `v0.27.4` (installed locally; keep unused, do not wire into repo).
  - Rejected: GSAP/Spline skills, FastAPI skill, OpenMontage, bulk 1,000+ skill packs.
  - Action listed for Freebuff: remove the stale `fastapi-patterns` line from `AGENT_SKILL_POLICY.md`.
  - I read this shortlist; I did not independently verify the 39-skill count or the Open Design install path.

## 7. Open questions before implementation

1. Your message was cut off at: **"Important: Do not replace the"**. I need the rest of that rule before changing existing design or code.
2. Antigravity is editing the same files right now. Decide one:
   - pause me until Antigravity finishes and commits, or
   - stop Antigravity and let me take over the shared tree, or
   - give me a separate worktree/branch and a non-overlapping file scope.

## 8. Suggested first scope once unblocked

1. Rerun the four checks after the tree is stable.
2. Keep Phase 1 work (pixel logo, character avatars, Discord removal).
3. Backend correctness: remove `api.kilo.ai` egress, make Instagram/Facebook fail closed, fix theme enum plus add the real migration file, enforce safe avatar URLs.
4. Signup configuration and Stripe payment gateway with honest "not configured" state until keys exist.
5. Only then apply the UI redesign work in the agreed, non-overlapping files.
