# Rexora — Baseline Technical Audit

**Audit Date:** 2026-12-25  
**Repository:** `https://github.com/Pixel-Yuvi/Rexora` (public; preserve PHANTOM baseline tag `rexora-submitted-baseline`)  
**Canonical Workspace:** `C:\Users\Yuvraj\Desktop\Project\Rexora`  
**Branch / HEAD:** `main` @ `b60a475b054f3e06b330defe14662e314ecafb77` (1 commit ahead of `origin/main` `7f5deff`)  
**Worktrees:** 1 (`C:/Users/Yuvraj/Desktop/Project/Rexora`)

---

## 1. Executive Baseline Verdict

| Gate | Command | Result | Status |
| :--- | :--- | :--- | :--- |
| Root TypeScript | `npm run typecheck` | exit `0` | VERIFIED FACT |
| Server TypeScript | `npm --prefix server run typecheck` | exit `0` | VERIFIED FACT |
| Root ESLint | `npm run lint` (`--max-warnings 0`) | exit `0` | VERIFIED FACT |
| Server Jest suite | `npm --prefix server test` (prior run in session; re-run after edits) | `20/20` suites, `158/158` tests passed | VERIFIED FACT (pre-Phase 4) |
| Production build | `npm run build` (`build:server && next build`, prior run in session) | exit `0` (19/19 static pages) | VERIFIED FACT (pre-Phase 4) |
| Env files present | `.env`, `.env.local`, `server/.env` | **ABSENT** (only `.env.example` templates exist) | VERIFIED FACT |
| Native FFmpeg / ffprobe | `Get-Command ffmpeg, ffprobe` | **NOT INSTALLED** on host | VERIFIED FACT |

---

## 2. Stack & Runtime Inventory (Verified from Manifests)

- **Frontend:** Next.js `^15.5.29` (App Router), React `19.0.0`, TypeScript `^5.7.3`, Tailwind CSS `^3.4.17`, `@radix-ui/react-{dialog,dropdown-menu,tooltip}`, `@tanstack/react-query` `^5.66.0`, `motion` `^12.4.7`, `animejs` `^4.0.0`, `recharts` `^2.15.1`, `lucide-react` `^1.16.0`, `mp4-muxer` `^5.2.2` (MIT).
- **Backend:** Express `^4.21.2`, TypeScript `^5.7.3`, `@supabase/supabase-js` `^2.49.1`, `zod` `^4.6.6`, `helmet` `^8.0.0`, `cors` `^2.8.5`, `express-rate-limit` `^7.5.0`, `jsonwebtoken` `^9.0.2`, `bcryptjs` `^2.4.3`, `serverless-http` `^4.0.0`.
- **Database:** Supabase PostgreSQL with 12 migrations in `supabase/migrations/` (`20261110000001` through `20261219000013_revoke_trigger_fn_execute.sql`). No live Supabase credentials exist in this workspace, so remote migration state is `UNVERIFIED / BLOCKED`.
- **Deployment Config:** `vercel.json` runs single-service Next.js (`buildCommand: "npm run build"`), mounting Express via `src/app/api/[[...slug]]/route.ts` with `serverless-http` and `outputFileTracingIncludes` (`./server/dist/**/*`, `./server/node_modules/**/*`). `netlify.toml` also exists.
- **Extra Root Reference Folders:** Gitignored reference clones sit locally (`mixpost` 4.5 MB, `Gravitas` 2.5 MB, `Images se download kro` 12.5 MB, `_api_trees` 1.5 MB, `postiz-app` 0.4 MB, `trypost` 0.1 MB, `hyperframes` 0.1 MB, `motion-canvas` 0 MB, `Socioboard-5.0` 0 MB). Tracked non-app folders include `design/` (11 MB, 8 tracked), `design-system/` (0.1 MB, 22 tracked), and `promo/` (12.8 MB, 51 tracked, with untracked `.thumbnails/` and `.waveform-cache/`).

---

## 3. Existing Uncommitted Workstreams (Preserved)

- **Staged (6 files, DR-045 agent policy):** `AGENTS.md`, `AGENT_SKILL_POLICY.md`, `docs/AGENT_REFERENCE.md`, `planning/DECISION_LOG.md`, `planning/EXECUTION_STATUS.md`, `planning/EXECUTION_TRACKER.md`.
- **Unstaged Freebuff edits:** `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md`, `src/components/layout/TopHeader.tsx`, `src/components/marketing/MarketingNavbar.tsx`, deleted `src/components/profile/DiscordProfileCard.tsx`, `src/components/profile/ProfileCustomizerModal.tsx`, `src/features/settings/SettingsPage.tsx`, `src/features/team/TeamPage.tsx`, `src/lib/profile-customization.tsx`, `src/styles/globals.css`. Untracked: `REXORA_MASTER_PROMPT.md`, `src/components/branding/PixelRexoraLogo.tsx`, `src/components/profile/CharacterAvatar.tsx`, `src/components/profile/CharacterProfileCard.tsx`, `src/lib/character-avatars.ts`.
- **Unstaged Phase 1 YouTube work:** `server/src/integrations/youtube/youtubeConnector.ts`, `integrationErrors.ts`, `providerInterface.ts`, `socialAccountService.ts`, `analytics.test.ts`, `competitiveFeatures.test.ts`, `connectors.test.ts`, plus untracked `server/src/__tests__/youtube.connector.test.ts`.
- **Unstaged Phase 2 Local Clipper work:** `src/services/localAutoClipper.ts`, `localAutoClipperPresets.ts`, `localAutoClipperWebCodecs.ts`, `src/features/creative/CreativeStudioPage.tsx`.
- **Untracked local artifacts (untouched):** `promo/index.html` (modified), `promo/.thumbnails/`, `promo/.waveform-cache/`.

---

## 4. Feature & System Classification

| Area | Classification | Evidence / Notes |
| :--- | :--- | :--- |
| Multi-page App Router structure (`10` marketing + `18` workspace routes + auth/demo) | **Implemented and verified** (build/route check) | `src/app/(marketing)/*`, `src/app/app/[workspaceSlug]/*` |
| Auth, JWT access/refresh split, TOTP 2FA, CSRF double-submit, session revocation | **Implemented and verified** (unit/mocked tests) | `server/src/middlewares/authMiddleware.ts`, `server/src/routes/authRoutes.ts`, `20261215000012_phase_f_security_hardening.sql`; live Supabase auth is `BLOCKED` (no env) |
| YouTube Data API v3 + Analytics API v2 connector | **Implemented but not externally verified** | Real OAuth 2.0 + resumable upload + analytics; 20 mocked-HTTP tests pass; live E2E `BLOCKED` (no Google credentials) |
| Instagram & Facebook connectors | **Mocked / placeholder (DEFECT)** | `instagramConnector.ts:62,93` and `facebookConnector.ts:60,91` still return fake `IGQV_*`/`EAAB_*` tokens and hardcoded follower counts (`94200`, `31800`) in `exchangeCode()`/`refreshToken()` (while `publishPost` is guarded with `501`) |
| TikTok, X, LinkedIn, Twitch connectors | **Stubbed (`501`)** | Explicit `statusCode: 501` in all 4 connectors |
| Local Video Clipper (WebCodecs + `mp4-muxer` MIT) | **Partially implemented / verifying export** | Metadata/codec/trim/selection-preview fixes applied in `localAutoClipper*.ts`; Chromium WebCodecs rendered 4.0s `720×1280` MP4; disk byte container extraction (`mp4a` track + cancel + WebM) re-check still pending |
| URL-based video clipping | **Missing / planned** | No backend SSRF-safe range-clip endpoint exists; must not scrape DRM/YouTube streams |
| Universal user profile persistence | **Broken / split** | Backend `PATCH /api/v1/auth/profile` exists (`authRoutes.ts:154`), but frontend `profile-customization.tsx` stores display name & avatar only in `localStorage` (`rexora_character_profiles_v1`). Also `authRoutes.ts:66` & `core_schema.sql:29` restrict `preferred_theme` to `('dark','light','system')`, rejecting `'luxury'` and `'amoled'` |
| AI Assistant (`aiAssistantService.ts`) | **Security/reliability defect** | When `NODE_ENV !== 'test'`, sends user prompts/drafts directly to unauthenticated `https://api.kilo.ai/api/gateway/chat/completions` (`aiAssistantService.ts:199`) with manual `JSON.parse` & regex fence stripping |
| Background publishing scheduler (`schedulerWorker.ts`) | **Partially implemented** | Uses in-process `setInterval(30000)` (`schedulerWorker.ts:26`). Works for persistent Node (`start:backend`), **will not run** in Vercel/Netlify serverless functions |
| Design system consistency | **Architectural debt** | Three conflicting palettes coexist: Marketing Firefly-violet/emerald (`#08090C` + `mkt-holo`/`mkt-ember`), `HeroKineticPreview` champagne gold (`#d4af6e`), and App Shell `.luxury` gold / `.dark` sage (`#6fa397`). Excessive `font-mono` uppercase micro-labels and `Player Card` gaming copy exist |
| Font asset loading | **Redundant dependencies/assets** | `src/app/layout.tsx` loads 3 Google Fonts (`Bricolage_Grotesque`, `DM_Sans`, `JetBrains_Mono`), while `src/styles/globals.css:5-52` additionally declares 7 `@font-face` TTF files |
| Skeleton loading states | **Missing / minimal** | `src/components/ui/skeleton.tsx` is a single 18-line generic rectangle with no layout-matched variants and no Next.js `loading.tsx` boundaries |

---

## 5. Freebuff Preparation & Open Design Inspection

- **Freebuff audit reports:** No standalone Freebuff audit report file was found inside `.freebuff/` (only `.gitignore`, `project-id`, `sponsored-runtime/.gitignore`). Existing skill audit files in `research/` (`SKILL_SCORECARD.md`, `SKILL_INSTALLATION_REPORT.md`) are **stale** (dated `2026-11-09`, referencing removed GSD Core v1.20.1 / Vite / `ui-ux-pro-max`). Freebuff's untracked `REXORA_MASTER_PROMPT.md` (dated 24 Dec) is intact.
- **Canonical skill store:** `~/.agents/skills` contains **39 curated skills** (~`3.8 MB` total). `AGENT_SKILL_POLICY.md:45` still has one stale reference to `fastapi-patterns` (not installed).
- **Open Design:** Installed locally at `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\Open Design.exe` (`v0.27.4`), with Electron/daemon data under `%APPDATA%\Open Design\namespaces\release-stable-win\data\`. Its `skills`, `design-systems`, `projects`, and `plugins` directories are currently **empty** (fresh unused install).
- **OpenMontage:** Confirmed **absent** from source code, dependencies, and runtime. Referenced only in 3 historical Phase E docs (`CREATIVE_STUDIO_{EXECUTION,LICENSE,REFERENCE_INVENTORY}_REPORT.md`). Excluded per owner rule.

---

## 6. Key Priorities Resolved by Architecture & Implementation

1. **Unify Design System ("Editorial Obsidian")** — single semantic token contract across marketing and workspace; retain `PixelRexoraLogo`; eliminate Firefly-violet/gold/sage clashes, scanlines, floating embers, and `Player Card` gaming copy.
2. **Build Full Skeleton & Feedback System** — layout-matched skeletons + App Router `loading.tsx` routes.
3. **Redesign Public Marketing Site & Workspace Shell** — spacious editorial hierarchy, honest integration matrix, calm navigation, unobtrusive assistant.
4. **Fix Backend Defects** — remove `api.kilo.ai` unauthenticated egress, add Zod-validated AI output abstraction, eliminate fake OAuth tokens in Instagram/Facebook connectors, align `preferred_theme` enum + DB migration (`20261225000014`), and wire Universal User Profile to `PATCH /api/v1/auth/profile`.
5. **Re-verify Local Video Clipper** — complete disk MP4 inspection, preview selection, cancellation, and WebM checks once the preview server E2E run completes.
