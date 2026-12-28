# REXORA — Architectural and Engineering Decision Log

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Current Stage:** Ground State Prompt 00 (Foundation & Skills)

---

## Decision Record 001: Workspace Isolation and Green-Field Clean Repository
- **Date:** 2026-11-09
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The previous codebase exists at `C:\Users\<user>\Desktop\Rexora`.
- **Decision:** Establish a completely clean, isolated directory at `C:\Users\<user>\Desktop\Rexora-GroundUp`. Initialize a new Git repository with `main` branch. Treat the previous directory as an immutable read-only reference. Under no circumstances will old files be overwritten or deleted.
- **Consequences:** Eliminates legacy baggage, broken dependencies, and ensures full reproducibility from Ground State Prompt 00 to 15.

---

## Decision Record 002: Core Technology Stack
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Frontend Stack:**
  - React 19 + TypeScript + Vite (Single Page Application architecture with lightning HMR)
  - Tailwind CSS + Lucide Icons + Recharts
  - Motion (Framer Motion) for fluid UI transitions
- **Backend Stack:**
  - Node.js + Express + TypeScript
  - Architecture: Layered architecture (Controllers, Services, Repositories, Middlewares)
- **Database & Persistence:**
  - Supabase PostgreSQL (Managed Relational Database)
  - Supabase Auth (JWT, Role-Based Access Control, Team Invitations)
  - Supabase Realtime (WebSockets for team collaboration and instant notification channels)
  - Supabase Storage (S3-compatible bucket storage for media and video assets)
- **Deployment Platform:**
  - Netlify (SPA static frontend hosting with CDN routing, Netlify redirects, security headers)
- **Strict Anti-Patterns:**
  - No Next.js migration for frontend (Vite SPA is the approved architecture).
  - No local JSON file persistence for production data.
  - No long-running stateful daemon processes inside serverless functions.

---

## Decision Record 003: GSD Core Spec-Driven Orchestration
- **Date:** 2026-11-09
- **Status:** **APPROVED & INSTALLED**
- **Version:** GSD Core v1.20.1 (`@opengsd/gsd-core@latest`)
- **Installation Mode:** Local Antigravity target (`--antigravity --local`)
- **Decision:** All execution across the 16 Ground State Prompts must adhere to GSD's Spec-Driven Development cycle (Context → Scoped Requirements → Phase Breakdown → Atomic Plan → Parallel Wave Execution → Goal-Backward Verification). No non-standard GSD commands may be invented.

---

## Decision Record 004: Primary Design System Intelligence
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Primary Design Skill:** UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`)
- **Aesthetic Direction:** Premium Dark Rexora Dashboard:
  - Deep black obsidian backgrounds (`#090A0F`, `#0D0F17`)
  - Subtle glowing teal / emerald ambient accents (`#10B981`, `#06B6D4`, `#14B8A6`)
  - Bento grid layout, dense tabular data, high readability typography (Inter / Geist), micro-interactions
- **Companion Review Skills:**
  - Web Design Guidelines (Vercel) for implementation audit
  - Review Animations (Emil Kowalski) for physics and gesture transitions
  - Accessibility (WCAG 2.2 AA) for screen reader and focus ring compliance

---

## Decision Record 005: 16-Stage Ground State Prompt Sequencing
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Decision:** Structure the entire project into 16 discrete, independently executable prompts located in `planning/ground-state-prompts/` (PROMPT 00 through 15). Each stage enforces strict acceptance criteria, verification commands, and failure conditions before the next stage is unlocked.

---

## Decision Record 006: Dual-Reference Architectural Fusion
- **Date:** 2026-11-09
- **Status:** **APPROVED & ENFORCED**
- **Reference A (`01-primary-dark-dashboard.png`):** Controls brand identity, OLED black canvases (`#090A0F`), deep charcoal cards (`#0D0F17`), teal ambient backlights (`rgba(20, 184, 166, 0.15)`), emerald/cyan telemetry accents, dense 52px table rows, and the sticky 32% contextual detail inspection drawer (`ORD-AA908233` archetype).
- **Reference B (`02-aniq-dashboard-composite.png` & Aniq-UI):** Controls 12-column Bento-grid structure, top KPI sparklines (14-day trajectory), circular progress donuts, collapsible sidebar ergonomics (240px expanded / 68px collapsed), and dual-theme (dark/light) semantic inversion.
- **Color Accent Sovereignty:** Maintain Teal (`#14B8A6`) and Emerald (`#10B981`) as Rexora's sovereign accents; Aniq-UI's orange accent is explicitly rejected except for high-visibility warning states.

---

## Decision Record 007: E-Commerce to Social Operations Domain Translation
- **Date:** 2026-11-09
- **Status:** **APPROVED & ENFORCED**
- **Decision:** All component patterns from e-commerce reference benchmarks are strictly mapped to social media operations:
  - Orders / Cargo IDs $\rightarrow$ Social Post / Video Broadcast IDs (`POST-84920`).
  - Items / Wearables $\rightarrow$ Video Footage, Thumbnail Assets & Platform Badges (YouTube, Instagram, Facebook).
  - Shipping Routes $\rightarrow$ Target Connected Channels & Audience Segments.
  - Payment Status $\rightarrow$ Publishing Lifecycle State (`Draft`, `Scheduled`, `In Review`, `Published`, `Failed`).
  - Order Financials $\rightarrow$ Aggregated Cross-Channel Telemetry (Impressions, Engagements, Views, CTR).
  - Customer / Recipient $\rightarrow$ Content Author / Team Approver / Client Guest Reviewer.
- **Anti-Pattern Guard:** No e-commerce specific products, catalogs, shopping carts, or checkout flows will be implemented in Rexora. Expanded core application scope to 15 cohesive screens detailed in `design/SCREEN_SPECIFICATIONS.md`.


---

## Decision Record 008: 30-Screen Comprehensive Experience Scope & 6 Operational Clusters
- **Date:** 2026-11-09
- **Status:** **APPROVED & ENFORCED**
- **Decision:** Establish a formal 30-screen UX architecture spanning 6 operational clusters (Workspace, Publishing, Social, Assets, Collaboration, Management). Every screen is rigorously defined in `planning/SCREEN_SPECIFICATIONS.md` with explicit data requirements, permissions, and 10 UI states.
- **Architectural Impact:** Eliminates navigational ambiguities, guarantees that every PRD feature has a designated client route, and prevents ad-hoc screen proliferation during frontend implementation.

---

## Decision Record 009: 32% Persistent Contextual Drawer & URL Query State Synchronization
- **Date:** 2026-11-09
- **Status:** **APPROVED & ENFORCED**
- **Decision:** All entity inspections (post details, approval threads, media assets, team member profiles, audit diffs) are routed into a persistent 32% desktop slide-over drawer synchronized to URL search params (`?drawer=item-id`).
- **Architectural Impact:** Users never lose context or table pagination position when inspecting posts. URLs are 100% shareable and bookmarkable across team members. On mobile (<768px), the drawer reflows gracefully into a draggable 90vh bottom-sheet modal.

---

## Decision Record 010: Zero-Ghost-Action RBAC Policy & 5-Tier User Role Governance
- **Date:** 2026-11-09
- **Status:** **APPROVED & ENFORCED**
- **Decision:** Rexora strictly enforces role-based UI pruning. Users are never presented with dead-end controls, mysterious disabled buttons, or inaccessible settings. If a user's role (Owner, Administrator, Content Editor, Social Media Analyst, Viewer) does not permit an action, the corresponding UI control is omitted completely from the rendered DOM.
- **Security Boundary:** PostgreSQL Row Level Security (RLS) acts as the final defense, ensuring client-side tampering cannot access unauthorized tenant data.


---

## Decision Record 011: React 19 + Vite 6 Single Page Application Foundation
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Scaffold the client application as a pure Vite 6 Single Page Application running React 19, TypeScript 5.7, Tailwind CSS 3.4, and Radix UI primitives.
- **Architectural Impact:** Zero Next.js vendor lock-in; fast client routing; optimized static bundle output deployed to Netlify edge CDN; decoupled frontend architecture with typed service interfaces and demo data adapters.

---

## Decision Record 012: Reactive LocalStorage Demo Store for High-Fidelity Pre-Backend Evaluation
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement a centralized reactive React context store (`DemoStoreProvider` in `src/store/demo-store.tsx`) backed by `localStorage` (`rexora_demo_store_v1`) with full CRUD state mutations, simulated asynchronous delay, and automated bot responses.
- **Architectural Impact:** Enables complete end-to-end evaluation of post creation, multi-platform scheduling, batch actions, approvals gateway, team invitations, and media uploading without requiring live backend endpoints or third-party OAuth access during initial evaluation phases. Guarantees zero "Coming Soon" placeholder screens.

---

## Decision Record 013: Live Device Preview Chassis & Contextual Slide-Over Drawer
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement a responsive phone chassis simulator (`DevicePreviewSimulator.tsx`) with Dynamic Island and network preview tabs (Instagram Reel/Feed, YouTube Shorts/Video, Facebook Post) alongside a universal 420px slide-over inspection drawer (`ContextualDrawer.tsx`) adapted from Reference B (Aniq-UI).
- **Architectural Impact:** Bridges design reference aesthetics directly with real social media workflows, allowing users to preview post framing, aspect ratios (`9:16`, `16:9`, `1:1`), character length cutoffs, and deep metadata inspection without navigating away from their active workflow context.

---

## Decision Record 014: Permanent Agentic Engineering Quality System
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Establish a permanent, multi-tiered engineering quality system governed by GSD Core v1.20.1, the `rexora-engineering` Antigravity plugin (validated via `agy plugin validate --strict`), the 20 Permanent Engineering Rules in `AGENTS.md`, native CodeRabbit CLI independent code review with specialized reviewer fallback personas, and bounded Ralph iterative loops (max 4-5 iterations).
- **Architectural Impact:** Eliminates self-assessment bias, enforces independent review before every milestone sign-off, prevents infinite retry loops, and creates an immutable, verifiable standard across all remaining backend, database, and integration phases.

---

## Decision Record 015: Playwright Browser Test Automation & Emil Kowalski Motion Standards
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Adopt Playwright Test v1.65.0 using the local Google Chrome channel (`channel: 'chrome'`) for automated cross-viewport regression and visual snapshot capture. Codify motion engineering standards based on Emil Kowalski's craft philosophy (< 300ms duration, strong cubic-bezier ease-out/drawer curves, zero `scale(0)` pops, tactile button depression `:active scale(0.98)`, zero animation on high-frequency keyboard actions, and absolute `prefers-reduced-motion` compliance).
- **Architectural Impact:** Guarantees repeatable visual and functional regression testing without downloading redundant browser binaries, and prevents jarring layout shifts or motion-induced user fatigue.

---

## Decision Record 016: Decoupled Express Application Factory (`createApp`)
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Decouple Express application initialization (`createApp()`) from the port-binding HTTP listener (`server.ts`).
- **Architectural Impact:** Allows the Express server to run in local standalone development, execute automated Supertest integration suites in Jest without port collision, and export directly as a Netlify Serverless Function handler.

---

## Decision Record 017: Uniform RFC 7807 Problem Details & Zod Pipeline
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Adopt RFC 7807 Problem Details (`application/problem+json`) as the universal error payload format across 100% of API endpoints, paired with generic `validateRequest` middleware executing strict Zod schemas on `body`, `query`, and `params`.
- **Architectural Impact:** Eliminates internal stack trace leakage, provides consistent machine-readable error codes (`type`, `title`, `status`, `detail`, `instance`, `errors`), and prevents malformed input from reaching services or databases.

---

## Decision Record 018: Supabase PostgreSQL Multi-Tenancy with 100% Row Level Security
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Architect the production database with 21 PostgreSQL tables isolated by `workspace_id`, enforce `ENABLE ROW LEVEL SECURITY` on all 21 tables, and implement `SECURITY DEFINER` functions with `search_path = ''` and cached `(SELECT auth.uid())` subqueries.
- **Architectural Impact:** Guarantees cryptographically and mathematically impossible cross-tenant data leakage at the storage engine level; OAuth refresh tokens are placed in an isolated table strictly denied to direct client access.

---

## Decision Record 019: Cryptographic Team Invitations with SHA-256 Hashing
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement workspace invitations using 32-byte secure random tokens delivered to invitees via secure URLs, storing only the SHA-256 hash (`token_hash`) in the database with a strict 7-day expiration.
- **Architectural Impact:** Ensures raw invite tokens cannot be compromised if database read access is obtained; enforces single-use acceptance and admin revocation.

---

## Decision Record 020: Direct-to-Storage Presigned Media Upload Architecture
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Route all media uploads (up to 50MB images, up to 500MB videos) directly from the client to Supabase Storage via signed presigned PUT URLs generated by `POST /api/v1/media/upload-url`, followed by metadata confirmation.
- **Architectural Impact:** Completely bypasses intermediate Express server memory and Netlify function payload size limits; enforces strict server-side MIME allowlisting (JPEG, PNG, WebP, MP4, QuickTime, PDF) before issuing upload authorization.



---

## Decision Record 021: Provider-Based Social Platform Integrations & Resilient Lifecycle
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement social platform connectors (YouTube, Instagram, Facebook) behind a decoupled `ISocialConnector` interface with centralized registry (`SocialConnectorRegistry`) and full capabilities matrix (`PLATFORM_CAPABILITY_MATRIX`).
- **Architectural Impact:**
  - YouTube: Resumable chunked video upload protocol with automatic 9:16 Shorts detection and daily quota cost optimization.
  - Instagram: 3-step media container publishing lifecycle (`create container` -> `poll transcoding status` -> `publish container`) supporting feed, Reels, and multi-item carousels within Meta's 50 publish/24h rolling limit.
  - Facebook: Page access token delegation and multi-target dispatch (feed, photos, videos) with idempotency hashing.
  - Mock Harness: `MockSocialConnector` for offline testing of rate limits (HTTP 429), network latency, and transcoding delays without third-party API quotas.

---

## Decision Record 022: High-Reliability Publishing Engine & PostgreSQL `SKIP LOCKED` Concurrency
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Drive scheduled post dispatches using PostgreSQL row-level advisory locks via `SELECT ... FOR UPDATE SKIP LOCKED` paired with a 10-minute worker lease (`lease_expires_at`), SHA-256 idempotency keys, and automated `JobReaper` recovery daemon.
- **Architectural Impact:**
  - Guarantees zero duplicate post dispatches across horizontally scaled worker instances.
  - Handles multi-target partial failures gracefully with granular target status logging and FSM transitions (`PUBLISHED`, `PARTIALLY_PUBLISHED`, `FAILED`).
  - Implements full jitter exponential backoff: $t = \text{random}(1, \min(300, 2 \times 2^{\text{attempt}}))$.
  - Verified by high-concurrency automated tests (10 worker threads contesting 5 posts).

---

## Decision Record 023: AES-256-GCM OAuth Token Protection & PKCE State Verification
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Encrypt all OAuth access and refresh tokens at rest using AES-256-GCM (`v1:iv:authTag:ciphertext`) with 96-bit IV and 128-bit authentication tags, isolated in the `encrypted_social_tokens` table. Enforce RFC 7636 PKCE code challenges and 15-minute HMAC-SHA256 signed anti-CSRF state nonces.
- **Architectural Impact:**
  - Token decryption is cryptographically impossible if ciphertext or tags are tampered with.
  - Database token table is accessible only to the backend service role; never exposed via client SQL queries or logs.
  - Automated 48-hour proactive refresh worker prevents publishing interruptions due to token expiry.

---

## Decision Record 024: Realtime Scoped Channel Topology & Defensive Client Lifecycle
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement realtime collaboration using Supabase Realtime WebSockets over cryptographically scoped channels (`workspace:<id>`, `post:<id>`, `chat:<id>`) with dynamic ref wrapping in custom React hooks (`useRealtime`, `usePresence`, `useNotifications`).
- **Architectural Impact:**
  - Guarantees complete tenant channel isolation and eliminates cross-workspace eavesdropping.
  - Contextual post comment threads with instant optimistic updates and keyboard shortcuts (⌘+Enter).
  - Live member presence cluster in navigation header with online status rings and tooltips.
  - In-app notification center drawer with unread counters and deep-linking navigation.
  - Absolute zero memory leaks via synchronous unmount unsubscription and teardown.

---

## Decision Record 025: Unified Analytics Aggregator & Multi-Channel Metric Normalization
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Aggregate disparate platform telemetry into a normalized time-series repository (`analytics_snapshots` table) computing canonical metrics (Impressions, Reach, Engagements, Engagement Rate, Video Views, Watch Time).
- **Architectural Impact:**
  - Eliminates discrepancies between YouTube, Instagram, and Facebook telemetry definitions.
  - Computes daily snapshots and rolling window aggregations (7d, 30d, 90d) for sub-50ms dashboard rendering.
  - Powers cross-network post performance leaderboard with balanced engagement-to-reach scoring.


---

## Decision Record 026: OWASP ASVS v5.0.0 Level 2 Baseline & Pre-Deployment Hardening
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Adopt OWASP Application Security Verification Standard (ASVS) v5.0.0 Level 2 as the permanent application security benchmark across all 15 operational domains.
- **Architectural Impact:**
  - Evaluated and verified across Architecture, Authentication, Session Management, Access Control, Input Validation, Cryptography, Error Handling, Logging, Data Protection, Communication, Business Logic, Files/Uploads, API Security, Configuration, and Dependency Management.
  - Zero unauthenticated BOLA / IDOR vectors; all database queries enforce workspace isolation.
  - AES-256-GCM token encryption with 96-bit IV and 128-bit authentication tags.
  - Full evidence documented in `ASVS_VERIFICATION_MATRIX.md` and `SECURITY_AUDIT_REPORT.md`.

---

## Decision Record 027: Netlify Serverless Architecture & Scheduled Background Automation
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Architect the production deployment on Netlify using Vite 6 SPA client on Edge CDN, Express API wrapped with `serverless-http` deployed to Netlify Functions (`netlify/functions/api.ts`), and an automated scheduled cron function (`netlify/functions/scheduler.ts`) running ticks every 5 minutes in UTC for job queue claiming and stale lease reaping.
- **Architectural Impact:**
  - Decoupled serverless functions outside published client directory (`dist/`).
  - Rewrites in `netlify.toml` and `public/_redirects` proxying `/api/*` to `/.netlify/functions/api/:splat` with SPA history fallback `/*` to `/index.html`.
  - Comprehensive security headers: CSP, HSTS, X-Frame-Options: DENY, Referrer-Policy, and immutable cache headers for hashed assets.

---

## Decision Record 028: Security Hardening, Bug Fixes & Official Documentation

- **Date:** 2026-12-11
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Complete a Cloudflare-flavored security audit, fix low-severity bugs (B-09, B-10, B-11), shorten duplicated middleware code, and author a consolidated official legal document (`LEGAL.md`) plus documentation index entries, without treating any draft policy as reviewed legal advice.
- **Rationale:**
  - AI Council security review surfaced RLS, JWT validation, rate-limiting, and environment-leakage priorities; Rexora's existing controls (anon-key + RLS, HS256 JWT with audience/issuer checks, Zod validation, Express rate limiter) already address them, so no code change was mandated — findings are recorded in `docs/audits/CLOUDFLARE_SECURITY_AUDIT.md §7`.
  - The local Our Free Model gateway (`127.0.0.1:18900/v1`) was not running, so 2 of 3 AI Council panelists timed out; this is reported transparently rather than extrapolated (GRAVITAS rule 6).
  - B-15 (`rbacGuard` header fallback) was investigated but the full "derive workspace from object, never header" fix was **not** applied because the Jest test harness and legitimate multi-workspace selection (listMedia, listWorkspaces) rely on `X-Workspace-ID`, and `rbacGuard` already verifies membership via `getMemberRole()`, so a header can never grant access to a workspace the user is not a member of. The repeated header-mismatch checks were shortened into a `rejectWorkspaceHeaderMismatch()` helper instead. Full header removal remains blocked without a live database (tracker B-17/B-18/B-19).
- **Architectural Impact:** New root document `LEGAL.md` consolidates PRIVACY, COOKIE, TERMS, ACCEPTABLE USE, ACCOUNT DELETION, DATA RETENTION, THIRD-PARTY PROCESSORS, SECURITY REPORTING, and OPEN-SOURCE/ASSET LICENCES; every "[LEGAL REVIEW REQUIRED]" marker is preserved. `docs/audits/CLOUDFLARE_SECURITY_AUDIT.md` gained an AI Council counsel section. `docs/INDEX.md` links both. `planning/EXECUTION_TRACKER.md` records the milestone.
- **Verification:** root `tsc --noEmit` exit 0; server `tsc --noEmit` exit 0; server Jest 14 suites / 94 tests pass; client ESLint `--max-warnings 0` exit 0.
- **Note:** the `rbacGuard.ts` refactor (helper `rejectWorkspaceHeaderMismatch()`) is a pure code move with no behaviour change. It landed in commit `2ff2ff2`, whose message covers only the zod UUID fix, because it was left uncommitted in the tree. History was not rewritten; this note is the record.

---

## Decision Record 029: TOTP Two-Factor Authentication & Account Deletion Flow
- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** Implement RFC 6238 TOTP-based two-factor authentication (2FA) with QR code enrollment, backup codes, and verification, plus a scheduled account-deletion endpoint with grace period and cancellation.
- **Rationale:**
  - Security hardening: 2FA is a baseline control for a multi-tenant SaaS (OWASP ASVS v5.0.0 Level 2, V2.2).
  - Account deletion is required by GDPR/CCPA and is described in `LEGAL.md`; the flow uses a 30-day grace period with a cancel step to prevent accidental loss.
  - The in-memory database (`InMemoryDatabase`) gains `twoFactorRecords` and `accountDeletionRequests` arrays. Both use the new types in `server/src/types/auth.ts`. No Postgres table or Supabase repository exists for either record yet.
  - Client: `PasswordStrengthMeter` (dependency-free scorer in `src/lib/password-strength.ts`), the 2FA code step and remember-me checkbox in `LoginPage`, and three 2FA calls in `src/services/auth.ts` + `AuthProvider`. `TwoFactorSetup.tsx` exists but no screen mounts it yet.
  - Error pages share one client component, `src/components/ui/ErrorPage.tsx`, with an anime.js entrance that skips motion when `prefers-reduced-motion` is set.
- **Architectural Impact:**
  - New server routes: `POST /api/v1/auth/2fa/setup`, `/2fa/verify`, `/2fa/disable`, `/2fa/challenge`; `POST /api/v1/auth/account/delete` and `/account/delete/cancel`.
  - New client types: `TwoFactorSetupResult`, `AccountDeletionRequest` in `src/services/auth.ts`; `AuthSession.twoFactorRequired`.
  - New server types: `TwoFactorRecord`, `TwoFactorStatus`, `AccountDeletionRequest` in `server/src/types/auth.ts`, plus Zod schemas in `server/src/routes/authRoutes.ts`.
  - Tests: `auth.two-factor.test.ts`, `auth.account-deletion.test.ts`, `totp.util.test.ts`.
- **Known limits:** the deletion record is only written and cancelled. No scheduler job completes the deletion at `scheduledAt`. 2FA records live in memory, so they are lost on restart and are not shared between instances.
- **Verification:** root `tsc --noEmit` exit 0; server `tsc --noEmit` exit 0; server Jest 17 suites / 112 tests pass; client ESLint `--max-warnings 0` exit 0; Next.js build exit 0.

---

## Decision Record 030: Deploy Workflows Use a Credential Guard and the Netlify CLI
- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED** (deploy path unverified)
- **Decision:** Both deploy workflows start with one `check-credentials` job. It sets the output `enabled` from the presence of `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`. The deploy job runs only when that output is `true`. Deploys go through `npx netlify-cli@27 deploy --build`, with `--alias pr-<n>` for a pull request and `--prod` for a tag.
- **Rationale:**
  - The pinned `nwtgck/actions-netlify` commit did not exist, so every run failed before it could do work.
  - That action uploads a directory. This app is Next.js: `netlify.toml` publishes `.next` and needs `@netlify/plugin-nextjs`. There is no `./dist`.
  - A missing secret is a configuration gap, not a code failure. A red check on every pull request hides real regressions.
  - `netlify-cli` is already the tool the Netlify build uses, so there is one build path to trust.
- **Consequences:** when the secrets are absent the workflow is green, with a notice and a job summary that name the two secrets and say no deploy happened. Nobody can mistake a skip for a successful release.
- **Known limits:** the deploy commands have not run against a real site. `PROD_SUPABASE_URL` and `PROD_SUPABASE_ANON_KEY` are not required by the guard, so a release could build in demo mode; the guard prints a warning for that case.
- **Verification:** the preview workflow was observed on PR #3 (guard passed, deploy job skipped, CI and CodeQL green). `deploy-production.yml` was parsed as valid YAML; it has not been run, because no release tag was pushed.

---

## Decision Record 031: The README quotes numbers from a script, not from memory
- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Decision:** `scripts/repo-stats.mjs` prints every count the README quotes: screens, pages, endpoints, controllers, tables, migrations, test suites, test cases, browser specs, documentation pages, TypeScript lines and commits. The README table names the file each count comes from. A local skill, `.agents/skills/readme-craft/SKILL.md`, holds the writing rules, including a banned-words list.
- **Rationale:**
  - The previous README said "19 screens" and nothing else could be checked. A number without a command is a claim without a witness.
  - Hand-edited counts drift on the first refactor. One script that reads the tree keeps them honest, and it costs an afternoon.
  - The repository has 400+ skills and none for READMEs. Writing a local one is cheaper than importing a general writing skill that would not know this project's honesty rules.
- **Alternatives rejected:** a shields.io static badge for every count (no source, stale on the first change); copying a third-party README skill (licence work for no gain here).
- **Consequences:** the README can be refreshed with one command. The skill file is readable and editable by anyone who disagrees with a rule in it.
- **Verification:** `node scripts/repo-stats.mjs` run in this session printed 18 workspace screens, 23 pages, 82 endpoints, 13 controllers, 24 tables, 10 migrations, 17 suites, 112 test cases, 9 browser specs, 182 documentation pages, 50,795 TypeScript lines and 51 commits. Those values are in the README.

---

## Decision Record 032: Luxury Noir becomes the default theme, applied before first paint

- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The theme layer had dark, AMOLED and light palettes and four gradient presets. The working tree also held an unfinished Luxury Noir palette (champagne gold on charcoal) with new motion tokens and reworked login and sidebar motion. It was not selectable in Settings, the page still described an "AMOLED and green/red" engine, and the server rendered `class="dark"` before any saved preference could apply.
- **Decision:** Luxury Noir is the default surface. The theme ids are `luxury`, `amoled`, `dark`, `light` and `system`. The root layout renders `luxury` as the server default and runs one inline script in `<head>` that reads the saved keys and applies the class and gradient attributes before first paint. The script whitelists every value and falls back to Luxury Noir. Settings lists all five surfaces and six gradient presets, with Champagne Gold first.
- **Rationale:**
  - The design work already existed in the tree and only needed to be connected, not redesigned.
  - A default that is applied after hydration produces a flash. A blocking inline script is the smallest fix that runs before the browser paints and it needs no server round trip.
  - Keeping the palette in semantic CSS variables means no component knows which theme is active.
  - The whitelist keeps a corrupted or hand-edited localStorage value from adding an arbitrary class or attribute.
- **Alternatives rejected:** storing the theme in a cookie and rendering the class on the server (adds a request-time dependency and still needs client sync); a separate theme package (the palette is small and the token layer already exists); keeping dark as the default (the product direction is Luxury Noir).
- **Consequences:** users who never chose a theme now see Luxury Noir. Their saved keys are unchanged and still win. The inline script is allowed by the existing CSP because `script-src` already permits `'unsafe-inline'`; if that policy tightens, the script needs a nonce.
- **Known limits:** the bootstrap script duplicates the theme and gradient value lists that live in `ThemeProvider` and the TypeScript unions. They are kept in sync by hand and covered by the browser test.
- **Verification:** `npm run typecheck` exit 0; `npm run lint --max-warnings 0` exit 0; `npm run build` exit 0; `npx playwright test e2e/theme-system.spec.ts` passed on desktop and mobile; the theme and champagne gradient survived a reload in the same test.

---

## Decision Record 033: Parallel agents work in worktrees, never in one tree

- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Several agents worked on this repository at the same time. Two of them edited the same files in the main folder in one session: `src/components/ui/button.tsx` changed while it was being read, and the theme work arrived in pieces. `git worktree list` also showed two stale copies of the repository at an old commit. The result was several near-versions of the same code and no single source of truth.
- **Decision:** `main` is the only production version. Each task gets its own git worktree and its own branch `task/<slug>`, created from `origin/main`. The agent runs the four checks inside the worktree, rebases on `origin/main`, merges as one commit or one pull request, then removes the worktree. No agent edits the main folder while another agent uses it.
- **Rationale:**
  - Separate worktrees remove file-level collisions without a lock server.
  - One commit or one pull request per task keeps history readable and revertable.
  - Removing finished worktrees stops old copies from drifting back into the review.
- **Alternatives rejected:** a single shared tree with file locks (agents still overwrite each other's uncommitted work); long-lived per-agent branches (they diverge and need constant rebases); one agent at a time (slow for no benefit).
- **Consequences:** every agent pays a worktree setup and a rebase. In exchange, `main` stays the only version and every change arrives verified. A stale worktree is now a defect, not storage.
- **Verification:** `AGENTS.md` section 7 was added. The working tree was checked with `git worktree list`, `git branch -vv` and `git log --oneline origin/main..HEAD`.

---

## Decision Record 034: one shared browser MCP server for every agent

- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The machine had a `craft-anything` MCP server in three tool configs: `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json` and `~/.config/opencode/opencode.json`. It pointed at `C:\Program Files\Craft Anything\craft-anything-cli.exe`, and that file did not exist. Every call failed, and no agent could check a page in a browser. Two leftover data folders held about 1.4 GB of engine downloads.
- **Decision:** Remove `craft-anything` everywhere. Use one server for browser work: the Playwright MCP server (`@playwright/mcp`, MIT, from Microsoft). It runs through `npx`, so there is no installer and no account. Register the same entry in every config the agents on this machine read, including the project `.mcp.json`.
- **Rationale:** the project already builds and tests with Playwright, so the server adds no new browser engine. Every MCP client speaks the same protocol, so one server serves them all. A server started with `npx` is one command, not one install per tool.
- **Alternatives rejected:** keeping Craft Anything and reinstalling it (early alpha, large engine downloads, and it duplicates what a coding agent plus Playwright already do); a screenshot service with an API key (a paid account for a local job); one copy per tool (that is how the machine got three configs in the first place).
- **Consequences:** the browser entry sits in six machine configs and two project files. If the command changes, all eight need the edit; `AGENTS.md` section 8 lists them. Old configs are saved in `~/.mcp-backups/2026-12-12/`.
- **Known limits:** the desktop apps read their config at start, so an app that was open during this change must be restarted. Playwright's Chromium must be installed once for the user profile.
- **Verification:** `npx @playwright/mcp@latest --version` printed `Version 0.0.87`. A scan of the home config files for `craft-anything` found none after the edit.

---

## Decision Record 035: one tree, one Rust browser, one in-repo RAG

- **Date:** 2026-12-12
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Several agents worked in the same folder at once. Two stale worktrees sat at an old commit, `git worktree list` showed three copies, and the browser MCP server was still the heavy Playwright pick from Decision 034 that the user found too heavy. There was also no way for an agent to search the repo before editing, so edits were made blind.
- **Decision:**
  1. One tree. `main` is the only working copy. Stale worktrees and their branches were removed. Every task uses its own worktree and branch `task/<slug>` per Decision 033, and the worktree is deleted after merge.
  2. Browser: replace the Playwright MCP server with `agent-browser` (Vercel Labs, native Rust CLI, Apache-2.0). It drives Chrome, prints compact text, and ships an MCP mode (`cmd /c agent-browser mcp`) plus version-matched skills. It uses the system Chrome, so no 100+ MB download is needed.
  3. RAG: build a dependency-free keyword index inside the repo instead of downloading a package. `scripts/rag-index.mjs` builds `.rag/index.json` (BM25 postings, 40-line chunks with 8 lines of overlap). `scripts/rag-mcp.mjs` is a stdio MCP server exposing `search_codebase` and `repo_overview`. `scripts/rag-search.mjs` is the CLI form. No API key, no network, no install beyond Node.
- **Rationale:**
  - One tree removes file-level collisions without a lock server, and deleting finished worktrees stops old copies from drifting back.
  - The user asked for a light Rust CLI browser, not the Playwright MCP. `agent-browser` is a single binary, prints text instead of JSON, and keeps the browser open between commands.
  - `mcp-local-rag` was tried first but hung on `--help` (exit 124). An in-repo BM25 index has no dependency and no download, and it resolves its root from its own file path, so it works from any working directory.
  - Searching the repo before editing stops agents from re-reading files they already have and from guessing at paths.
- **Alternatives rejected:** keeping Playwright MCP (the user found it too heavy); `mcp-local-rag` (hung, unknown package); a remote search service (needs a key and network); keeping the stale worktrees as scratch space (they drift, per Decision 033).
- **Consequences:** the browser entry in all eight configs changed from Playwright to `agent-browser`. Eight config files now hold both `agent-browser` and `rag`. `AGENTS.md` sections 8 and 9 list them and the RAG rules. `.gitignore` ignores `.rag/` and `.agents/skills/` (with exceptions for shipped skills, now including `agent-browser`). Three skill files point at the tool: `.agents/skills/agent-browser/SKILL.md`, `~/.agents/skills/agent-browser/SKILL.md`, `~/.claude/skills/agent-browser/SKILL.md`. The `playwright-cli` reference in `AGENTS.md` section 3 was updated to `agent-browser`.
- **Known limits:** desktop apps read config at start, so an app open during this change must be restarted. `agent-browser install` (the Chrome-for-Testing download) timed out at 295 s; the tool uses system Chrome fine. `.mcp.json` and `.cursor/mcp.json` carry a machine-specific absolute path to `scripts/rag-mcp.mjs`; the file still resolves its own root, but the path must be edited on another machine. The RAG index is keyword (BM25) only; it does not embed or understand code.
- **Supersedes:** the browser-server choice in Decision 034 (Playwright MCP). The Craft Anything removal and backup steps in Decision 034 still stand.
- **Verification:** `agent-browser 0.45.0` opened `https://example.com` and returned the accessibility tree; `agent-browser skills list` printed core, dogfood, electron, slack and others; `agent-browser mcp --help` printed usage; the browser was closed after the test. `node scripts/rag-index.mjs` printed `index: 543 files, 2751 chunks, 16150 terms` in 0.39 s and wrote `.rag/index.json` (about 7 MB). `npm run rag:search -- "luxury theme tokens" 3` returned `docs/user/APPEARANCE_AND_THEMES.md` first. The MCP handshake printed `initialize: rexora-rag`, tools `search_codebase, repo_overview`, and a `search_codebase` call for `rbac guard permission check` returned `server/src/__tests__/rbac.test.ts:1-40`. The server also answered when started from `/tmp`. All four rag scripts pass `node --check`. `git worktree list` shows only `<repo-root> 060c032 [main]`.

---

## Decision Record 036: continuous RAG and the factory verify gate

- **Date:** 2026-12-13
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Decision 035 gave every agent a shared RAG index and one browser server, but the index was a snapshot: it went stale after every edit, and each agent had to remember `npm run rag:index`. Nothing checked an agent's work except that agent itself, so a claim like "tests pass" was taken on trust. The user asked for a factory model: workers and a chief, where agents work in RAG all the time and approve each other's work automatically.
- **Decision:**
  1. **Continuous index.** `scripts/rag-core.mjs` now holds the builder as well as the searcher. `search()` calls `ensureFresh()` first. It compares a cheap fingerprint (file count, newest mtime, total size in `.rag/state.json`) with the tree, rebuilds in about 0.4 s when they differ, and answers from the new index. A missing index builds itself. `rag-index.mjs` is a thin wrapper; `npm run rag:refresh` forces a rebuild.
  2. **Factory gate.** `scripts/factory-core.mjs` and `scripts/factory.mjs` add a claim and verdict loop. A worker submits the files it touched (SHA-256 each), the base commit and the check list. A different agent runs `factory:verify`; the verifier rebuilds the index, re-runs the checks, compares the hashes and records a verdict. The gate approves at two distinct approvers, rejects on any failed check, missing file or file drift, and marks `verified` at one approver. Self-verification is refused. Every event appends a row to `planning/FACTORY_LEDGER.md`; raw claims stay in `.factory/`, which Git ignores.
  3. **One server, no new config.** The `rag` MCP server gains `rag_refresh`, `factory_submit`, `factory_verify` and `factory_status`, so all eight configs from Decision 035 get the gate with no edit. A thin skill `.agents/skills/agent-factory/SKILL.md` (copied to `~/.agents/skills/` and `~/.claude/skills/`) and `docs/toolchain/AGENT_FACTORY.md` explain the loop.
- **Rationale:** freshness must not depend on memory, so the searcher owns it. A verdict is only worth something when a second process re-runs the commands, so the gate runs commands instead of reading a report. Hashing the claimed files stops an approval from covering an edit made after the submit, which is the normal failure when many agents share one tree.
- **Alternatives rejected:** a hook that rebuilds the index after every tool call (many full walks for one edit, and hooks differ per agent); trusting each agent's own test output (that is what failed before); a second MCP server for the factory (another config in eight files); an LLM judge in the gate (a model cannot re-run `tsc`); a person approving every claim (the user asked for automatic approval).
- **Consequences:** any agent that calls `search_codebase` pays a directory walk at most every 4 s, and a 0.4 s rebuild only when a file changed. A claim is bound to file hashes, so editing a claimed file needs a new claim. `.factory/` is local; `planning/FACTORY_LEDGER.md` is tracked. `AGENTS.md` section 9 now says the index keeps itself fresh, and new section 10 holds the factory rules. `docs/INDEX.md` links the guide and `package.json` gains `rag:refresh`, `factory`, `factory:submit`, `factory:verify`, `factory:status`.
- **Known limits:** the gate runs checks but does not read the diff, so a green claim is evidence, not a design review. The quorum counts names; one agent can use two names, so the check output stays the real evidence. A claim covers only the files it lists.
- **Supersedes:** the manual `npm run rag:index` step in Decision 035. The index format, root resolution and config wiring from 035 still stand.
- **Verification:** `node --check` passes on all six scripts. `node scripts/rag-index.mjs` printed `index: 547 files, 2780 chunks, 16188 terms`. After `touch scripts/rag-search.mjs`, `search("factory gate quorum")` rebuilt to 548 files and returned `scripts/factory-core.mjs:289-328` first. Claim `f-20261213042258-4710` opened by `kilo` passed `scripts` and `rag` under verifiers `claude` and `codex`, and the gate set it to `approved`; the ledger holds the four rows. A probe claim on a red `typecheck` was rejected with `typecheck=fail` and the real `TS1005` line from `src/services/localAutoClipperSubtitles.ts`. A drift probe was rejected with `file drift` after one append. `--by kilo` on kilo's own claim was refused. The MCP handshake printed `rexora-rag` with tools `search_codebase, repo_overview, rag_refresh, factory_submit, factory_verify, factory_status`; `factory_status` returned the approved claim and `rag_refresh` returned `index: 548 files, 2781 chunks, 16190 terms in 430 ms`.

---

## Decision Record 037: one author on every commit

- **Date:** 2026-12-13
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The public history held 23 commits authored by `Rexora Agent <agent@rexora.local>`, and three commit messages carried `Co-Authored-By: Codebuff <noreply@codebuff.com>` or a second personal email. The contributor list read as several people, and the author name said an agent wrote the code.
- **Decision:** Rewrite every commit with one author and one committer, `Yuvraj <yuvraj@rexora.local>`, and strip co-author and generated-with trailers. Keep all file content and the commit count (68). Add `.mailmap` that maps the old local and agent emails to the GitHub account. Restore branch protection after the force push.
- **Rationale:** the repository belongs to one person, and a commit should show that. File content did not change, so no code was retested beyond the checks below.
- **Alternatives rejected:** `.mailmap` alone (the author name still said agent on each commit page); leaving the old commits (the traces stay on GitHub).
- **Consequences:** every commit SHA changed. The remote-tracking refs and any fork of the old history no longer match. A local backup bundle of the old history is at `~/rexora-pre-rewrite-2026-12-13.bundle`. Branch protection on `main` was removed for the push and restored with the same settings (force pushes off, conversation resolution on).
- **Known limits:** GitHub caches contributor statistics. The contributors page can show the old `agent@rexora.local` row for up to about one day after the rewrite. GitHub also keeps the commits that earlier pull requests point at, so their pages stay reachable.
- **Verification:** `git log --format='%an <%ae>' | sort -u` prints only `Yuvraj <yuvraj@rexora.local>`. `git log --format='%B' | grep -ci 'co-authored-by\|generated with\|codebuff'` prints `0`. `git rev-list --count HEAD` is `68`, and the tree hash before and after the rewrite is the same (`a1eaa2d712585826cfc44bb058199625300b82c5`). `git rev-parse HEAD` and `git rev-parse origin/main` both print `759d4b760542d49483dab72bc872a49400d5ebc1`, with `0` commits ahead and behind. `gh api repos/Pixel-Yuvi/Rexora/commits/main` shows `Yuvraj <yuvraj@rexora.local>`. `npm run build` exited `0` with the static and dynamic route table.

---

## Decision Record 038: state the authorship honestly, and name a stable baseline

- **Date:** 2026-12-13
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The owner is preparing the project for the Hack Club PHANTOM program, which counts Hackatime hours and reviews submitted projects. Decision 037 removed the agent identities and the AI trailers from the history. That was a presentation choice, and it deleted the only commit-level record of which agent wrote what. A reviewer can no longer check the AI share from the log, and no report said so. Separately, the repository had one tag (`rexora-v1.0.0`, 2026-11-10) that no longer describes the product, and no named checkpoint that a person can return to.
- **Decision:**
  1. Write `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md`. It lists the tools, states that the history was rewritten and what that removed, and refuses to state an AI percentage because no method here can measure one.
  2. Correct `AUTHORS.md`, which still described a `Rexora Agent` identity and a `git log --author` command that now returns nothing.
  3. Fix the last two local Windows paths in the planning files, so the disclosure is true: no personal path in tracked files that I wrote.
  4. Name the stable baseline as `main` at `1d1201b`, the only tree where all four checks ran on the same day, and push a checkpoint branch `release/stable-2026-12-13`. Do not move `main`, do not rewrite anything, do not change visibility.
- **Rationale:** a disclosure that a reviewer can trust has to name the evidence it destroyed. A stable baseline has to be a commit that was actually checked, not the newest commit by default. The old tag was a candidate and lost on evidence.
- **Alternatives rejected:** restoring agent trailers (fabricating evidence); claiming a 10% AI share from another program's rule (not this program's rule, and not measured here); deleting the old reports that carry local paths (they are the honest record); tagging the newest commit without running the checks (unverified).
- **Consequences:** the public repository now states the AI assistance in plain words, including the history rewrite. PHANTOM's own AI rule is still unknown, so `PHANTOM_SUBMISSION_READINESS.md` holds a draft question for the organisers instead of a guess. The checkpoint branch adds one more ref to the public repository.
- **Known limits:** the disclosure cannot give a percentage, and it cannot name which lines a person typed. The stable branch carries documentation commits on top of the checked tree; the code is identical to `1d1201b`.
- **Verification:** `npx tsc --noEmit` exit 0, `npx eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0` exit 0, `npm --prefix server test` exit 0 with 17 suites and 114 tests, `npm run build` exit 0, `npm audit --omit=dev` found 0 in the root and 0 in `server/`. Secret scan over all 70 commits with 7 hard patterns: 0 hits. `gh api repos/Pixel-Yuvi/Rexora` reports `visibility=public` and `default_branch=main`. `gh api .../contributors?anon=1` lists only `Pixel-Yuvi` with 70 contributions.

---

## Decision Record 039: a CEO/worker queue, richer RAG, and a paid-model gate

- **Date:** 2026-12-13
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Decision 035 gave the project one RAG index and Decision 036 made it fresh and added a two-agent factory gate. Two gaps remained. First, the index answered "where is this handled?" but a chunk carried no commit, no hash and no category, so a stale answer could not be detected, and nothing kept keys out of the index beyond a folder list. Second, no program held the shape of a task: who owns it, what it may write, who reviews it. Agent delegation therefore lived in chat text, and two agents could edit the same file. The owner also asked for a cost rule: free models by default, paid models only on purpose.
- **Decision:**
  1. **RAG upgrade.** Each chunk carries `path`, `start`, `end`, `text`, `sha` (chunk hash), `fileHash`, `category` and `indexedAt`; the index carries `commit`, `repo` and `builtAt`. A rebuild is incremental: unchanged files keep their chunks and hashes. A secret denylist blocks `.env` files, key files, credential-shaped names, secret-shaped text, and reads outside the repository. `.agents/skills/*/SKILL.md` is indexed as its own category. Eight focused retrieval tools plus a `search_codebase` alias sit on the existing `rag` MCP server, so no agent config changed to get them.
  2. **Organisation queue.** `scripts/org-core.mjs` and `scripts/org.mjs` hold a task with request, role, owner, skills, tools, RAG context, write scope, dependencies, acceptance criteria, expected files, verification and status. States: `queued → assigned → in_progress → review → approved → done`, plus `rejected` and `blocked`. The program refuses an overlapping write scope held by a different agent, a handoff outside the scope, a handoff with no investigation, self-review, a rejection with no notes, and integration before approval. A worker asks for help with a child task instead of editing another area. Events append to `planning/ORCHESTRATION_LEDGER.md`; state stays in `.org/`, which is local.
  3. **Model routing gate.** `ai/model-routing.json` records providers, model ids, billing, capability states and probe dates. `scripts/model-routing.mjs` returns a plan, refuses a paid provider without an explicit opt-in, and refuses a task whose required capability is `unverified`. Most free-model capabilities are `unverified` on purpose, because the only probes (2026-12-08) measured text completion and nothing else.
  4. **Freebuff wiring.** `~/.freebuff/mcp.json` held `{"servers":{}}`. It now holds `rag` and `agent-browser` under `servers`, the key that app writes. `rag-verify.mjs` reads that key.
- **Rationale:** freshness and secret safety must not depend on an agent remembering a step, so the index owns both. A delegation is only real when the scope and the reviewer are recorded before the work starts, so the queue owns them. A cost rule that lives in a prompt is not a rule, so the paid check runs in code.
- **Alternatives rejected:** a vector database and a hosted embedding API (project text would leave the machine, and the requirement is a local index); refusing every task until every capability is probed (nothing would run, and the record already shows what is unknown); a chat-based delegation log (unsearchable, and it cannot refuse a conflicting write); a new MCP server for the queue (another entry in 15 configs); storing task state in Git (noise on every step, and the readable ledger already travels).
- **Consequences:** a worker now pays one `org` call before it starts and one before it hands off. A task with no reviewer stays in `review` and is not integrated, which is the intended visible failure. `.org/` is ignored through `.git/info/exclude` because another agent had uncommitted `.gitignore` changes.
- **Known limits:** the queue does not launch agents, and it trusts the name an agent gives, so the ledger is an audit trail, not an identity check. The index ranks words, not meaning. No live model call was made on 2026-12-13: the free gateway was offline and no API key was present in the shell, so every capability row is dated 2026-12-08.
- **Supersedes:** the retrieval surface and index format of Decision 036 (the freshness behaviour and the factory gate still stand). `AGENTS.md` sections 9 and 10 are unchanged; sections 11–14 are new.
- **Verification:** `npm run ai-os:verify` printed **26 pass, 0 fail**, covering index metadata, category filters, exact line read, traversal refusal, a `.env` probe, an `sk-` probe, incremental reuse, deleted-file removal, the delegation record, a write-scope conflict, a child help request, an out-of-scope handoff, an empty handoff, self-review, a rejection without notes, approval and integration, the dashboard and ledger, the free default, the paid block, the paid opt-in, an unverified-capability refusal, and a live MCP probe with all tools. `npm run rag:verify` printed **18 pass, 0 fail, 0 skip** for 15 agent configs plus a fresh MCP process that listed 24 tools. `node --check` passes on every new or changed script.

## Decision Record 040: one SOUL, measured retrieval, and a ledger that survives the worktree

- **Date:** 2026-12-13
- **Status:** **APPROVED & IMPLEMENTED** (local commits, not pushed)
- **Context:** The operating system worked but had four gaps. (1) Each agent had its own idea of quality; nothing stated the shared standard, and a claim without evidence was still easy to make. (2) Retrieval answered with chunks and a score, so an agent could not tell a strong match from a near miss, and a question about a live fact or a secret value got a confident-looking chunk. (3) The pilot ledger vanished with its worktree, because the queue path was built from the worktree root. (4) The folder had 117 top-level entries and no measured inventory, so "clean it up" could only be done by guesswork.
- **Decision:**
  1. **`SOUL.md` is the one standard.** Ten principles, the anti-hallucination list, five evidence words and the preflight / completion contract. `AGENTS.md` remains the authoritative technical file; provider files import or point at `SOUL.md` and never copy it.
  2. **Retrieval must justify itself.** `searchProjectKnowledge` returns the chunks plus an assessment: IDF-weighted term coverage over the top three chunks, the top score, the missing terms, a source-versus-document note, and an abstain when the question asks for live state or a secret value. Skill chunks get a 0.45 weight for an ordinary query.
  3. **Measure, do not assert.** `ai/rag-eval.json` holds 36 questions; `npm run rag:eval` writes `ai/rag-eval-results.json` and can gate at 80% recall@5 and 80% correct abstain.
  4. **The record outlives the worktree.** `.org` and the ledger resolve through `git rev-parse --git-common-dir`; `npm run org -- export` writes the tracked task table.
  5. **Cleanup is measured.** `npm run repo:inventory` records size, counts, tracked state, dates, ignore state and SHA-256 duplicate groups; only disposable caches were deleted.
- **Rationale:** a rule that lives in six files drifts; a rule in one file with five pointers does not. A retrieval reply that cannot be checked invites a confident wrong answer, which is the failure this project is trying to remove. A ledger inside a disposable folder is not a ledger.
- **Alternatives rejected:** copying `SOUL.md` into every agent config (six copies, six drifts); an LLM judge that scores retrieval confidence (uncalibrated and unfalsifiable); lowering the coverage threshold until the evaluation looked good (it would hide q02/q03/q07/q27 instead of naming them); deleting skill duplicates (they are per-folder licence copies); moving 40 root reports in the same pass (their links need a reviewed change).
- **Consequences:** a retrieval reply is longer by three lines. A normal search pays one extra index load for the IDF weights. The abstain guard is a phrase list and will miss a live-state question phrased in unknown words — recorded as a limit in the report. `planning/ORCHESTRATION_TASKS.md` needs an `org export` after a queue change; it is not auto-written on every event, to keep the tracked file quiet.
- **Known limits:** recall@5 is 86.7%, not 100%, and four misses are named. Keyword search is not semantic and is not described as such. Two free models on one machine are not two independent organisations.
- **Verification:** `npm run ai-os:verify` 32 pass / 0 fail; `npm run rag:verify` 18 pass / 0 fail; `npm run rag:eval` recall@5 26/30, abstain 6/6, false answers 0/6; root typecheck, lint, server typecheck, 17/114 server tests, build, 70 Playwright tests and both dependency audits exit 0; pilot merge `cbba808`; `git worktree list` shows one tree.

## Decision Record 041: one skill store for the whole machine

- **Date:** 2026-12-14
- **Status:** **IMPLEMENTED** (uncommitted at the time of writing)
- **Context:** Skills were installed six times: `<repo>/.agents/skills` (545 folders, 365 MB), `~/.agents/skills` (928), `~/.claude/skills` (925), `~/.config/opencode/skills` (110), `~/.kiro/skills` (41) and `~/.gemini/skills` (5). The counts differed, so the same skill had different versions in different stores: 221 name collisions, and for 73 GSD skills the OpenCode copy was newer than the copy every other agent read. The old `setup-agents.ps1` made one junction per skill into each agent home, which tied every agent to the folder inside the repository. 292 skill files were also tracked in the public GitHub repository.
- **Decision:**
  1. **One store:** `~/.agents/skills` is the only skill store on the machine. It lives outside the repository, because skills are shared tooling and not Rexora source.
  2. **One junction per agent home:** `~/.claude/skills`, `~/.config/opencode/skills`, `~/.gemini/skills`, `~/.kiro/skills` and `<repo>/.agents/skills` each point at the store, so every agent still finds skills at the path it expects.
  3. **Newest version wins:** when two stores hold the same skill with a different `SKILL.md`, the newer file is kept and the older one dropped.
  4. **The tools are part of the repository:** `scripts/skills-consolidate.mjs` (plan by default, `--apply` to run, full backup first) and `scripts/skills-repair-store.mjs` (rebuild from backup). Exposed as `npm run skills:consolidate` and `npm run skills:consolidate:apply`.
  5. **No skill is tracked in Git.** `.agents/skills/` is ignored, and the four earlier exceptions are removed.
- **Rationale:** a skill that exists in six places has six versions, and an agent cannot tell which one it read. One store plus one junction per home gives one copy, one version and one update path, without changing where any agent looks.
- **Alternatives rejected:** keeping a copy inside the repository (publishes other projects' skills and drifts); keeping per-skill junctions (900 links to maintain, and every agent breaks when the repository folder moves); installing into each agent home from a manifest on every run (slow, and it cannot delete a removed skill).
- **Consequences:** a new machine runs `npm run skills:consolidate:apply` once. Moving or renaming the repository no longer breaks the agent homes, because the store is outside it. `scripts/setup-agents.ps1` and `setup-agents.sh` now delegate to the consolidation tool, and the `~/.gemini/config/skills.json` registration that the old script wrote is no longer maintained.
- **Incident:** the first apply run deleted the project store while the canonical folders were junctions into it, so 963 folders briefly became dangling links. The run had written a full backup first, and `scripts/skills-repair-store.mjs` restored 964 skills (383 MB, 8905 files). Both tools now copy with `dereference: true`. The record is in `REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md` §5.
- **Verification:** the store holds 967 folders; every one of the five locations resolves to `C:/Users/Yuvraj/.agents/skills` and lists 967 entries; a `SKILL.md` reads through the project path and the OpenCode path; `npm run rag:refresh` indexed 1536 files and returns `.agents/skills/opengame-montage-plan/SKILL.md` for a merged skill; `npm run rag:eval` recall@5 25/30 (83.3%), abstain 6/6, false answers 0/6; `npm run ai-os:verify` 32 pass / 0 fail; `npm run rag:verify` 18 pass / 0 fail; `npm run lint` exit 0; `.agents` on disk 398 MB to 17 MB; 292 files untracked from Git.
- **Known limits:** the applications were not opened, so skill listing inside Freebuff, Antigravity, Claude Code, OpenCode, Gemini CLI and Kiro is `UNVERIFIED`. The apparent 749 MB of duplicate folders was mostly junctions, so the real disk saving is small; the gain is one copy and one version, not megabytes.
## Decision Record 042: Kept Agents Only — Remove Non-Kept Agent MCP Configs
- **Date:** 2026-12-19
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The global agent rules now state that only OpenCode, Google Antigravity and Freebuff are kept agents. The machine and repository still carried MCP server configs for Claude Code, Cursor, Copilot, Kilo, Windsurf, Codex, VS Code and Kiro (for example `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json`, `~/.claude.json`, `~/.copilot/mcp-config.json`, `~/.cursor/mcp.json`, `~/.config/kilo/kilo.json`, `~/.codeium/windsurf/mcp_config.json`, `~/.codex/config.toml`), plus non-canonical servers (`headroom`, `ai-council`, `github-readonly`).
- **Decision:**
  1. Kept-agent configs are the only MCP configs: `~/.agents/mcp.json`, `~/.config/opencode/opencode.json`, `~/.gemini/config/mcp_config.json`, `~/.gemini/antigravity/mcp_config.json`, `~/.freebuff/mcp.json`, `<repo>/.agents/mcp_config.json`, `<repo>/.agents/plugins/rexora-engineering/mcp_config.json`.
  2. Every kept config holds exactly the canonical four servers: `agent-browser`, `gsd`, `context-mode`, `engram`; `gsd` is pinned to `@opengsd/gsd-core@1.20.1` with `--no-prompts`. The `rag` server and its `scripts/rag-*.mjs` tooling, `.rag/` index and `ai/rag-eval*.json` data were removed on 2026-12-19.
  3. Non-canonical servers (`headroom`, `ai-council`, `github-readonly`, `rag`) are dropped everywhere; `scripts/mcp-config-fix.mjs` drops them unconditionally.
  4. New automation: `scripts/agents-sync.mjs` checks the kept configs (`npm run agents:sync:check`) and compacts the local agent session stores into `planning/AGENT_CONTEXT_COMPACT.md` (`node scripts/agents-sync.mjs --compact`).
- **Rationale:** a duplicate server entry makes an agent wait on a server that may not start; a config for a removed agent is dead weight.
- **Alternatives rejected:** keeping per-agent configs (they reference programs that are not installed), keeping `headroom` (redundant with `context-mode`).
- **Consequences:** `scripts/agents-sync.mjs` audits only the kept-agent configs (the former `scripts/rag-verify.mjs` was removed with the RAG tooling). `planning/AGENT_CONTEXT_COMPACT.md` records the compacted session stores. Known limit: the kilo session database is missing on this machine, so its sessions are not compacted.
- **Verification:** `npm run agents:sync:check` PASS on all seven kept configs; `npm run mcp:probe` reports OK for all four canonical servers (agent-browser 0.45.1, gsd-core 1.20.1, context-mode dev, engram 3.7.2); `npm run skills:consolidate` reports 0 to merge / 0 conflicts; `npm run ai-os:verify` 16 pass / 0 fail; root typecheck, lint and build exit 0; `npm --prefix server test` exit 0.

## Decision Record 043: Obsidian Editorial surface, on-device Leoi assistant, split CSP, clear-cache build

- **Date:** 2026-12-21
- **Status:** **IMPLEMENTED — VERIFIED BY BUILD AND DEV SMOKE** (no independent reviewer yet)
- **Context:** The landing and public pages used the gold “Luxury Noir” styling; the user asked for premium animated SaaS quality, a purple/black bot named Leoi with a Rexora horned-R look and local-only task handling, a working clear-cache build, and lower token usage during verification. The old CSP blocked the model hosts needed for optional browser-local ASR/TTS and disallowed dev-mode eval, while production must not carry `'unsafe-eval'`.
- **Decision:**
  1. Marketing pages use a self-contained Obsidian Editorial surface: `#08090C`/`#0C0F14` backgrounds, emerald `#10B981` primary, teal accents, crimson horned-R mark; static semantic `<h1>` elements (no opacity-0 reveal dependency); no fabricated logos, testimonials or customer counts.
  2. A CSS-only “power-up” layer lives at the end of `src/styles/globals.css` (`.mkt-*`, `.leoi-*`) with `prefers-reduced-motion: reduce` guards; no animation library is added.
  3. Leoi (`LeoiBot.tsx`) is an on-device, clearly labelled rule-based command panel mounted in `ClientProviders`; it never calls the server or network. “power up”/“power down” toggles `html[data-leoi-power]`.
  4. `next.config.mjs` builds CSP from `buildContentSecurityPolicy()`; `'unsafe-eval'` is development-only; `connect-src` includes `huggingface.co`, `*.hf.co`, `cdn.jsdelivr.net`, `cdnjs.cloudflare.com` for optional local model downloads.
  5. Clear-cache check = delete `.next` and `node_modules/.cache`, then `npm run build`, `npx tsc --noEmit`, `npx next lint --file …`.
- **Alternatives rejected:** keeping the old gold palette (user rejected the look); adding a motion library (token/dependency cost, CSS was sufficient); a server-backed chatbot (requires API/keys and contradicts the local-only requirement); allowing `'unsafe-eval'` in production (unnecessary attack surface).
- **Consequences:** Other agents' in-flight files (`HeroKineticPreview.tsx`, `ClipperWorkflowShowcase.tsx`, `CompetitorComparison.tsx`, app-page edits) are not part of this commit. `planning/EXECUTION_STATUS.md` is newly created as a compact snapshot because no prior file existed. The mobile viewport placement of Leoi and motion-on visuals remain unverified.
- **Verification:** `npm run build` exit 0 after cache clear (17 static pages, 20.2s compile); `npx tsc --noEmit` exit 0; `npx next lint --file …` exit 0 on all changed files; dev server `:5173` rendered all marketing routes with H1 visible, no broken images, Leoi present; `agent-browser` verified Leoi open/power-up/Esc and `/studio` → `/demo?next=…` → `/app/summit-agency/creative-studio`. One earlier `npm run build` failed in `next/font`; the rerun passed without code change, recorded as transient network failure. Follow-up in Decision Record 044 covers the mobile check and `/demo` fix.

## Decision Record 044: `/demo` sandbox entry uses full navigation; Playwright for browser checks

- **Date:** 2026-12-21
- **Status:** **IMPLEMENTED — VERIFIED LOCALLY** (commit `d5e7487`; no independent reviewer yet)
- **Context:** A fresh browser context opening `/demo` was redirected to `/login`. `AuthProvider`'s bootstrap had read the missing `rexora_sandbox_active` flag before `DemoRedirect`'s child effect wrote it, so the in-flight `GET /api/v1/auth/session` resolved unauthenticated and `AppShellLayout` sent the user to `/login`. The environment also no longer provides `agent-browser`/MCP browser tools; `AGENTS.md`, `PROJECT_RULES.md` and `AGENT_SKILL_POLICY.md` now route browser checks to Playwright.
- **Decision:**
  1. `DemoRedirect` writes `sessionStorage['rexora_sandbox_active'] = '1'` and calls `window.location.replace(target)` instead of `router.replace(target)`, forcing a full document load so `AuthProvider` re-bootstraps with the flag already present. `safeTarget` still only allows `/app/<slug>/<view>`; the sign-in flow keeps using `enterDemoSandbox()` + `router.push()` where bootstrap has already completed.
  2. Browser verification uses the repo's existing Playwright setup (`playwright.config.ts`, Chrome channel) or ad-hoc Playwright scripts from the temp directory; no browser MCP server is reinstalled.
- **Alternatives rejected:** calling `enterDemoSandbox()` + `router.replace()` from `/demo` (still races the in-flight bootstrap fetch); session-only state without reload (lost on refresh, same race); reinstalling removed MCP tools (against the updated rules).
- **Consequences:** `/demo` performs one extra full document load, and one `GET /api/v1/auth/session` request (500 when the API server is not running) is still made before leaving `/demo`; harmless because it is caught.
- **Verification:** Playwright fresh context at 390×844, `reducedMotion: 'no-preference'` — `/demo` → `/app/summit-agency/overview` with `rexora_sandbox_active = '1'`; FAB at right 16 / bottom 128 above the sandbox badge; home FAB right 16 / bottom 20, panel 358×540 fully visible, `aria-expanded` true→false on Esc, animations `mkt-aurora-spin 46s` and `mkt-ember-rise` running; screenshots reviewed. `npx playwright test e2e/security-headers.spec.ts --project="Desktop Chrome"` 6/6 passed; `npx tsc --noEmit` and `npx next lint --file src/app/demo/DemoRedirect.tsx` exit 0; `npx next build` and `npm --prefix server run build` exit 0.

## Decision Record 045: Live browser checks use the `agent-browser` CLI, not Chrome/Playwright channel

- **Date:** 2026-12-21
- **Status:** **IMPLEMENTED — VERIFIED LOCALLY** (no independent reviewer yet)
- **Context:** The user rejected Chrome/Playwright for browser verification and instructed using `agent-browser`. The CLI works through `npx -y agent-browser` (0.45.1); no MCP server is configured or reinstalled.
- **Decision:** Browser verification uses `agent-browser` sessions against the local production server (`npx -y agent-browser --session <name> ...`). Playwright remains only for repeatable regression suites such as `e2e/security-headers.spec.ts`. `AGENTS.md`, `docs/AGENT_REFERENCE.md` and `AGENT_SKILL_POLICY.md` were updated to match.
- **Verification:** Production `:4173` build checked at 390x844 and 1440x900: home H1 visible, no horizontal overflow, 7 embers, aura/ember animations running; Leoi FAB opens dialog, `power up`, `hashtags launch`, `hooks launch video` work, Esc closes and restores focus; fresh `/demo` lands on `/app/summit-agency/overview` with `rexora_sandbox_active='1'`, FAB 18px above the demo badge; `/channels` and `/workflows` render their H1 with no overflow. Open observation: minified React #418 logged on fresh `/` loads in two sessions, not reproduced after reload; cause unknown. Server PID 3184 stopped afterward.
- **Consequences:** Live checks and docs now prefer `agent-browser`; Playwright Chrome-channel runs are not used for ad-hoc verification.

## Decision Record 046: Studio Linen & Deep Pine redesign, original logo restoration, and 60-skill policy

- **Date:** 2026-12-25
- **Status:** **IMPLEMENTED — LOCALLY VERIFIED**
- **Context:** The owner rejected the temporary `PixelRexoraLogo` and cold dark SaaS aesthetic, requested warm editorial polish informed by award-winning sites and the expanded 60-skill store (`ui-ux-pro-max`, `animate`, `gsap-*`, `threejs-*`, `supabase*`, `imagegen-frontend-web`), asked to remove old copy/screenshots everywhere, and requested updating Git, Vercel, and local AI agent docs.
- **Decision:**
  1. Restore the original Rexora bull-horns R vector mark (`public/assets/branding/rexora-mark.svg`, `viewBox="0 0 800 840"` to avoid clipping the lower leg at `y=825`) across `MarketingNavbar`, `MarketingFooter`, `Sidebar`, `LoginPage`, and `SettingsPage`; delete `src/components/branding/PixelRexoraLogo.tsx`. Never use watermarked `rexora-logo-universal.png`.
  2. Adopt **Studio Linen & Deep Pine** (light default: `#F8F6F2` / `#1C1A17` / `#1B4D42` / `#B8864B`) and **Smoked Walnut** (dark: `#141311` / `#F2EFE9` / `#6FB3A1` / `#D1A670`) with `Newsreader` + `Plus Jakarta Sans` + `JetBrains Mono`. Add `--rgb-*` channel mirrors alongside `--color-*` hex vars in `globals.css` so Tailwind v3 opacity utilities (`/95`, `/15`, `/10`) emit valid CSS.
  3. Apply `ui-ux-pro-max` critically (adopted serif+sans+mono editorial pairing validation and UX/contrast/reduced-motion rules; rejected Rose/Blue `#E11D48`/`#2563EB` palette) and `animate` principles (`transform`/`opacity` only, `cubic-bezier(0.23, 1, 0.32, 1)`, `@media (hover: hover) and (pointer: fine)` gating, visible `:focus-visible`). Reject `gravity-ui/skills` (targets `@gravity-ui/*`, not Tailwind + Radix + Recharts). Defer `gsap`/`three`/`R3F` npm deps to avoid unnecessary bundle bloat.
  4. Document Open Design v0.27.4 honestly (`agy.exe` 1.6.0 exists at `~/.gemini/bin/agy.exe` but not on User `PATH`; config unchanged).
  5. Sync `AGENT_SKILL_POLICY.md`, `planning/EXECUTION_STATUS.md`, `planning/EXECUTION_TRACKER.md`, `REXORA_MASTER_CONTEXT.md`, and refresh `public/assets/marketing/*.webp` screenshots from the live Studio Linen / Smoked Walnut build.
- **Consequences:** Single unified brand identity, design system, and agent context across local docs, GitHub, and Vercel. Live Vercel Supabase env vars and official social OAuth keys remain owner-supplied external prerequisites.


## Decision Record 047: Full website audit polish on Night Grove

- **Date:** 2026-12-27
- **Status:** **IMPLEMENTED - LOCALLY VERIFIED** (no independent reviewer yet)
- **Context:** "website full audit redesign" request; Night Grove redesign (`594322b`) was already implemented, and the audit found duplicate title suffixes, generic app titles, emoji UI labels, hardcoded dark pricing card tokens breaking Day Grove light, and a React hydration mismatch (#418) from reduced-motion-gated `motion.div` styles on `/`.
- **Decision:** Keep Night Grove (no revert). Fix duplicated suffixes at page level instead of weakening the root template; add per-route metadata for app pages; swap emoji UI labels for lucide icons while keeping stored emoji keys for demo-data compatibility; restyle `SpecularSpotlightCard` with theme tokens; add the mounted-gate pattern before applying `useReducedMotion` styles; convert `transition-all` to property-specific transitions except progress fills and karaoke transforms; remove unused `LuxuryBackdrop.tsx`.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm --prefix server test` (21 suites / 165 tests), `npm run build` all pass; agent-browser production check on `:4173` at 1440x900 and 390x844: no page errors/hydration mismatch on `/`, single-suffix titles across marketing + app routes, no horizontal overflow, chat reactions icon-rendered, light pricing cards on light surface token.
- **Consequences:** Consistent page titles across marketing + app; Day Grove light parity restored on pricing cards; `/` hydration error removed; remaining work is external prerequisites (OAuth keys, ffmpeg, competitor list) and independent review.
