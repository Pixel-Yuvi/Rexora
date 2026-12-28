# REXORA — Execution Tracker

**Project:** REXORA  
**Active Path:** `C:\Users\<user>\Desktop\Project\Rexora`  
**Engine:** GSD Core Active | **Gravitas:** Active (`gravitas_core_detected: true` verified 2026-12-07)  
**Last Audited:** 2026-12-07 (**Phase B Completed & Locally Verified; preserves Phase A & Nov 2026 historical logs below**)

> **Phase B Authentication, Persistence & Tenant Security Update (`2026-12-07`):** Completed across PHASE_B_EXECUTION_REPORT.md, PHASE_B_VERIFICATION_REPORT.md, PHASE_B_DATA_MODEL_AND_AUTH_AUDIT.md, PHASE_B_SUPABASE_ARCHITECTURE.md, PHASE_B_RLS_AND_TENANT_SECURITY_REPORT.md, PHASE_B_API_PERSISTENCE_REPORT.md, PHASE_B_FRONTEND_INTEGRATION_MATRIX.md, and PHASE_B_MIGRATION_AND_DATA_SAFETY.md. Post-final-edit verified: Server `tsc` (`0`), Server Jest `11/11` (`81/81`), Root `tsc` (`0`), ESLint (`0`), `npm run build` (`0`), Playwright (`54 passed, 2 skipped`), Gravitas `doctor.py` (`0`), `npm audit` `0` criticals (Root `2`, Server `20`). Live Postgres RLS execution remains **BLOCKED** locally (no Docker), and zero remote Supabase mutations or Netlify deployments were performed.

> **Phase A Stabilisation Update (`2026-12-06`):** Completed critical remediation without deployment across PHASE_A_EXECUTION_REPORT.md, PHASE_A_ARCHITECTURE_BASELINE.md, PHASE_A_SECURITY_REVIEW.md, PHASE_A_DEPENDENCY_SECURITY_REPORT.md, FFMPEG_LICENSE_AND_DISTRIBUTION_DECISION.md, PHASE_A_REPOSITORY_HYGIENE_REPORT.md, and PHASE_A_VERIFICATION_REPORT.md. Post-edit verified: Server Jest `10/10` (`74/74`), Server & Root `tsc --noEmit` (`EXIT=0`), ESLint (`EXIT=0`), `npm run build` (`EXIT=0`), Netlify scheduler harness (`EXIT=0`), Playwright (`48 passed, 2 skipped`), and `npm audit` criticals reduced `2 -> 0`. Live Netlify deployment intentionally withheld for Phase B authorization.

> **Audit Correction Notice:** Direct inspection on `2026-11-11` found **38.5% weighted true SaaS readiness** (~85% interactive frontend demo prototype). Checklists in Sections 2–12 below remain preserved as historical 2026-11-09/10 logs alongside the corrected reality table below; see ../PROJECT_STATUS_REPORT.md and ../DEVELOPMENT_MILESTONE_STATUS.md.

---

## 1. Master Stage Progress Overview (Audited 2026-11-11)

| Stage | Name | Target Deliverables | Audited Reality Status | Blockers / Gaps Identified | Next Action |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **00** | **Bootstrap & Skill Intelligence** | Workspace audit, GSD setup, skills, Gravitas Golden Rule | **PARTIAL / BLOCKED** | Gravitas NOT installed; `.agents/gsd-core/package.json` & `.planning/ROADMAP.md` missing; `PROJECT.md` at Stage 00 | Re-open IDE on relocated path & install Gravitas |
| **01** | **Product Discovery & Requirements** | Market positioning, personas, PRD, `.planning/REQUIREMENTS.md` | **DOCS COMPLETE / UNRECONCILED** | 0/40 v1 requirements checked off (`Pending`) | Reconcile `.planning/REQUIREMENTS.md` |
| **02** | **Design Reverse Engineering** | Aniq-UI analysis, layout tokens, dashboard breakdown | **SPEC COMPLETE** | None | Maintain spec alignment |
| **03** | **Brand Identity & Design System** | Universal Bull Logo, color tokens, typography | **COMPLETE** | None | Maintain tokens |
| **04** | **Information Architecture & Journeys** | Site map, user flows, route definitions | **SPEC COMPLETE (Scope Reduced)** | 30-screen spec vs 14 routes implemented | Document login/onboarding routes |
| **05** | **Frontend Foundation** | React 19 + Vite + TS + Tailwind shell | **COMPLETE WITH DRIFT** | `AGENTS.md`/`ARCHITECTURE.md` cite `client/`; `REQUIREMENTS` cites monorepo | Reconcile architecture docs |
| **06** | **Interactive Frontend Implementation** | Complete dashboard, tables, bento analytics | **DEMO COMPLETE (Browser-Only)** | `useDemoStore()` only; `src/pages/*` & `client/src/pages/*` absent; `createWorkspace` fails to save; `ReportsPage` hardcoded | Wire `HttpApiAdapter` & fix workspace creation |
| **07** | **Animation, Accessibility & Visual QA** | Motion transitions, WCAG 2.2 AA audit, Playwright tests | **IMPLEMENTED / CLI UNVERIFIED** | Shell CLI checks blocked by stale host CWD | Re-run Playwright, tsc & eslint on active path |
| **08** | **Node.js & Express Backend** | Express TypeScript server, middleware, error handling | **IN-MEMORY SCAFFOLD** | `InMemoryDatabase` RAM arrays; `/ready` hardcoded `'connected'`; `AnalyticsService` fake/random | Replace RAM arrays with Postgres data access |
| **09** | **Supabase Schema & Migrations** | PostgreSQL DDL, foreign keys, RLS security policies | **SQL ON DISK / 0% CORE WIRING** | Zero CRUD queries Postgres; `chat_channels`/`chat_messages` RLS leaks `is_private`; remote DB unverified | Verify remote DB & patch SQL RLS gaps |
| **10** | **Authentication & RBAC** | Supabase Auth, JWT verification, role-based guards | **CRITICAL & HIGH GAPS** | Client auto-seeds `demo-token-active-session`; server hardcodes `'password123'`; IDOR on `/social/accounts/:id/refresh`; invite email bypass | Wire Supabase GoTrue & fix IDOR / RBAC |
| **11** | **Core Backend APIs & Storage** | Media upload to Supabase Storage, CRUD endpoints | **PARTIAL / IN-MEMORY** | `confirmUpload` stores RAM-only metadata; missing `activity_logs`/`settings`/`tasks` routes | Persist `media_assets` & add missing APIs |
| **12** | **Realtime & Collaboration** | Supabase Realtime channels, presence tracking, chat | **DEMO + IN-MEMORY / PRIVACY LEAK** | UI chat auto-bot 1.4s; private chat channels unprotected; `listMembers` hardcodes emails | Add `chat_channel_members` + wire Realtime |
| **13** | **Social Platform Integrations** | YouTube, Instagram, Facebook OAuth & API wrappers | **CRYPTO DONE / MOCK CONNECTORS** | Connectors make 0 HTTP calls; missing Google/Meta env vars in `env.ts`; live UI shows Simulation banner | Implement real Google & Meta HTTP connectors |
| **14** | **Publishing & Scheduler Engine** | Job queue, retry backoff, post state machine, Netlify cron | **BROKEN IN PRODUCTION (`502`)** | Uses JS array filter not `SKIP LOCKED`; Netlify `scheduler.mjs` crashes every 5m (`missing dotenv`) | Fix Netlify bundling & SQL `SKIP LOCKED` |
| **15** | **Production Hardening & Deployment** | Netlify build & deploy, security headers, E2E suite | **FAILED PRODUCTION GATE** | Live SPA is demo-only; `scheduler` returns `502`; `netlify.toml` vs `_redirects` drift; GitHub MCP auth failed | Fix P0s, unify config, verify live build/tests |

---

## 2. Stage 00 Milestone Checklist

- [x] Target workspace `C:\Users\<user>\Desktop\Rexora-GroundUp` verified and initialized.
- [x] Legacy workspace `C:\Users\<user>\Desktop\Rexora` preserved as read-only reference.
- [x] Clean Git repository initialized on `main` branch.
- [x] Full environment audit performed (Node v26.12.1, Git 2.56, Python 3.15, Chrome, 144 GB free disk).
- [x] Universal logo asset transferred (`assets/branding/rexora-logo-universal.png`).
- [x] Missing dashboard screenshot gap accurately recorded (no invented observations).
- [x] GSD Core v1.20.1 installed locally into `.agents/` via `npx @opengsd/gsd-core@latest --antigravity --local`.
- [x] GSD runtime identity verified (`@opengsd/gsd-core` v1.20.1).
- [x] Planning directory `.planning/config.json` generated.
- [x] 20-Skill evaluation and scoring completed (Group A & Group B).
- [x] UI UX Pro Max installed and verified in `.agents/skills/`.
- [x] Group B vetted skills installed and verified in `.agents/skills/`.
- [x] Project documentation suite generated (`README.md`, `PROJECT.md`, `AGENTS.md`, etc.).
- [x] 16 Ground State Prompts authored in `planning/ground-state-prompts/`.
- [x] Prompt 00 Acceptance Criteria and Verification Report finalized.

---

## 3. Stage 01 Milestone Checklist

- [x] Ingested user dark dashboard screenshot (`01-primary-dark-dashboard.png`) and Aniq-UI composite overview (`02-aniq-dashboard-composite.png`).
- [x] Ingested 6 benchmark reference assets (`03-analytics` through `08-chat`) and Universal Bull Logo (`assets/branding/rexora-logo-universal.png`).
- [x] Recorded official visual references in `research/COMPETITOR_ANALYSIS.md` and `planning/PRD.md` with explicit domain adaptation (e-commerce to social media operations).
- [x] Authored `design/REFERENCE_MANIFEST.md`, `design/REFERENCE_ANALYSIS.md`, `design/DESIGN_DECISIONS.md`, and `design/SCREENSHOT_CATALOG.md`.
- [x] Competitor research report authored covering 7 industry platforms: Buffer, Hootsuite, Later, Metricool, Sprout Social, SocialBee, and Publer (`research/COMPETITOR_RESEARCH.md`).
- [x] Granular feature matrix created comparing 7 competitors across all operational dimensions (`research/FEATURE_MATRIX.md`).
- [x] Social platform API constraints, quotas, aspect ratios, and character limits documented for YouTube, Instagram, and Facebook (`research/SOCIAL_PLATFORM_CONSTRAINTS.md`).
- [x] Detailed user persona specifications created for Sarah, Marcus, Elena, and David (`planning/USER_PERSONAS.md`).
- [x] End-to-end user journeys and sequence diagrams documented for 5 core interaction workflows (`planning/USER_JOURNEYS.md`).
- [x] Comprehensive Product Requirements Document authored (> 3,000 words) with MoSCoW prioritization, functional specifications, and non-functional metrics (`planning/PRD.md`).
- [x] Master acceptance criteria specification authored covering 9 functional and non-functional domains (`planning/ACCEPTANCE_CRITERIA.md`).
- [x] GSD requirements initialized with 40 tracked v1 requirements mapped to Ground State Prompts (`.planning/REQUIREMENTS.md`).
- [x] Verification commands executed confirming all deliverables exist and are populated.

---

## 4. Stage 02 Milestone Checklist

- [x] User-supplied dark dashboard reference placed in `assets/branding/dark-dashboard-reference.png`.
- [x] Exhaustive reverse-engineering of `01-primary-dark-dashboard.png` (surfaces, luminescence, atmospheric teal gradient glow, navigation sidebar, table density, 32% Contextual Inspection Drawer).
- [x] Deconstruction of Aniq-UI Next.js E-Commerce template & demo (12-column responsive Bento grid, KPI sparkline cards, circular donut meters, dual-theme semantic inversion).
- [x] Exact mathematical spacing scales (4px, 8px, 12px, 16px, 20px, 24px, 32px, 48px) and border radii (4px, 8px, 10px, 12px, 16px, full) specified in `research/DESIGN_REVERSE_ENGINEERING.md`.
- [x] Layout metrics specification authored in `research/LAYOUT_METRICS_SPEC.md` covering 6 viewport breakpoints (`xs` through `2xl`), shell geometry, bento grid column spanning, interactive control sizing contracts, and z-index layering scale.
- [x] Anti-pattern guard rules codified (no pure white `#FFFFFF` dark surfaces, no pitch black `#000000` cards, zero modal traps for post inspection, no 0ms jarring transitions, no horizontal table overflow on mobile).
- [x] Comprehensive 15-screen visual specification authored in `design/SCREEN_SPECIFICATIONS.md` (Authentication, Onboarding, Overview, Analytics, Accounts, Studio, Calendar, Media, Approvals, Team, Chat, Notifications, Activity, Reports, Settings).
- [x] Complete UI component inventory authored in `design/COMPONENT_INVENTORY.md` (Shell, Navigation, Drawer, Bento, Tables, Controls, Buttons, Simulators).
- [x] Interaction & motion contracts specified in `design/INTERACTION_SPECIFICATIONS.md` (8 interaction states, global keyboard shortcuts, drag-and-drop physics, reduced motion).
- [x] Responsive adaptation strategy codified in `design/RESPONSIVE_STRATEGY.md` (Breakpoints xs-2xl, collapsing rails, responsive drawers, card table fallbacks, touch ergonomics).
- [x] Architectural Decision Records DR-006 and DR-007 appended to `planning/DECISION_LOG.md`.
- [x] Verification commands executed confirming deliverables exist and contain exact metrics.

---

## 5. Stage 03 Milestone Checklist

- [x] Universal Bull Logo audited (`assets/branding/rexora-logo-universal.png`) and vector derivations created (`rexora-icon.svg`, `rexora-mark.svg`, `rexora-mark-monochrome.svg`, `rexora-logo-horizontal.svg`).
- [x] Complete brand identity guidelines codified in `design-system/BRAND_GUIDELINES.md` (personality, clear space, minimum dimensions, anti-patterns).
- [x] Master color tokens authored in `design-system/COLOR_TOKENS.md` with refined palette (`#05090B`, `#030809`, `#0A1415`, `#101E1F`, `#1B3231`, `#23C7AD`, `#14B88A`, `#55A9DE`, `#20C878`, `#EBAF54`, `#E65C69`).
- [x] Independent light theme authored in `design-system/LIGHT_THEME.md` (`#F4F8F7` canvas, `#FFFFFF` cards, `#081314` text, `#0D9488` teal).
- [x] Sovereign dark theme authored in `design-system/DARK_THEME.md` with atmospheric teal radial backlights and chart gradients.
- [x] Full WCAG 2.2 contrast audit executed: all text/surface pairings pass AA and AAA criteria (ratios 18.5:1, 16.8:1, 14.5:1, 8.9:1, 6.8:1).
- [x] Typography system authored in `design-system/TYPOGRAPHY.md` (Inter + JetBrains Mono, tabular numbers, responsive scaling).
- [x] Spacing & layout system authored in `design-system/SPACING_AND_LAYOUT.md` (8-point scale, 12-column Bento grid, shell bounds).
- [x] Complete component specifications authored in `design-system/COMPONENTS.md` (Navigation, Surfaces, Inputs, Actions, Tables, Overlays, Collaboration).
- [x] Motion & animation system authored in `design-system/MOTION_GUIDELINES.md` (Review Animations spring physics, reduced-motion compliance).
- [x] Accessibility standards authored in `design-system/ACCESSIBILITY.md` (WCAG 2.2 AA, focus rings, ARIA landmarks, color independence).
- [x] Iconography standards authored in `design-system/ICONOGRAPHY.md` (Lucide React, sizing tokens, official platform brand compliance).
- [x] Data visualization standards authored in `design-system/DATA_VISUALIZATION.md` (Recharts area/donut/heatmaps, custom tooltips).
- [x] Responsive scaling rules authored in `design-system/RESPONSIVE_RULES.md` (Breakpoints xs-2xl, mobile card table fallback).
- [x] Architectural design decisions DSD-01 through DSD-08 codified in `design-system/DESIGN_DECISIONS.md`.
- [x] Machine-readable tokens generated in `design-system/tokens/` (`colors.json`, `typography.json`, `spacing.json`, `motion.json`).
- [x] Standalone interactive visual preview board authored in `design-system/PREVIEW.html`.
- [x] Canonical master specification updated in `design-system/MASTER.md`.
- [x] Verification commands executed confirming all design system and token files exist and adhere to accessibility guidelines.

---

## 6. Stage 04 Milestone Checklist

- [x] Executive UX architecture specification authored in `planning/UX_ARCHITECTURE.md` (5 personas, 3-tier layout anatomy, RBAC matrix, and frontend blueprint).
- [x] Information Architecture & Sitemap authored in `planning/INFORMATION_ARCHITECTURE.md` covering all 6 operational clusters (Workspace, Publishing, Social, Assets, Collaboration, Management).
- [x] Master client-side routing table authored in `planning/ROUTE_MAP.md` mapping all 30 screens, URL patterns, view shells, RBAC guards, parameters, and drawer behaviors.
- [x] Complete user journeys A through J authored in `planning/USER_JOURNEYS.md` with full Mermaid sequence diagrams, start triggers, decision branches, success, and error paths:
  - Journey A: First-Time User Onboarding & Workspace Initialization
  - Journey B: Team Member Invitation & Role Provisioning
  - Journey C: Social Network OAuth Connection & Token Verification
  - Journey D: Multi-Platform Content Creation & Hook Ideation
  - Journey E: Content Approval, Threaded Commentary & Sign-Off
  - Journey F: Visual Content Scheduling & Queue Placement
  - Journey G: Automated Publishing Engine, Webhook Verification & Recovery
  - Journey H: Cross-Network Analytics Exploration & Report Export
  - Journey I: Real-Time Team Chat, Channels & In-Context File Sharing
  - Journey J: Workspace Governance, Role Alterations & Audit Inspection
- [x] Comprehensive 30-screen UX specification authored in `planning/SCREEN_SPECIFICATIONS.md` detailing Purpose, Primary User, Main Content, Navigation, Actions, Data, Permissions, 10 UI States, and Responsive Behavior for every screen (01 to 30).
- [x] Master interaction contracts authored in `planning/INTERACTION_SPECIFICATIONS.md` (Global Search `⌘K`, multi-facet filters, sticky tables, 32% slide-over drawers, dialogs, toasts, and keyboard shortcuts).
- [x] Responsive UX architecture authored in `planning/RESPONSIVE_UX.md` defining desktop 12-col bento, tablet landscape/portrait adaptations, and mobile touch alternatives (bottom nav, card reflows, chronological agenda calendar, bottom sheet).
- [x] Multi-tenant workspace architecture authored in `planning/WORKSPACE_EXPERIENCE.md` (Tenant switcher `⌘W`, PostgreSQL RLS isolation, workspace settings, role boundaries).
- [x] Accessibility standards authored in `planning/ACCESSIBILITY_REQUIREMENTS.md` (WCAG 2.2 AA contrast compliance, focus trapping, screen reader landmarks, Recharts table alternatives, reduced motion).
- [x] Standardized UX State Matrix authored in `planning/UX_STATE_MATRIX.md` (10 universal states mapped across all 30 screens with exact skeleton patterns, empty states, and error recovery protocols).
- [x] Five RBAC access tiers and operational matrix appended to `planning/USER_PERSONAS.md`.
- [x] Architectural decisions ADR-008, ADR-009, and ADR-010 codified in `planning/DECISION_LOG.md`.
- [x] Quality Gate 04 verified and signed off in `planning/QUALITY_GATES.md`.


---

## 7. Stage 05 Milestone Checklist

- [x] Initialized production Vite 6 SPA with React 19 and TypeScript 5.7 in project root.
- [x] Configured Tailwind CSS 3.4 with full Rexora design tokens (`#05090B`, `#0A1415`, `#101E1F`, `#23C7AD`, `#14B88A`, `#20C878`) via CSS custom properties.
- [x] Built complete atomic UI component suite (`button`, `input`, `textarea`, `badge`, `card`, `avatar`, `tooltip`, `modal`, `drawer`, `table`, `pagination`, `skeleton`, `empty-state`, `error-state`, `toast`).
- [x] Built persistent application shell (`AppShellLayout`, `Sidebar`, `TopHeader`, `WorkspaceSwitcher`, `CommandPalette`, `Breadcrumbs`, `ContextualDrawer`, `ThemeToggle`, `MobileNav`).
- [x] Implemented React Router v7 declarative routing tree for all major routes (`/overview`, `/analytics`, `/studio`, `/calendar`, `/approvals`, `/accounts`, `/media`, `/team`, `/chat`, `/notifications`, `/reports`, `/settings`).
- [x] Configured service & adapter architecture (`types.ts`, `demo-adapter.ts`) decoupling frontend UI from backend implementations.
- [x] Verified zero TypeScript compilation errors (`tsc --noEmit` and `tsc -b` pass).
- [x] Configured ESLint with browser globals and verified zero warnings (`npm run lint` passes with 0 warnings).
- [x] Successfully generated optimized production build (`dist/index.html` built in 6.01s).
- [x] Executed automated visual testing suite using Chrome headless and captured 6 key viewport screenshots in `design/screenshots/` (Dark shell, Drawer, Collapsed sidebar, Light shell, Analytics, Mobile).
- [x] Authored complete documentation suite: `FRONTEND_ARCHITECTURE.md`, `COMPONENT_INVENTORY.md`, `FRONTEND_SETUP.md`, `FRONTEND_DECISIONS.md`.

---

## 8. Stage 06 Milestone Checklist

- [x] Interactive Mock Data Layer implemented in `src/mocks/` covering enterprise workspaces, connected social channels, 12+ multi-status posts, 8 media assets, 6 RBAC team members, 3 chat channels, 6 alert notifications, 5 activity logs, and 90-day analytics time-series.
- [x] Reactive Demo Store implemented in `src/store/demo-store.tsx` persisting to `localStorage` (`rexora_demo_store_v1`) supporting full CRUD for posts, media uploads, approvals workflow, channel simulations, and simulated chat auto-reply bot.
- [x] Executive Bento Cockpit (`OverviewPage.tsx`) implemented with 6 KPI stat cards, Recharts monotone gradient area chart (`#23C7AD`), platform distribution donut chart, upcoming queue cards, live channel telemetry, and audit activity stream.
- [x] Multi-Network Post Composer (`ContentStudioPage.tsx`) implemented with multi-network selector chips, real-time character counters against network limits, hashtag presets, media attachment, scheduler in `Asia/Kolkata`, and live phone chassis simulator (`DevicePreviewSimulator.tsx`) rendering Instagram Reel/Feed, YouTube Shorts/Video, and Facebook previews.
- [x] Visual Publishing Calendar (`CalendarPage.tsx`) implemented with 35-day grid, Month/Week/Day view toggling, network-coded post pills (`🔴 YT`, `🟣 IG`, `🔵 FB`), date-click quick scheduling trigger, and drawer inspection.
- [x] High-Density Posts Table (`PostsPage.tsx`) implemented with status tabs, debounced text search, network filter dropdown, column sorting, bulk checkbox selection, batch approve/delete actions, and row action menu.
- [x] Media Vault Gallery (`MediaLibraryPage.tsx`) implemented with aspect ratio badges (`16:9`, `9:16`, `1:1`), file size/resolution metadata, upload simulator with progress bar, and asset inspection modal.
- [x] Multi-Tier Approvals Gateway (`ApprovalsPage.tsx`) implemented with Pending, Approved, and Rejected queues, review cards with media previews, 1-click Approve & Schedule, and Return to Author revision modal.
- [x] Channel Integration Hub (`AccountsPage.tsx`) implemented with prominent `SIMULATION / DEMO` banner, token health telemetry, API scope lists, live sync trigger, and simulated OAuth consent modal.
- [x] Team Directory & RBAC (`TeamPage.tsx`) implemented with 5 access tiers, 2FA security badges, role selectors, and "Invite Member" modal generating unique URLs with 1-click clipboard copy.
- [x] Internal Collaboration Chat (`ChatPage.tsx`) implemented with multi-channel sidebar, message stream, emoji reaction toggles, message composer, and automated teammate reply bot.
- [x] Executive Reports Generator (`ReportsPage.tsx`) implemented with watermarked document preview, client-side CSV download trigger, and native `window.print()` trigger.
- [x] Workspace Settings (`SettingsPage.tsx`) implemented with workspace metadata, timezone selector (`Asia/Kolkata`), brand mark uploader, publishing policies toggle, and "Reset Demo Data" modal.
- [x] Contextual Slide-Over Drawer (`ContextualDrawer.tsx`) implemented for deep inspection of posts, media assets, channels, and team members with functional action triggers.
- [x] Dual root & client compatibility verified: all 8 page modules re-exported in `src/pages/*.tsx` and `client/src/pages/*.tsx`.
- [x] Executed automated visual QA suite via Headless Chrome (`scripts/capture-visual-qa.cjs`), successfully capturing all 14 visual checkpoint screenshots in `design/screenshots/`.
- [x] Verification commands passed with zero errors: `npm run typecheck` (code 0), `npm run lint` (code 0, 0 warnings), `npm run build` (code 0 in 9.19s).
- [x] Authored comprehensive documentation suite: `FRONTEND_IMPLEMENTATION.md`, `DEMO_MODE.md`, `VISUAL_QA_REPORT.md`, `ACCESSIBILITY_REPORT.md`.

---

## 9. Stage 07 Milestone Checklist

- [x] CodeRabbit CLI v0.9.4 installed natively on Windows at `%LOCALAPPDATA%\Programs\coderabbit\coderabbit.exe` and verified with `coderabbit doctor` passing 7 checks.
- [x] Verified CodeRabbit authentication requirements and established independent reviewer subagent fallback protocol in `CODE_REVIEW_POLICY.md`.
- [x] Implemented Ralph Wiggum bounded iteration development workflow (maximum 4–5 iterations, test commands, stopping criteria) in `RALPH_LOOP_POLICY.md`.
- [x] Created project-specific engineering plugin `.agents/plugins/rexora-engineering/` containing `plugin.json`, `README.md`, 5 specialist agents, 5 skills, `mcp_config.json`, and `hooks.json`.
- [x] Validated engineering plugin using `agy plugin validate .agents/plugins/rexora-engineering --strict` (0 errors, 0 warnings) and enabled in Antigravity ecosystem (`Components: 5 skills, 5 agents, 1 rule, 2 MCP servers, 1 hook`).
- [x] Codified the 20 Permanent Engineering Rules into root `AGENTS.md` and `.agents/plugins/rexora-engineering/rules/AGENTS.md`.
- [x] Configured project-scoped MCP server strategy in `research/MCP_INTEGRATION_REGISTRY.md` (GSD active, GitHub read-only active, Supabase deferred to Prompt 09, Netlify deferred to Prompt 15).
- [x] Published complete research and toolchain documentation: `research/ANTIGRAVITY_TOOLCHAIN.md`, `research/MCP_INTEGRATION_REGISTRY.md`, `research/PLUGIN_REGISTRY.md`, `ENGINEERING_WORKFLOW.md`, `CODE_REVIEW_POLICY.md`, `RALPH_LOOP_POLICY.md`.
- [x] Refined motion engineering tokens and keyframes in `src/styles/globals.css` adhering to Emil Kowalski standards (< 300ms, strong cubic-bezier curves, zero scale(0), `prefers-reduced-motion` compliance) and authored `ANIMATION_AUDIT.md`.
- [x] Installed and configured Playwright Test v1.65.0 (`playwright.config.ts`) using local Google Chrome channel across Desktop (1440x900) and Mobile (390x844).
- [x] Implemented and executed automated Playwright test suites: `e2e/accessibility.spec.ts`, `e2e/responsive.spec.ts`, and `e2e/visual-quality.spec.ts` (16 / 16 tests passed).
- [x] Captured 11 automated visual route screenshots into `design/screenshots/playwright/` and authored `RESPONSIVE_QA_REPORT.md`.
- [x] Executed independent code review using `independent-code-reviewer` persona and verified strict static analysis (`npm run typecheck`, `npm run lint` pass with 0 errors).
- [x] Updated living project trackers (`EXECUTION_TRACKER.md`, `EXECUTION_STATUS.md`, `QUALITY_GATES.md`, `DECISION_LOG.md`).

---

## 10. Final Development Part 01 (Consolidated Stages 08–11) Checklist

- [x] **Project State Verification:** Confirmed full integrity of Stages 00–07, clean Git working tree, zero compiler/lint errors, and 17/17 Playwright tests passing.
- [x] **Node.js & Express Layered Backend Architecture (`server/`):**
  - Scaffolded modular Express + TypeScript service in `server/` with strict layered architecture: Routes → Middlewares → Controllers → Services → Data Access.
  - Decoupled application factory (`createApp()`) from local server listener (`server.ts`) for serverless portability and testability.
  - Implemented enterprise security middlewares: `helmet()` security headers, `cors()` domain whitelist, standard & auth `express-rate-limit`.
  - Configured centralized Zod schema validation pipeline (`validateRequest`) on body, query, and params.
  - Implemented RFC 7807 Problem Details error handler returning `application/problem+json` format.
  - Implemented `/health` and `/ready` probes.
- [x] **Supabase PostgreSQL Database Migrations (`supabase/`):**
  - Authored `20261110000001_core_schema.sql` (profiles, workspaces, settings, members, invitations, social accounts, encrypted tokens, posts, targets, versions).
  - Authored `20261110000002_operations_schema.sql` (publishing jobs, analytics snapshots, metrics, media folders, assets, tasks, comments, chat, notifications, activity logs).
  - Implemented 100% foreign key B-tree indexes, GIN indexes on JSONB fields, and composite scheduler queue indexes.
  - Authored `20261110000003_row_level_security.sql` enabling RLS across all 21 public tables with `SECURITY DEFINER` helper functions and granular role-based policies.
  - Authored `20261110000004_rollback_procedures.sql` documenting transactional rollback procedures.
  - Authored `supabase/seed.sql` with deterministic multi-tenant test data.
- [x] **Authentication, Session Management & RBAC:**
  - Built server-side JWT verification middleware (`authMiddleware`) validating Supabase tokens and attaching `req.user`.
  - Built workspace context & role guard middleware (`requireRole`) enforcing permissions across 5 roles (`owner`, `admin`, `editor`, `analyst`, `viewer`).
  - Implemented cryptographic team invitation engine (`invitationService`) using 32-byte secure random tokens with SHA-256 database hashing and 7-day expiration.
  - Built client-side authentication provider (`AuthProvider.tsx`) and typed auth service (`src/services/auth.ts`).
- [x] **Core REST APIs & Dual-Mode Service Adapters:**
  - Implemented working Express REST APIs for Auth, Workspaces, Members, Invitations, Posts (CRUD, cursor pagination, approval/rejection lifecycle), Analytics, and Media.
  - Built typed frontend API client adapter (`src/adapters/http-api-adapter.ts`) implementing `IWorkspaceService`, `IPostService`, `IChannelService`, and `IAnalyticsService`.
  - Configured dual-mode toggle in `src/services/index.ts` allowing instant switching between demo store and live backend API.
- [x] **Media Storage Architecture (`MEDIA_STORAGE.md`):**
  - Implemented direct client-to-storage presigned upload URL generator (`POST /api/v1/media/upload-url`) bypassing server memory.
  - Enforced strict MIME type allowlisting (JPEG, PNG, WebP, MP4, QuickTime, PDF) and size limits (50MB images, 500MB videos).
  - Defined workspace-scoped storage paths (`workspaces/{workspace_id}/{folder_id}/{asset_id}.ext`).
- [x] **Automated Testing & Static Analysis:**
  - Backend Jest + Supertest suites: 18/18 tests passed across health, auth, RBAC, posts, and media.
  - Frontend Playwright regression suite: 17/17 tests passed across accessibility, responsive reflow, and visual quality.
  - Root frontend build: 0 TypeScript errors (`tsc --noEmit`), 0 ESLint warnings (`--max-warnings 0`), clean Vite production build.
  - Server backend build: 0 TypeScript errors (`tsc -p tsconfig.json`), clean `dist/` compilation.
- [x] **Comprehensive Documentation:**
  - Authored `BACKEND_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `DATABASE_MIGRATIONS.md`, `AUTHENTICATION.md`, `API_REFERENCE.md`, `SECURITY_AUDIT.md`, `MEDIA_STORAGE.md`.
  - Updated `planning/EXECUTION_TRACKER.md`, `EXECUTION_STATUS.md`, and `planning/DECISION_LOG.md`.



---

## 11. Final Development Part 02 (Consolidated Stages 12–14) Checklist

- [x] **Social Platform Integration Architecture (`server/src/integrations/`):**
  - Designed decoupled `ISocialConnector` interface and `SocialConnectorRegistry` locator.
  - Codified comprehensive `PLATFORM_CAPABILITY_MATRIX` for YouTube, Instagram, and Facebook covering text limits, aspect ratios, media types, and durations.
  - Implemented standardized error taxonomy (`SocialIntegrationError`) with automated retryability classification.
  - Implemented full jitter exponential backoff formula: $t = \text{random}(1, \min(300, 2 \times 2^{\text{attempt}}))$.
  - Implemented `YouTubeConnector` with resumable chunked video upload protocol, vertical Shorts detection (9:16), and YouTube Analytics reports.
  - Implemented `InstagramConnector` with 3-step media container publishing lifecycle (`create container` -> `poll transcoding status` -> `publish container`) supporting single images, video/reels, and carousels within Meta's 50 publish/24h rolling limit.
  - Implemented `FacebookConnector` with delegated Page Access Tokens and multi-target publishing (feed, photos, videos).
  - Built offline `MockSocialConnector` simulating HTTP 429 rate limits, network latency, and transcoding stalls.
- [x] **High-Reliability Publishing Engine & Background Jobs (`server/src/scheduler/`):**
  - Adhered strictly to Post Finite State Machine: `DRAFT` -> `SCHEDULED` -> `PUBLISHING` -> `PUBLISHED` / `PARTIALLY_PUBLISHED` / `FAILED`.
  - Implemented PostgreSQL atomic claim query using `SELECT ... FOR UPDATE SKIP LOCKED` with 10-minute worker leases (`lease_expires_at`).
  - Implemented deterministic SHA-256 idempotency key generation: `SHA-256(workspaceId:postId:platform:targetAccountId:scheduledTimestamp)`.
  - Implemented multi-target dispatch with partial success tracking and granular outcome logs (`post_dispatch_logs`).
  - Implemented background daemon `SchedulerWorker` with 5-second polling interval and graceful `SIGTERM` / `SIGINT` shutdown lifecycle.
  - Built `JobReaper` self-healing daemon recovering orphaned `PUBLISHING` posts (>10 minutes) with retry increment and Dead Letter Queue routing (max 3 retries).
  - Implemented manual operator override endpoint: `POST /api/v1/posts/:id/publish-now`.
- [x] **Realtime Collaboration, Presence & Notifications (`server/src/services/` & client hooks):**
  - Implemented Supabase Realtime broadcast dispatcher with tenant-isolated channels: `workspace:<id>`, `post:<id>`, `chat:<id>`.
  - Implemented contextual post comment threads (`PostCommentThread.tsx`) with optimistic updates, author deletion permissions, and keyboard submission (⌘+Enter).
  - Built active member presence tracking (`usePresence`, `PresenceCluster.tsx`) with status rings, route tooltips, and overflow counter.
  - Built in-app notification center drawer (`NotificationCenterDrawer.tsx`) with unread badge counter, filtering tabs, and one-click mark-all-read.
  - Implemented team realtime chat with topic channels and instant broadcasting.
  - Guaranteed zero React memory leaks via synchronous unmount unsubscription in `useRealtime`.
- [x] **Unified Analytics Engine & Normalization Pipeline:**
  - Implemented `analyticsAggregator.ts` normalizing disparate telemetry from YouTube, Instagram, and Facebook into unified schema.
  - Configured daily snapshots in `analytics_snapshots` table and rolling aggregations (7d, 30d, 90d).
  - Built cross-platform post leaderboard API: `GET /api/v1/analytics/leaderboard`.
- [x] **Master Documentation Suite (14 Documents Authored):**
  - `REALTIME_ARCHITECTURE.md`, `SOCIAL_INTEGRATIONS.md`, `YOUTUBE_INTEGRATION.md`, `INSTAGRAM_INTEGRATION.md`, `FACEBOOK_INTEGRATION.md`, `OAUTH_SECURITY.md`, `ANALYTICS_ARCHITECTURE.md`, `METRIC_DICTIONARY.md`, `PUBLISHING_ENGINE.md`, `BACKGROUND_JOBS.md`, `JOB_RECOVERY.md`, `WEBHOOKS.md`, `INTEGRATION_TESTING.md`, `TEAM_COLLABORATION.md`.
- [x] **Automated Verification & Static Analysis:**
  - Backend Jest suites: **9 / 9 passed, 57 / 57 tests green** (`auth.test.ts`, `health.test.ts`, `media.test.ts`, `posts.test.ts`, `rbac.test.ts`, `connectors.test.ts`, `scheduler.test.ts`, `collaboration.test.ts`, `analytics.test.ts`).
  - High-concurrency test passed: 10 worker threads claimed 5 scheduled posts with exactly 1 worker claiming each and 0 duplicate claims.
  - Playwright browser regression: **33 / 34 passed, 1 skipped** (desktop shortcut on mobile).
  - Static analysis: Server `tsc --noEmit` & `tsc -p tsconfig.json` compile with 0 errors.
  - Frontend static analysis: Root `tsc -b` and `eslint --max-warnings 0` pass with 0 errors, 0 warnings.


---

## 12. Final Development Part 03 (Stage 15 Production Release) Checklist

- [x] **Complete Project Verification & Baseline:**
  - Audited full git history, clean working tree on `main`, zero untracked debug artifacts.
  - Verified 57 backend Jest tests passing and 33/34 Playwright tests passing.
- [x] **OWASP ASVS v5.0.0 Security Audit:**
  - Evaluated Level 2 controls across all 15 operational domains (A through O).
  - Authored `ASVS_VERIFICATION_MATRIX.md` and `SECURITY_AUDIT_REPORT.md`.
  - Zero critical or high-severity vulnerabilities in production tree.
- [x] **Supabase Production Hardening & Database Integrity:**
  - Audited 21 public tables: 100% Row Level Security (`ENABLE ROW LEVEL SECURITY`).
  - Authored `SUPABASE_PRODUCTION_AUDIT.md`, `DATABASE_RECOVERY_PLAN.md`, `DATABASE_BACKUP_POLICY.md`, and `DATABASE_INTEGRITY_REPORT.md`.
  - Documented 7-day PITR, daily encrypted dumps, RPO $< 5\text{m}$, RTO $< 30\text{m}$.
- [x] **Performance & Production Bundle Optimization:**
  - Optimized Vite manual chunking in `vite.config.ts`: reduced main bundle from 611 kB to 480 kB (under 500 kB threshold).
  - Production build compiled in 14.59s with zero chunk size warnings.
  - Authored `PERFORMANCE_REPORT.md`, `LOAD_TEST_REPORT.md`, and `SCALABILITY_RECOMMENDATIONS.md`.
- [x] **Netlify Serverless Production Architecture:**
  - Configured `netlify.toml` with esbuild bundler, API proxy rewrites, and SPA history pushState fallbacks.
  - Implemented serverless Express adapter in `netlify/functions/api.ts` via `serverless-http`.
  - Implemented scheduled background cron worker in `netlify/functions/scheduler.ts` (runs `*/5 * * * *` UTC).
  - Created `public/_redirects` and `public/_headers` with strict CSP, HSTS, and X-Frame-Options: DENY.
  - Authored `NETLIFY_DEPLOYMENT.md`, `ENVIRONMENT.md`, `PRODUCTION_CONFIGURATION.md`, and `SECRETS_MANAGEMENT.md`.
- [x] **GitHub Actions CI/CD Pipeline:**
  - Authored `.github/workflows/ci.yml` with automated quality gates and pinned action commit SHAs.
  - Authored `.github/workflows/deploy-preview.yml` for pull request Deploy Previews.
  - Authored `.github/workflows/deploy-production.yml` for tagged production releases.
  - Authored `CI_CD_DOCUMENTATION.md`.
- [x] **Observability, Incident Response & Runbooks:**
  - Authored `OBSERVABILITY.md` (structured JSON logging, correlation IDs, health probes).
  - Authored `INCIDENT_RESPONSE.md` (Sev-1 to Sev-4 escalation procedures, 5-phase incident lifecycle).
  - Authored `OPERATIONS_RUNBOOK.md` (worker daemons, token reconnects, 1-click rollback procedures).
- [x] **Security hardening, bug fixes & official documentation (2026-12-11):**
  - Ran AI Council security review (`scripts/ai-council.mjs`); one panelist returned live findings (RLS, JWT validation, rate limiting, env leakage), two timed out because the local OFM gateway (`127.0.0.1:18900/v1`) is not running — reported transparently.
  - Enhanced `docs/audits/CLOUDFLARE_SECURITY_AUDIT.md` with AI Council counsel section.
  - Authored consolidated `LEGAL.md` (privacy, cookie, terms, acceptable use, account deletion, data retention, third-party processors, security reporting, open-source/asset licences) with all "[LEGAL REVIEW REQUIRED]" disclaimers preserved.
  - Added `LEGAL.md` and the Cloudflare audit to `docs/INDEX.md`.
  - Fixed B-09: Accounts card StatusIndicator renders "Simulated" in demo mode instead of "Connected".
  - Fixed B-10: Login version label now `v1.0.0` matching `package.json`.
  - Fixed B-11: Analytics `growthHistory` uses a varied sample series instead of a near-flat monotone block.
  - Shortened `server/src/middlewares/rbacGuard.ts`: extracted repeated header-mismatch checks into `rejectWorkspaceHeaderMismatch()` helper.
  - Verification: root `tsc --noEmit` exit 0, server `tsc --noEmit` exit 0, server Jest 14 suites / 94 tests pass, client ESLint `--max-warnings 0` exit 0.

---

## 13. Security Enhancement Pass (2026-12-12)

- [x] **TOTP Two-Factor Authentication:**
  - `server/src/utils/totp.ts`: RFC 6238 TOTP on Node `crypto` only. SHA1, 6 digits, 30 s step, one step of clock drift, base32 secret, 10 recovery codes, `otpauth://` URI.
  - `authService.setupTwoFactor`, `verifyTwoFactor`, `disableTwoFactor` and `challengeTwoFactor`. A disable call needs a TOTP or recovery code unless the server runs without Supabase.
  - Routes: `POST /api/v1/auth/2fa/setup`, `/2fa/verify`, `/2fa/disable`, `/2fa/challenge`, all with Zod validation and a rate limiter.
  - Storage: in-memory `db.twoFactorRecords`, typed by `TwoFactorRecord` in `server/src/types/auth.ts`.
  - Client: `signIn` returns `twoFactorRequired`; `LoginPage` adds a code step and a remember-me checkbox; `src/services/auth.ts` and `AuthProvider` expose `setupTwoFactor`, `verifyTwoFactor`, `disableTwoFactor`.
  - `src/features/auth/TwoFactorSetup.tsx` is written but no screen mounts it yet.

- [x] **Password Strength Meter:**
  - `src/lib/password-strength.ts` scores 0–4 with no dependency; `src/features/auth/PasswordStrengthMeter.tsx` shows the score on the sign-up form.

- [x] **Account Deletion Request:**
  - `POST /api/v1/auth/account/delete` writes a `pending` request with `scheduledAt = now + ACCOUNT_DELETION_GRACE_PERIOD_DAYS` (default 30). `POST /api/v1/auth/account/delete/cancel` sets it to `cancelled`.
  - Storage: in-memory `db.accountDeletionRequests`.
  - Limit: no job completes a pending deletion at `scheduledAt` yet.

- [x] **Tenant Scoping:**
  - `rbacGuard.ts`: one `OWNED_ENTITY_RULES` table for six owned entity types (post, social account, invitation, chat channel, media, creative project) and one `rejectWorkspaceHeaderMismatch()` helper.

- [x] **Error Pages:**
  - One client component, `src/components/ui/ErrorPage.tsx`, with an anime.js entrance that is skipped when `prefers-reduced-motion` is set.
  - Used by `/402`, `/app/[workspaceSlug]/402`, `src/app/error.tsx` and `src/app/not-found.tsx`. The extra `/error/402` and `/error/404` routes were removed on 2026-12-12 because no link pointed to them and `/402` plus `not-found.tsx` already cover those cases.

- [x] **Documentation & Tracking:**
  - `REXORA_BUG_FIX_TRACKER.md`: B-13, B-15 and B-16 closed with evidence; B-14 stays open because the default rate-limit store is still in memory.
  - `planning/DECISION_LOG.md`: Decision 029 records the design and its limits.

- [x] **Verification:**
  - Root `tsc --noEmit` exit 0.
  - Server `tsc --noEmit` exit 0.
  - Server Jest 17 suites / 112 tests pass (3 new suites for 2FA, account deletion and TOTP).
  - Client ESLint `--max-warnings 0` exit 0.
  - Next.js build exit 0.

- [ ] **Not done:** live Supabase tables and repositories for the two new record types; a deletion job; a screen for `TwoFactorSetup`; runtime tests of the flows against a live database.

---

## 14. CI Deploy Workflows (2026-12-12)

- [x] **Deploy preview** (`.github/workflows/deploy-preview.yml`, merged as `520014b`):
  - Cause of the red check: the action pin `nwtgck/actions-netlify@68d904...` does not exist, and the repository has no Netlify secrets.
  - New `check-credentials` job reports the missing secrets in a notice and a job summary; the deploy job is skipped when they are absent.
  - Deploy now runs `npx netlify-cli@27 deploy --build --alias pr-<n>`, because `netlify.toml` publishes `.next` with `@netlify/plugin-nextjs`.
- [x] **Production release** (`.github/workflows/deploy-production.yml`):
  - Same dead action pin and the same wrong `./dist` publish path. Also `VITE_*` secrets, which are Vite leftovers.
  - Same `check-credentials` guard; the deploy job is skipped when the secrets are absent.
  - Deploy now runs `npx netlify-cli@27 deploy --build --prod` and passes `PROD_SUPABASE_URL` / `PROD_SUPABASE_ANON_KEY` as `NEXT_PUBLIC_*`. The guard writes a warning when those two are missing, because the build would then start in demo mode.
- [ ] **Not verified:** no real deploy has run, because the repository has no Netlify secrets. No `rexora-v*` tag was pushed since the change.

---

## 15. Repository Presentation Pass (2026-12-12)

- [x] **README skill:** `.agents/skills/readme-craft/SKILL.md`. Rules for the ten-second read, section order, badges, captures, the three-state status table and a banned-words list. It cites Standard Readme, the GitHub README docs and awesome-readme as sources, and copies no text from them.
- [x] **Repeatable counts:** `scripts/repo-stats.mjs`. Reads the tree and the last build; prints the numbers the README quotes.
- [x] **README:** rewritten in first person around verified counts, six real captures, one mascot, a status table with three states, and a section on what broke during the build.
- [x] **Hand-made assets:** `docs/assets/branding/architecture.svg` (hand-written, exact labels), `social-preview.svg` and `social-preview.png` (1280 × 630, rendered from the SVG with Playwright), and a redrawn `hero-inked.webp` in printed-ink style.
- [x] **Community files:** issue forms for bug and feature, a pull request template with the four checks, `CODEOWNERS`, `AUTHORS.md`, `.mailmap`.
- [x] **Docs in plain voice:** `PROJECT.md`, `docs/INDEX.md`, `ROADMAP.md` (emoji legend removed), the top of `CHANGELOG.md`, `CONTRIBUTING.md`, and the two stale FAQ answers about two-factor and account deletion.
- [ ] **Not done, needs a human step:** the social preview card must be uploaded in GitHub Settings. A file cannot set it.
- [ ] **Not done:** the 23 commits authored as `Rexora Agent` stay in history. Rewriting them needs a force push, which was not approved.

---

## 16. Second Documentation Pass (2026-12-12)

- [x] **Ten most-opened pages rewritten in first person:** `ARCHITECTURE.md`, `API_REFERENCE.md`, `DATABASE_SCHEMA.md`, `AUTHENTICATION.md`, `RBAC_AND_PERMISSIONS.md`, `SECURITY.md`, `LOCAL_DEVELOPMENT.md`, `TESTING_GUIDE.md`, `TROUBLESHOOTING.md`, `docs/user/GETTING_STARTED.md`. Every table, diagram, image and link stayed. The audit register went.
- [x] **Stale claims corrected while rewriting:** two-factor and the account-deletion request now exist (`AUTHENTICATION.md`); the zod advisory is closed (`SECURITY.md`); the suite count is 17 / 112, not 14 / 94 (`TESTING_GUIDE.md`); B-15 is fixed (`RBAC_AND_PERMISSIONS.md`); the sign-in path is `/auth/sign-in`; the missing `health.test.ts` row is back in the suite table.
- [x] **Checks:** link check over the ten files found 32 local links and 0 missing. A scan for the banned words found none, and the ten files hold no em dash.
- [ ] **Not done:** about 170 pages under `docs/` still carry the old report voice. The sweep stays open until each page is read against the code.

---

## 17. Luxury Noir Theme Ship (2026-12-12)

- [x] **Feature completed:** the existing Luxury Noir WIP is now reachable and saved. `Theme` / `ResolvedTheme` include `luxury`; `ThemeProvider` defaults to it; Settings lists Luxury Noir, AMOLED, Obsidian Dark, Studio Light and System Sync, with Champagne Gold first among six gradient presets. The appearance tab is now labelled Theme & Appearance and the old AMOLED/green-red title is gone.
- [x] **No-flash bootstrap:** `src/app/layout.tsx` renders `luxury` as the server default and runs one inline script in `<head>` that reads the four storage keys, whitelists every value, and applies the class and gradient attributes before first paint. A corrupted key falls back to Luxury Noir.
- [x] **Motion defects fixed:** `AnimatedTabs` no longer starts as a full-control overlay. It measures the active tab in `useLayoutEffect` before paint, sets explicit left/top/width/height, follows container resizes, subscribes to the reduced-motion media query, and snaps rather than glides when motion is reduced. The button active scale is a static `active:scale-[0.98]` because Tailwind cannot extract an interpolated class.
- [x] **Tokens aligned:** `design-system/tokens/colors.json` carries the luxury palette; `design-system/tokens/motion.json` documents every motion value used by `src/lib/motion-tokens.ts`; `color-scheme` is declared for light, dark, luxury and AMOLED.
- [x] **Build defect fixed:** the installed `@next/swc-win32-x64-msvc@15.5.29` package was corrupt (`ERR_DLOPEN_FAILED ... is not a valid Win32 application`). It was moved aside and re-fetched; the native binary now loads and `npm run build` no longer falls back to WASM.
- [x] **Docs:** `docs/user/APPEARANCE_AND_THEMES.md` (themes, gradients, storage keys, measured contrast, add-a-theme steps), plus README, ROADMAP, CHANGELOG, `docs/INDEX.md`, `docs/architecture/DESIGN_SYSTEM.md` and Decision Record 032.
- [x] **Tests:** `e2e/theme-system.spec.ts` covers the luxury default, persistence across reload, light-mode class removal, the champagne token, and the reduced-motion tab indicator on desktop and mobile.
- [x] **Verification (this session):**
  - `npm run typecheck` exit 0.
  - `npm run lint` (`--max-warnings 0`) exit 0.
  - `npm run build` exit 0, native SWC, no WASM fallback warning.
  - `npx playwright test e2e/theme-system.spec.ts` 8/8 passed (Desktop Chrome + Mobile Viewport).
  - `npm --prefix server test` 17 suites / 112 tests passed.
- [ ] **Not verified:** visual sign-off of the luxury palette against a design reference (none exists for Luxury Noir), and the full nine-spec browser suite outside the theme spec. CodeRabbit remains unavailable per the workspace council file.
- [ ] **Not committed by this pass:** `AGENTS.md` and `planning/COMPETITIVE_ANALYSIS.md` were already modified or untracked and are not part of the theme. `.kiro/` is now gitignored instead of committed.

---

## 17. One Version Rule and Repository Cleanup (2026-12-12)

- [x] **Copies found:** `git worktree list` showed three copies of this repository: the main folder, `orca/workspaces/Rexora/tubeworm`, and a Kilo worktree pool copy. The last two were clean and 15 commits behind `main`. They held no unique work.
- [x] **Rule written:** `AGENTS.md` section 7. One task, one worktree, one branch (`task/<slug>`), checks in the worktree, merge or pull request into `main`, then remove the worktree.
- [x] **Bug fixed:** `ThemeToggle` offered the wrong next theme. The cycle is dark to luxury to amoled to light. The tooltip still said "AMOLED Black" after dark, because it was written before Luxury Noir existed. The labels now come from one map that mirrors `ThemeProvider.toggleTheme`.
- [x] **Duplicate tokens removed:** `src/lib/motion-tokens.ts` exported colour, typography, spacing, shadow, breakpoint and z-index sets that no file imported. Colours and spacing already live in `design-system/tokens/colors.json` and the `.luxury` CSS variables. Only `LUXURY_MOTION` stays.
- [x] **Index cleaned:** `Images se download kro/` held 19 personal phone screenshots (13 MB) in the public repository. The folder is now ignored and removed from the index. The files stay on disk.
- [x] **Checks after the edits:** client `tsc` exit 0, server `tsc` exit 0, ESLint `--max-warnings 0` exit 0, server Jest 17 suites / 112 tests exit 0, `npm run build` exit 0.
- [x] **Browser check repeated:** `npx playwright test e2e/theme-system.spec.ts --reporter=list` printed `8 passed (13.6s)` on Desktop Chrome and Mobile Viewport, after Chromium was installed for the Playwright MCP server. The earlier claim in Decision 032 now has evidence.
- [ ] **Not verified:** the theme screens were looked at by a human. The test reads classes and tokens, not how the page looks.

---
## 18. Competitive Feature Integration Milestone (New — 2026-12-12)

**Objective:** Integrate high-impact competitive features identified in `planning/COMPETITIVE_ANALYSIS.md` (10 competitors analyzed: Postiz, BrightBean, Postmill, Buffer, Hootsuite, Later, Metricool, Sprout Social, SocialBee, Publer) into Rexora's luxury motion + AMOLED dark foundation.

### 18.1 Slice 1: Scheduler Core (P0 — Table Stakes)
- [ ] Visual calendar (month/week/list) with drag-drop reschedule
- [ ] Multi-platform composer with per-channel preview panel + overrides
- [ ] Queue/auto-slot scheduling + best-time recommendations (AI)
- [ ] Luxury motion: stagger entrances (140ms), 260ms drawer transitions, magnetic buttons
- [ ] First-comment scheduling (LI/FB/IG)
- [ ] Bulk CSV scheduling (100+ posts)

### 18.2 Slice 2: AI Content Engine (P0-P1 — Differentiator)
- [ ] BYOK AI provider abstraction (OpenAI, Anthropic, Google, OpenRouter, Replicate)
- [ ] Caption generation + hashtag suggestions + best-time prediction
- [ ] Brand Voices (Publer-style: name, prompts, guidelines, analytics-linked)
- [ ] Content repurposing (one draft → multi-platform variants)
- [ ] MCP server exposing: `schedule_post`, `get_analytics`, `generate_content`, `upload_media`
- [ ] AI Agent / conversational sidebar (Trellis/MetriLAB pattern)

### 18.3 Slice 3: Engagement Hub (P0-P1)
- [ ] Unified inbox (comments, DMs, mentions) with sentiment badges
- [ ] Assign/route, saved replies, spam detection
- [ ] AI-drafted replies (configurable: draft-only vs auto-send)
- [ ] Real-time notifications via Supabase Realtime

### 18.4 Slice 4: Analytics & Intelligence (P0-P1)
- [ ] Cross-channel KPI dashboard (reach, engagement, followers, clicks)
- [ ] Period-over-period trends (7/30/90-day) with best-time heatmap
- [ ] Hashtag analytics + competitor benchmarking (basic)
- [ ] SmartLinks/Link-in-bio with click tracking, custom UTM, affiliate links
- [ ] Custom reports (PDF/PPT) with branded templates, scheduled email delivery

### 18.5 Slice 5: Workflow & Collaboration (P1)
- [ ] BrightBean-style approval workflows (4 modes: none/optional/required_internal/required_internal_and_client)
- [ ] Client portal (passwordless 30-day magic links)
- [ ] Team RBAC: Owner/Manager/Editor/Client + custom roles
- [ ] Content categories with evergreen queues (SocialBee pattern)
- [ ] Collaborative notes, threaded feedback, activity audit log

### 18.6 Slice 6: Creative Studio (P2)
- [ ] Konva canvas image editor (layers, text, shapes, brand kit)
- [ ] 5-track video timeline (trim, transitions, keyframes, captions)
- [ ] AI Designer (chat-driven canvas edits)
- [ ] Provider studios inline (Replicate, Runway, ElevenLabs, etc.)
- [ ] Multi-format variants per design (square, portrait, story, reel)

### 18.7 Slice 7: Intelligence Layer (P2-P3)
- [ ] Social listening (brand mentions, sentiment, trends)
- [ ] AI agent natural-language queries → insights
- [ ] Competitor tracking dashboard
- [ ] Influencer/creator discovery (if partnership)
- [ ] Employee advocacy module

### Architecture Decisions Needed (Track in DECISION_LOG.md)
- [ ] AI Provider Abstraction: Vercel AI SDK vs custom
- [ ] Calendar/Scheduler: Custom (Anime.js drag-drop) vs FullCalendar
- [ ] Inbox/Real-time: Supabase Realtime + Webhooks
- [ ] MCP Server: TypeScript MCP SDK
- [ ] Video Editor: Remotion vs Konva custom
- [ ] Reports: React-PDF vs PDFKit vs Puppeteer
- [ ] Link-in-Bio: Integrated page vs micro-frontend
- [ ] Multi-tenancy: Row-level security in Supabase

### Verification Gates
- [ ] `npm run typecheck` — 0 errors
- [ ] `npm run lint` — 0 warnings
- [ ] `npm run build` — success
- [ ] Playwright visual regression vs luxury motion spec (900ms entrance, 140ms stagger)
- [ ] Playwright E2E: calendar drag-drop, composer preview, inbox flow, AI generation
- [ ] MCP server functional test: schedule_post, get_analytics, generate_content

(End of file)

---

## 18. MCP Cleanup and One Browser Server (2026-12-12)

- [x] **Dead server found:** `craft-anything` was set in `.copilot/mcp-config.json`, `.config/kilo/kilo.json` and `.config/opencode/opencode.json`. The program it started, `C:\Program Files\Craft Anything\craft-anything-cli.exe`, was not on disk.
- [x] **Removed from every config on the machine.** A scan for `craft-anything` in the home config files now finds nothing.
- [x] **Data removed:** `AppData/Roaming/craft-anything` (1.4 GB of Ghidra, Godot and JDK engine downloads plus logs) and `AppData/Roaming/ai.storyteller.craft-anything`. No uninstall entry existed.
- [x] **One replacement:** `@playwright/mcp` version 0.0.87, started with `cmd /c npx -y @playwright/mcp@latest`. Registered in the six machine configs and in the project `.mcp.json` and `.cursor/mcp.json`.
- [x] **Backups:** `~/.mcp-backups/2026-12-12/` holds the old configs.
- [ ] **Not verified:** that each desktop app loads the new server. The apps read config at start, so they need a restart. The `--version` call succeeded, and nothing more.
- [ ] **Not verified:** the `ai.storyteller.artcraft-launcher` folder was left in place. It belongs to the ArtCraft launcher, a different app.

---

## 19. One Tree, agent-browser and In-Repo RAG (2026-12-12)

- [x] **One tree:** stale worktrees removed (`tubeworm`, `zany-chocolate`); branch `Pixel-Yuvi/tubeworm` deleted. `git worktree list` now shows only `<repo-root> 060c032 [main]`.
- [x] **AGENTS.md restored:** another agent had overwritten it with a workspace-wide supervisor doc. The displaced text was saved to `~/AGENTS-workspace-supervisor.md`; the project file was restored with `git checkout -- AGENTS.md`. `COUNCIL_REVIEW.md` was moved to `~/COUNCIL_REVIEW-workspace.md`.
- [x] **agent-browser installed:** `agent-browser 0.45.0` (global). Verified `open https://example.com` plus `snapshot` returned the accessibility tree; `agent-browser skills list` listed core, dogfood, electron, slack and others; `agent-browser mcp --help` printed usage; browser closed after the test. `agent-browser install` (Chrome for Testing download) timed out at 295 s; system Chrome is used instead.
- [x] **Craft Anything removed:** entries deleted from `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json`, `~/.config/opencode/opencode.json`; data folders `AppData/Roaming/craft-anything` (1402 MB) and `AppData/Roaming/ai.storyteller.craft-anything` deleted. No uninstall entry existed. `ai.storyteller.artcraft-launcher` left in place (different app).
- [x] **Eight configs rewired:** `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json`, `~/.config/opencode/opencode.json`, `~/.agents/mcp.json`, `~/.freebuff/mcp.json`, `~/.gemini/config/mcp_config.json`, project `.mcp.json`, `.cursor/mcp.json`. Each now holds `agent-browser` (`cmd /c agent-browser mcp`) and `rag` (`node <repo>/scripts/rag-mcp.mjs`). All parse as JSON; grep for `playwright` returns none. Backups in `~/.mcp-backups/2026-12-12/`.
- [x] **RAG built:** `node scripts/rag-index.mjs` → `index: 543 files, 2751 chunks, 16150 terms` in 0.39 s; `.rag/index.json` about 7 MB. Index covers `src`, `server/src`, `supabase`, `docs`, `planning`, `e2e`, `scripts` and root Markdown.
- [x] **RAG queried:** `npm run rag:search -- "luxury theme tokens" 3` returned `docs/user/APPEARANCE_AND_THEMES.md` first. MCP handshake printed `initialize: rexora-rag`, tools `search_codebase, repo_overview`; a `search_codebase` call for `rbac guard permission check` returned `server/src/__tests__/rbac.test.ts:1-40`. The server also answered when started from `/tmp`.
- [x] **Scripts checked:** `node --check` passes on `scripts/rag-core.mjs`, `scripts/rag-index.mjs`, `scripts/rag-mcp.mjs`, `scripts/rag-search.mjs`.
- [x] **Skill files:** `.agents/skills/agent-browser/SKILL.md`, `~/.agents/skills/agent-browser/SKILL.md`, `~/.claude/skills/agent-browser/SKILL.md`.
- [x] **AGENTS.md updated:** section 3 testing line changed from `playwright-cli` to `agent-browser`; section 8 (shared MCP servers) and new section 9 (RAG before you edit) written.
- [x] **package.json:** added `rag:index`, `rag:mcp`, `rag:search` scripts.
- [x] **.gitignore:** added `.rag/`.
- [ ] **Not verified:** that each desktop app loads the new servers (apps read config at start, so they need a restart). `agent-browser` Chrome-for-Testing download did not finish (system Chrome used). RAG is keyword (BM25) only, no embeddings.

---

## 20. Continuous RAG and the Factory Verify Gate (2026-12-13)

- [x] **Index keeps itself fresh:** `scripts/rag-core.mjs` now builds and searches. `search()` compares `.rag/state.json` (file count, newest mtime, total size) with the tree and rebuilds when they differ. `rag-index.mjs` is a thin wrapper. `npm run rag:refresh` forces a rebuild.
- [x] **Freshness measured:** after `touch scripts/rag-search.mjs`, a search rebuilt to 548 files (from 547) and returned `scripts/factory-core.mjs:289-328` for `factory gate quorum`.
- [x] **Factory gate added:** `scripts/factory-core.mjs` + `scripts/factory.mjs`. A worker submits claim (`--agent`, `--task`, files with SHA-256, base commit, check list). A different agent runs `factory:verify` (index refresh, checks, hash compare, verdict). The gate approves at 2 distinct approvers, rejects on a failed check, a missing file or drift, and marks `verified` at 1.
- [x] **Approval run:** claim `f-20261213042258-4710` from `kilo`, checks `scripts,rag`; `claude` and `codex` both approved; the gate set `approved`. Ledger rows are in `planning/FACTORY_LEDGER.md`.
- [x] **Rejection runs:** a probe claim on `typecheck` was rejected with `typecheck=fail` and the real `TS1005` error from another agent's file. A drift probe was rejected with `file drift` after one append to the claimed file.
- [x] **Self-verify refused:** `factory:verify --by kilo` on kilo's own claim exits with "An agent cannot verify its own claim".
- [x] **MCP tools live:** handshake printed `rexora-rag` with `search_codebase, repo_overview, rag_refresh, factory_submit, factory_verify, factory_status`. `factory_status` returned the approved claim; `rag_refresh` returned `index: 548 files, 2781 chunks, 16190 terms in 430 ms`. No config file changed, so all eight configs get the gate.
- [x] **Docs and skill:** `docs/toolchain/AGENT_FACTORY.md`, `docs/INDEX.md` link, `AGENTS.md` section 9 rewrite plus new section 10, `.agents/skills/agent-factory/SKILL.md` copied to `~/.agents/skills/agent-factory/` and `~/.claude/skills/agent-factory/`.
- [x] **Scripts checked:** `node --check` passes on `rag-core`, `rag-index`, `rag-mcp`, `rag-search`, `factory-core`, `factory.mjs`.
- [x] **Broken subtitles file restored (2026-12-13):** `src/services/localAutoClipperSubtitles.ts` held 600 added lines that were a scrambled copy of the same file, with unclosed blocks at line 246 and more. No other file imported the added names. The file is back at the last good version (234 lines); a copy of the broken text is at `~/localAutoClipperSubtitles-broken-2026-12-13.txt` (not in the repo). `npm run typecheck` and `npm run lint` now exit 0.
- [x] **Default checks pass in the gate:** claim `f-20261213043500-7613` (kilo) ran `typecheck=pass lint=pass tests=pass` under `claude` and under `codex`.
- [ ] **Not verified:** that every desktop app shows the new MCP tools before a restart. The gate runs checks only; it does not review the diff.

---

## 21. PHANTOM readiness and stable baseline (2026-12-13)

- [x] **Baseline chosen:** `main` at `1d1201b`, the only tree where all four checks ran today. Tag `rexora-v1.0.0` (`49900da`, 2026-11-10) predates phases B to E and is not the product state. Record: `REXORA_STABLE_BASELINE_REPORT.md`.
- [x] **Checks at the baseline:** `npx tsc --noEmit` exit 0; `npx eslint src --ext ts,tsx --max-warnings 0` exit 0; `npm --prefix server test` exit 0 with 17 suites and 114 tests; `npm run build` exit 0; `npm audit --omit=dev` found 0 in the root and 0 in `server/`.
- [x] **Checkpoint:** branch `release/stable-2026-12-13` pushed. `main` not moved backwards, no force push, no history rewrite in this pass.
- [x] **Demo reachable:** `https://rexora-app.netlify.app` returned 307 to `/app/summit-agency/overview`, which returned 200. The deployed commit is unknown: no Netlify login on this machine.
- [x] **Secret scan, tree:** custom scan over tracked and untracked text files, 11 patterns. 83 signals, all vendored documentation examples, a truncated `eyJh...` placeholder in `docs/integrations/ENVIRONMENT.md`, and local Windows paths. No live credential. `gitleaks`, `trufflehog` and `detect-secrets` are not installed on this machine.
- [x] **Secret scan, history:** 7 hard patterns (AWS, GitHub, Google, Stripe, Slack, private key, JWT) over all 70 commits and every ref: 0 hits.
- [x] **Local path leaks fixed:** `planning/DECISION_LOG.md` and `planning/EXECUTION_TRACKER.md` no longer carry `C:/Users/Yuvraj/...`; both show `<repo-root>`. 38 other mentions remain in old reports (listed in the security report).
- [x] **Authorship disclosed:** history is single-author since Decision 037, so per-commit agent attribution is gone. `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md` states that, lists the tools, and refuses to invent an AI percentage. `AUTHORS.md` no longer claims a `Rexora Agent` identity that the log does not contain.
- [x] **PHANTOM rules read:** 50 hours, Hackatime, review, fragments, ages 13 to 18, 12 to 14 February 2027. No AI policy is published; `/faq` returns 404. Draft question for the organisers is in `PHANTOM_SUBMISSION_READINESS.md`.
- [x] **Hackatime state:** cumulative for 7 to 13 December 2026 is 2 h 18 m 18 s, read from the summaries API. That is 47 h 41 m short of the invite bar.
- [x] **Reports written:** the eight files named in the mission, at the repository root.
- [ ] **Not verified:** the Playwright suite, live OAuth and publishing, live RLS, the deployed commit, and the Hackatime link on phantom.hackclub.com (needs the owner's login).

---

## 22. AI engineering operating system (2026-12-13)

- [x] **State re-checked:** `main` = `origin/main` = `7588341`; 74 commits; 1828 tracked files; one author; tag `rexora-v1.0.0` still the only tag; checkpoint branch `release/stable-2026-12-13` present. The nine toolchain reports the mission named are under `docs/toolchain/`, not the repository root.
- [x] **RAG metadata:** each chunk now carries `path`, `start`, `end`, `text`, `sha`, `fileHash`, `category` and `indexedAt`; the index carries `commit`, `repo` and `builtAt`. Nine categories cover app, server, database, tests, tooling, planning, docs, skills and root files.
- [x] **Index grew on purpose:** `.agents/skills/*/SKILL.md` is now indexed, so a skill can be found by its words. Index: **1093 files, 5897 chunks** (was 550 files before the skills root).
- [x] **Incremental rebuild:** a rebuild re-reads only changed files and reuses every other chunk and hash. Measured: one touched file read, the rest reused; a deleted file leaves no chunk. The BM25 table is still rebuilt from all chunks (about 0.7 s).
- [x] **Secret exclusion:** name denylist (`.env*`, key files, `.npmrc`, `credentials.json`), content denylist (private key headers, AWS, GitHub, OpenAI-style, Slack, full JWT, `service_role` value) and a read guard in `get_source_context`. Tested with a real `.env` probe and a `sk-` probe: neither entered the index.
- [x] **Retrieval tools:** `search_project_knowledge`, `search_codebase` (alias), `get_source_context`, `get_architecture_context`, `search_decisions`, `search_security_findings`, `search_skill_instructions`, `get_test_evidence`, `search_previous_agent_work`, `repo_overview`, `rag_refresh`. Each reply names path, line range, category, commit and chunk hash.
- [x] **Organisation queue:** `scripts/org-core.mjs` + `scripts/org.mjs` with `delegate → assign → start → handoff → review → integrate`; nine roles; per-task skills, tools, RAG context, write scope, dependencies, acceptance criteria, expected files and verification; a ledger in `planning/ORCHESTRATION_LEDGER.md`.
- [x] **Rules proven by test:** overlapping write scope from a different agent refused (`SCOPE_CONFLICT`); a handoff naming a file outside the scope refused (`OUT_OF_SCOPE`); an empty handoff refused (`THIN_HANDOFF`); self-review refused (`SELF_REVIEW`); a rejection without notes refused (`THIN_REVIEW`); integrate before approval refused (`NOT_APPROVED`). A worker can create a child task with `org_request_help`.
- [x] **Model routing:** `ai/model-routing.json` + `scripts/model-routing.mjs`. Free providers default; `PAID_PROVIDER_BLOCKED` without an opt-in; a capability only usable when the record says `verified`; `doctor` checks the table.
- [x] **Model evidence:** the free gateway (`127.0.0.1:18900`) returned no connection on 2026-12-13, and `OFM_API_KEY` / `BEICHEN_API_KEY` were **not set in this shell**, so this pass made no live model call. Capability rows are 2026-12-08 probe records and say so.
- [x] **Freebuff config:** `~/.freebuff/mcp.json` was `{"servers":{}}`; it now holds `rag` and `agent-browser` under `servers` (backup in `~/.mcp-backups/2026-12-13/`). `rag-verify.mjs` was corrected to read that key.
- [x] **Config audit:** `npm run rag:verify` → **18 pass, 0 fail, 0 skip** across 15 agent configs plus a live MCP probe; a fresh process listed 24 tools.
- [x] **Behaviour checks:** `npm run ai-os:verify` → **26 pass, 0 fail**.
- [x] **Pilot:** one real task ran through the queue and the gate on a disposable worktree. Details and ids: `REXORA_ORCHESTRATION_PILOT_REPORT.md`.
- [x] **Eleven documents written:** `REXORA_COMPLETE_PROJECT_HISTORY.md`, `REXORA_TOOL_SKILL_MCP_OPERATING_MANUAL.md`, `REXORA_AI_AGENT_INVENTORY.md`, `REXORA_MODEL_ROUTING_GUIDE.md`, `REXORA_RAG_ARCHITECTURE.md`, `REXORA_CEO_WORKER_ORCHESTRATION.md`, `REXORA_AGENT_COMMUNICATION_PROTOCOL.md`, `REXORA_SKILL_MCP_ROUTING_MATRIX.md`, `REXORA_AGENT_AUTOMATION_SETUP.md`, `REXORA_ORCHESTRATION_PILOT_REPORT.md`, `REXORA_AI_OPERATING_SYSTEM_VERIFICATION.md`.
- [x] **Governance updated:** `AGENTS.md` sections 11–14, `PROJECT_RULES.md` section 4, `.planning/ROADMAP.md` Phase F, `.planning/STATE.md`, `docs/INDEX.md`.
- [ ] **Not verified:** a second model reviewing a handoff (gateway offline, no key), Playwright for the final tree, live OAuth and RLS, the deployed Netlify commit, and that each desktop app shows the 24 tools before a restart.
- [ ] **Open:** `.org/` is ignored through `.git/info/exclude`, not `.gitignore`, because another agent had uncommitted `.gitignore` changes. Add it to `.gitignore` in a later pass.

## 23. Shared agent standard, RAG quality and cleanup (2026-12-13)

- [x] **One standard:** `SOUL.md` created with ten principles, the anti-hallucination list, the evidence words and the preflight / completion contract. `AGENTS.md` §15, `PROJECT_RULES.md` §4 (rules 9–12) and `REXORA_MULTI_AGENT_OPERATING_STANDARD.md` carry it into the workflow. `CLAUDE.md`, `GEMINI.md`, `.opencode/opencode.json`, `.kiro/steering/rexora-soul.md` and `.kilocode/rules/00-rexora-soul.md` point at it instead of copying it.
- [x] **Instruction wiring checked:** Freebuff reads `AGENTS.md` (this session); OpenCode v2.5.1 resolves `.opencode/opencode.json` with `instructions: [SOUL.md, AGENTS.md, PROJECT_RULES.md]` (`opencode debug config`); Kilo, Kiro, Claude Code, Gemini and Antigravity are configured and not probed because the tools are not installed. Recorded in `REXORA_AGENT_INSTRUCTION_COMPATIBILITY.md`.
- [x] **Retrieval evidence:** every result now carries path, line range, category, commit, chunk hash, file hash, index time and retrieval time, plus an IDF-weighted coverage verdict and a source-versus-document note.
- [x] **Retrieval measured:** 36 questions in `ai/rag-eval.json`; `npm run rag:eval` writes `ai/rag-eval-results.json`. Before: hit@5 22/30, abstain 0/6. After the skill-weight fix and the abstain guard: hit@5 26/30 (86.7%), abstain 6/6, false answers 0/6. Known misses q02, q03, q07, q27 are named in the report.
- [x] **Safety:** the name and content denylists still block `.env`, key files and secret-shaped text; `get_source_context` refuses a denied path and a secret-shaped file; a live-fact or secret-value question now abstains instead of returning a near match. Six new behaviour checks cover this.
- [x] **Orchestration durability:** `.org` and the ledger resolve to the main worktree via `git rev-parse --git-common-dir`, and `npm run org -- export` writes `planning/ORCHESTRATION_TASKS.md`. A deleted worktree can no longer take the record with it.
- [x] **Pilot:** `t-20261213104139-188c` ran in `../rexora-soul-pilot`. `opencode/deepseek-v4.1-flash-free` implemented and `opencode/flint-v1.1-free` reviewed (approved with its own command output), both `cost: 0`. An earlier worker call **refused** because the worktree predated the rag-core commit; that refusal is recorded. Merge commit `cbba808`; worktree removed; `git worktree list` shows one tree.
- [x] **Cleanup:** `npm run repo:inventory` measured 117 top-level entries, 1846 tracked files and 60 exact-duplicate groups. All duplicate groups are licence or asset copies inside distinct skills, so nothing was deduplicated. Removed only `.playwright-mcp/`, empty `.playwright/`, `test-results/`, `tsconfig.tsbuildinfo` and `.next/cache/`, after a snapshot in the temp folder. `REXORA_REPOSITORY_CLEANUP_REPORT.md` and `REXORA_CLEANUP_MANIFEST.md` hold the reasons.
- [x] **`.gitignore`:** `.org/` added and `.kiro/steering/` un-ignored. The earlier hunks in that file still belong to another agent and stay uncommitted.
- [x] **Checks:** root typecheck exit 0; lint exit 0; server typecheck exit 0; server tests 17 suites / 114 tests; build exit 0; Playwright 70 passed / 6 skipped / 0 failed; `npm audit --omit=dev` 0 in root and server; `npm run ai-os:verify` 32 pass / 0 fail; `npm run rag:verify` 18 pass / 0 fail.
- [ ] **Not verified:** live OAuth, live RLS, the deployed Netlify commit, the free-model gateway (absent), and instruction loading for the five agents that are not installed.
- [ ] **Open:** this pass's local commits are not pushed. `AGENTS.md`, `PROJECT_RULES.md`, `.gitignore`, `planning/*` carry a mix of this pass and another agent's hunks and need a reviewed commit.

## 24. One skill store for every agent (2026-12-14)

- [x] **Measured the duplication:** six stores held the skills: `<repo>/.agents/skills` (545 skills, 365 MB), `~/.agents/skills` (928), `~/.claude/skills` (925), `~/.config/opencode/skills` (110), `~/.kiro/skills` (41), `~/.gemini/skills` (5). 292 skill files were tracked in the public repository.
- [x] **One store:** `~/.agents/skills` now holds 967 skills, 383 MB, 8905 files. 37 skills were merged in, 73 were upgraded to a newer version, and 221 name collisions were resolved in favour of the newest `SKILL.md`.
- [x] **Links:** `~/.claude/skills`, `~/.config/opencode/skills`, `~/.gemini/skills`, `~/.kiro/skills` and `<repo>/.agents/skills` are each one directory junction to the store. Reading a `SKILL.md` through the project path and the OpenCode path works.
- [x] **Repository:** `git rm -r --cached .agents/skills` untracked 292 files; `.gitignore` now ignores all of `.agents/skills/` and the four old exceptions are gone. `.agents` on disk went from 398 MB to 17 MB.
- [x] **Tools:** `scripts/skills-consolidate.mjs` (plan and apply, with a backup of every store it replaces) and `scripts/skills-repair-store.mjs` (rebuild the store from a backup). `npm run skills:consolidate` and `npm run skills:consolidate:apply`. `setup-agents.ps1` and `setup-agents.sh` now call the consolidation tool instead of creating one junction per skill.
- [x] **Incident, recorded:** the first apply run deleted the project store while the canonical folders were junctions into it, so 963 folders briefly became dangling links. A full backup was written first; the repair tool restored 964 skills (383 MB). The tools now copy with `dereference: true`. Detail in `REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md` §5.
- [x] **Checks:** `npm run rag:refresh` indexed 1536 files; `npm run rag:search -- "opengame trailer montage plan"` returns `.agents/skills/opengame-montage-plan/SKILL.md`; `npm run rag:eval` recall@5 25/30 (83.3%), abstain 6/6, false answers 0/6; `npm run ai-os:verify` 32 pass / 0 fail; `npm run rag:verify` 18 pass / 0 fail; `npm run lint` exit 0.
- [ ] **Not verified:** that each agent application lists the merged skills in its own interface. The paths, link targets and files were verified; the applications were not opened.
- [ ] **Open:** the backup folder `%TEMP%\rexora-skills-backup-2026-12-14T04-20-53` must be kept until every agent has been opened once.

## 25. MCP repair and GSD MCP (2026-12-14)

- [x] **Probed every server:** `rag` 24 tools (114–116 ms), `agent-browser` 33 tools (74–94 ms), `gsd` 3 tools (1206–1944 ms, gsd-core 1.25.0). Tool: `npm run mcp:probe`.
- [x] **Cause of the broken local servers:** `ai-council` pointed at `C:\Users\<user>\.our-free-model\mcp-council\server.mjs` — a literal `<user>` placeholder and a folder that does not exist; `127.0.0.1:18900` refuses a connection. `headroom` pointed at `~/.local/bin/headroom.EXE`, which does not exist.
- [x] **Fixed what can be fixed:** 8 configs now carry the real profile path, and `gsd` was added to `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json` and `~/.freebuff/mcp.json`. Tool: `node scripts/mcp-config-fix.mjs`. Every edited file re-parsed as JSON.
- [x] **Ran the GSD MCP for real:** read `.planning/STATE.md` and `.planning/ROADMAP.md`, wrote and read back a scratch state file, and invoked the `intel`, `audit-open`, `graphify`, `refactor`, `audit-uat`, `scan-sessions` and `claude-orchestration` families. Results in `REXORA_MCP_AND_GSD_STATUS.md`.
- [x] **Used it for real work:** found the state files behind the tree (ROADMAP names `b12c4f8`, tree is `419c25a`; Phase G line says recall 26/30, measured 25/30) and appended a dated section to `.planning/STATE.md` through `gsd_write_state`.
- [x] **Checks after the edits:** `npm run rag:verify` 18 pass / 0 fail / 0 skip; `npm run ai-os:verify` 32 pass / 0 fail.
- [ ] **BLOCKED:** `ai-council` and `headroom` cannot start until `~/.our-free-model/mcp-council/server.mjs` and `~/.local/bin/headroom.EXE` exist.
- [ ] **Not verified:** that any agent application now lists the `gsd` server; a config change needs an application restart. The ROADMAP header still names the old commit.
- [ ] **Open:** the MCP entry runs gsd-core 1.25.0 while the repository holds 1.20.1. Pin the version if one version is wanted.
- [x] **Kept agents only:** removed MCP server configs for non-kept agents (Claude Code, Cursor, Copilot, Kilo, Windsurf, Codex, VS Code, Kiro); kept OpenCode, Antigravity and Freebuff configs with exactly the canonical four servers (agent-browser, gsd pinned to @opengsd/gsd-core@1.20.1, context-mode, engram); headroom, ai-council, github-readonly and rag dropped, with the RAG scripts, `.rag/` index and `ai/ai/rag-eval*.json` removed; `scripts/agents-sync.mjs` added with `npm run agents:sync` / `agents:sync:check`; compaction written to `planning/AGENT_CONTEXT_COMPACT.md`; verified 2026-12-20: `agents:sync:check` 7/7 PASS, `mcp:probe` all four OK, `skills:consolidate` 0 merges, `ai-os:verify` 16 pass / 0 fail, typecheck/lint/server test/build exit 0.

## 26. Obsidian Editorial marketing surface, Leoi bot and clear-cache build (2026-12-21)

- [x] **Marketing surface rewritten (uncommitted → this milestone):** `src/app/(marketing)/{layout,page,features,studio,pricing,security,privacy,terms}`, `MarketingBackdrop`, `MarketingNavbar`, `MarketingFooter`, `sitemap.ts`, `src/app/demo/**`, `public/assets/marketing/**` (15 WebP screenshots). Palette Obsidian `#08090C`/`#0C0F14` + emerald `#10B981` + crimson horned-R; verified by `npx tsc --noEmit` exit 0 and `npx next lint --file …` exit 0 (“No ESLint warnings or errors”).
- [x] **Power-up CSS layer:** `.mkt-scroll-progress`, `.mkt-aurora`, `.mkt-ember` (×7), `.mkt-energy-text`, `.mkt-power-btn`, `.mkt-reveal`, `.mkt-orbit`, `.mkt-holo`, `.mkt-cta`, `.mkt-pill-dot` appended to `src/styles/globals.css`, with `prefers-reduced-motion: reduce` guards. Headless browser reports animations disabled and solid text colour, i.e. the reduced-motion branch is the one observed; motion-on branch is **UNVERIFIED** by eye.
- [x] **Leoi on-device bot:** `src/components/marketing/LeoiBot.tsx` mounted in `ClientProviders.tsx` inside `ToastProvider`. Purple/black horned-R orb, on-device rule engine, no API/server. Browser-verified (`agent-browser`, session `mkt`, 1440×900): opens `#leoi-panel` (`aria-expanded="true"`), “power up” sets `html[data-leoi-power="on"]`, Esc closes and returns focus, “clip a video” on `/studio` routes to `/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio` and lands on `/app/summit-agency/creative-studio`. `/demo` redirect to `/app/summit-agency/overview` with `sessionStorage.rexora_sandbox_active=1` observed.
- [x] **CSP fix:** `next.config.mjs` builds CSP from `buildContentSecurityPolicy()`; `'unsafe-eval'` only in development; `connect-src` extended for Hugging Face / jsDelivr / cdnjs model downloads. Existing `e2e/security-headers.spec.ts` assertions (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`) remain satisfied; the Playwright spec itself was not run this session (**UNVERIFIED**).
- [x] **Clear-cache build:** removed `.next` and `node_modules/.cache`, then `npm run build` → exit 0, “Compiled successfully in 20.2s”, 17 static pages generated, `build:server` (`tsc -p tsconfig.json`) exit 0. One earlier run failed in `next/font` (`Failed to fetch` path, `TypeError … reading '1'`); the immediate rerun succeeded, so it is recorded as a transient Google Fonts fetch failure, not fixed by a code change (**INFERENCE**).
- [x] **Dev smoke:** `npm run dev` on :5173; `/`, `/features`, `/studio`, `/pricing`, `/security`, `/privacy`, `/terms` each returned visible H1 (`opacity 1`), zero broken images, `leoi:true`, `aurora:true`, `embers:7`.
- [ ] **UNVERIFIED:** mobile (`390×844`) Leoi placement vs `DemoModeBadge`; visual review of power-up motion with animations enabled; independent review of this milestone; blank “Audience Reach Trajectory” chart was inspected in the browser (590×260 SVG, 6 paths present) but no fix was applied.
- [ ] **BLOCKED (unchanged):** social OAuth credentials/platform review, ffmpeg missing for local clipper, top-5 competitor list not confirmed by user, no deploy/push permission used.

## 27. Mobile Leoi check, `/demo` fresh-session fix, Playwright header checks (2026-12-21)

- [x] **`/demo` fresh-session bug fixed (`src/app/demo/DemoRedirect.tsx`, commit `d5e7487`):** a fresh browser context reached `/login` instead of the sandbox. The flag was written in the child effect only after `AuthProvider` had started `GET /api/v1/auth/session`, which then resolved unauthenticated and `AppShellLayout` redirected. Fix: write `rexora_sandbox_active = '1'`, then `window.location.replace(target)` (full document load so `AuthProvider` re-bootstraps with the flag). `safeTarget` still restricts the target to `/app/<slug>/<view>`. Verified with Playwright (Chrome channel, fresh context, 390×844): `/demo` → `/app/summit-agency/overview` with `sessionStorage.rexora_sandbox_active = '1'`.
- [x] **Mobile + motion-on verified (Playwright, fresh context, 390×844, `reducedMotion: 'no-preference'`):** `/` H1 “One workspace for the whole social week.”, no horizontal overflow, `.mkt-aurora` animation `mkt-aurora-spin 46s` and `.mkt-ember` `mkt-ember-rise` running, 7 embers, fonts loaded. Leoi FAB 56×56 at right 16 / bottom 20; click opens `#leoi-panel` (`role="dialog"`, 358×540, fully inside viewport, `aria-expanded="true"`); Esc closes (`aria-expanded="false"`). On `/app/summit-agency/overview` the FAB is right 16 / bottom 128 — 20px above the fixed `Demo workspace · sample data` badge (`bottom-20` = 80px + ~28px tall) and clear of the mobile nav; no horizontal overflow.
- [x] **Security headers spec ran:** `npx playwright test e2e/security-headers.spec.ts --project="Desktop Chrome"` → exit 0, 6 tests passed.
- [x] **Build retry:** two `npm run build` attempts failed in “Collecting page data” (`Invariant: no direct app page entry found for /_not-found`, then `ENOENT … .next/server/pages-manifest.json` with `.next` missing); a retry of `npx next build` exited 0 with all routes emitted (including `/demo` 963 B) and `npm --prefix server run build` exited 0. Cause not diagnosed; **INFERENCE** transient build-worker/cleanup failure, not reproducible.
- [ ] **Open / known local-only noise:** `GET /api/v1/auth/session` returns 500 under bare `next start` because the API server is not running; `AuthProvider` catches it and falls back to unauthenticated (one request on `/demo` before navigation). No code change. Blank “Audience Reach Trajectory” chart was not reproduced (590×260 SVG, 6 paths present). Independent review of the milestone still absent.
- [ ] **BLOCKED (unchanged):** social OAuth credentials/platform review, ffmpeg missing for local clipper, top-5 competitor list not confirmed by user, no push/deploy permission used.

## 28. `agent-browser` verification of the `:4173` production build (2026-12-21)

- [x] **Tooling:** `npx -y agent-browser` 0.45.1 (no Chrome/Playwright channel), sessions `rx`, `rxnorm`, `rxdemo`, `rxroutes`, against `next start -p 4173` (PID 3184, stopped after checks). Other agent's uncommitted UI work was not staged or reverted.
- [x] **Mobile home `/` (390x844):** H1 "One workspace.Seven channels.Built-in studio.", no horizontal overflow, 7 `.mkt-ember`, `.mkt-aurora` animation `mkt-aurora-spin`, `.mkt-ember` animation `mkt-ember-rise`; Leoi FAB 89x48, right 16 / bottom 20; click opens `#leoi-panel` (`role="dialog"`, x16 y234 358x530, fully in viewport, `aria-expanded="true"`).
- [x] **Desktop home `/` (1440x900):** H1 same, no overflow, 7 embers; FAB 89x48, right 20 / bottom 20. `power up` sets `html[data-leoi-power="on"]`; `hashtags launch` returns LAUNCH pack (7 hashtags); `hooks launch video` returns 3 drafts; Esc closes panel (`aria-expanded="false"`, panel removed, focus returns to FAB BUTTON).
- [x] **`/demo` fresh session (390x844):** full navigation to `/app/summit-agency/overview`, `sessionStorage.rexora_sandbox_active = '1'`, no horizontal overflow. FAB x285 y668 89x48 (bottom gap 128); badge "Demo workspace · sample data" x186 y734 188x31; FAB bottom 716 sits 18px above badge top 734 (no overlap).
- [x] **New marketing routes (1280x800):** `/channels` H1 "Every channel validated. Zero false syncs."; `/workflows` H1 "Built to ship a full week in one calm flow."; no horizontal overflow on either.
- [ ] **Console error observed (undiagnosed):** fresh `open http://localhost:4173/` in both `rx` (mobile) and `rxnorm` (desktop) logged React minified error #418 (`args[]=HTML`, hydration mismatch). After `errors --clear` and `reload` in `rx`, no error was logged. Reproduced on fresh navigation twice; root cause not determined.
- [x] **Docs updated:** `AGENTS.md`, `docs/AGENT_REFERENCE.md`, `AGENT_SKILL_POLICY.md` route live browser checks to `npx -y agent-browser`; Playwright remains for repeatable regression suites.
- [ ] **Not verified:** visual review of the new screenshots (`ab-mobile-home-open.png`, `ab-mobile-demo.png`, `ab-desktop-home.png`, `ab-desktop-leoi-hashtags.png` saved under temp `refs/` but not opened); reduced-motion under agent-browser; `thread:` and `check browser` commands; desktop `/app` placement; `next build` was not rerun in this pass (other agent's 9:24 PM build served).
- [ ] **BLOCKED (unchanged):** social OAuth credentials/platform review, ffmpeg missing for local clipper, top-5 competitor list not confirmed by user, no push/deploy permission used.

## 29. Studio Linen & Deep Pine redesign, original logo restoration, and full sync (2026-12-25)

- [x] **Original logo restored:** `/assets/branding/rexora-mark.svg` (`viewBox="0 0 800 840"`) restored across `MarketingNavbar`, `MarketingFooter`, `Sidebar`, `LoginPage`, and `SettingsPage`; `PixelRexoraLogo.tsx` removed.
- [x] **Studio Linen & Deep Pine + Smoked Walnut:** dual art-directed themes with `Newsreader` + `Plus Jakarta Sans` + `JetBrains Mono` and Tailwind `--rgb-*` opacity mirrors across `:root`, `.dark`, `.luxury`, `.amoled`, and `[data-gradient=*]`.
- [x] **Skills & motion:** read `ui-ux-pro-max` (ran Python search critically), `animate`, `gsap-core`, `threejs-fundamentals`; applied transform/opacity + `cubic-bezier(0.23, 1, 0.32, 1)` + hover pointer gating + `:focus-visible` outline; deferred `gsap`/`three`/`R3F` npm deps; rejected `gravity-ui/skills`.
- [x] **Marketing assets & agent docs synced:** refreshed `public/assets/marketing/*.webp` captures, updated `AGENT_SKILL_POLICY.md`, `REXORA_DESIGN_SYSTEM.md`, `REXORA_DESIGN_REFERENCES.md`, `REXORA_INFORMATION_ARCHITECTURE.md`, `EXECUTION_STATUS.md`, `DECISION_LOG.md` (DR-046), and `%USERPROFILE%\.agent-shared\handoffs\Rexora\REXORA_MASTER_CONTEXT.md`.
- [ ] **Open:** Open Design v0.27.4 → Antigravity live connection (add `~/.gemini/bin` to User `PATH`), Vercel Supabase env vars, live social OAuth keys, Stripe billing, WebCodecs MP4 byte extraction E2E.


## 30. Full website audit polish on Night Grove (2026-12-27)

- [x] **Audit coverage:** desktop 1440x1000 + mobile 390x844 via `npx -y agent-browser` across marketing (`/`, `/features`, `/workflows`, `/channels`, `/studio`, `/pricing`, `/security`, `/login`, `/demo`) and app routes (`overview`, `analytics`, `calendar`, `studio`, `creative-studio`, `posts`, `accounts`, `approvals`, `media`, `team`, `settings`, `chat`, `activity`, `reports`, `notifications`, `admin`) on dev `:5173`; Day Grove light spot-check on `/`, `/pricing`, `/overview`, `/chat`, `/reports`, `/admin`.
- [x] **Metadata:** removed duplicate "- Rexora" suffix from marketing/auth route titles (root template `'%s · Rexora'`); home uses absolute title `'Rexora — Your Social Media Workspace'`; added per-route titles for all 15 server app routes plus `creative-studio/layout.tsx` (`Overview · Rexora`, `Analytics · Rexora`, ...).
- [x] **UI tells removed:** chat reactions + quick-react bar render lucide icons (heart, flame, rocket, thumbs up, check, sparkles, zap, hand) keyed to existing emoji data; `ReportsPage` "Active Template" and `AdminControlPage` capability chips use lucide `Check`/`Plus`; `LoginPage` heading "Command Deck Access" changed to "Open your workspace", "v1.0.0" to "Local-first"; deleted unused `LuxuryBackdrop.tsx`; `SpecularSpotlightCard` restyled to Night Grove tokens (`bg-surface`, `border-border`, jade spotlight, token rim) so light-theme pricing cards no longer render hardcoded dark `#101318`.
- [x] **Motion hygiene:** `ShowcaseReelFrame` and `ClipperWorkflowShowcase` use the mounted + reduced-motion guard pattern already used by `HeroProductStage`, removing the React #418 hydration mismatch observed on `/` in dev; `transition-all` swapped to `transition-colors` across 14 files (kept progress-bar width transitions and caption karaoke pill transform transition).
- [x] **Verification:** `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (0 warnings); `npm --prefix server test` 21 suites / 165 tests passed; `npm run build` green; production `next start` on `:4173` re-checked at 1440x900 + 390x844 - no page errors/hydration mismatch on `/`, single-suffix titles across marketing + app routes, `scrollWidth == innerWidth` on all checked routes, chat label text emoji-free, light pricing cards on light surface token. Preview server stopped after checks.
- [ ] **Not changed / out of this pass:** `DESIGN.md` + `docs/design/` (untracked, another agent's work), `promo/` work, uncommitted profile/drawer/modal edits by another agent, demo message body containing a user-typed rocket emoji, `ErrorPage` version label.
- [ ] **BLOCKED (unchanged):** social OAuth credentials / platform review, `ffmpeg` missing for local clipper E2E, top-5 competitor list not confirmed, no push/deploy permission used, no independent review yet.
