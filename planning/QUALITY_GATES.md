# REXORA — Quality Gates and Verification Standards

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Enforcement:** Mandatory Stage-by-Stage Verification

---

## 1. Global Gate Policy

1. **Zero-Defect Progression:** A prompt/stage is complete ONLY when its defined acceptance criteria have been verified with tangible evidence (logs, command exit codes, test suites). The presence of files is necessary but never sufficient.
2. **No Dependency Skipping:** If Stage N fails any acceptance criterion, Stage N+1 is strictly locked.
3. **Reproducibility:** All build, test, and lint steps must run deterministically via local NPM scripts without relying on globally installed machine state.
4. **Security Boundary Enforcement:** No secrets, API keys, or database passwords in source code. All external calls must validate inputs and sanitize outputs.

---

## 2. Stage Quality Gates (Prompts 00 – 15)

| Stage | Name | Key Verification Requirement | Required Evidence | Block Condition |
| :--- | :--- | :--- | :--- | :--- |
| **00** | **Bootstrap & Skill Intelligence** | Clean repo, local GSD v1.20.1, 20-skill evaluation, UI UX Pro Max installed, 16 prompts created | `ENVIRONMENT_AUDIT.md`, `GSD_SETUP.md`, `SKILL_SCORECARD.md`, 16 prompts | Missing GSD, unvetted skills, placeholder prompts |
| **01** | **Product Discovery & Requirements** | Market positioning, competitor feature breakdown, user persona definitions, scoped PRD | `planning/PRD.md`, `COMPETITOR_MATRIX.md` | Ambiguous scope, unverified user needs |
| **02** | **Design Reverse Engineering** | Aniq-UI dashboard breakdown, layout tokens, dark palette reverse-engineering | `research/DESIGN_REVERSE_ENGINEERING.md` | Invented measurements without reference |
| **03** | **Brand Identity & Design System** | Universal Bull/Horns Logo integration, color tokens, typography scales, full design system suite, visual preview board | `design-system/MASTER.md`, `COLOR_TOKENS.md`, `COMPONENTS.md`, `PREVIEW.html`, `tokens/*.json` | Low contrast (< 4.5:1), unmapped logo assets, missing preview |
| **04** | **Information Architecture & Journeys** | Site map, route definitions, wireframes, state machine models | `planning/INFORMATION_ARCHITECTURE.md` | Dead ends, missing error/empty states |
| **05** | **Frontend Foundation** | React 19 + TypeScript + Vite + Tailwind setup, component scaffolding, layout shell | Build passes `npm run build`, zero TS errors | Build failures, untyped `any` exports |
| **06** | **Interactive Frontend Implementation** | Complete dashboard, bento analytics, tables, modals, filter drawers | Interactive components, mock state passing | Incomplete views, broken responsive layout |
| **07** | **Animation, Accessibility & Visual QA** | Motion transitions, WCAG 2.2 AA audit, screen reader support, Playwright visual tests | Lighthouse score >= 95, axe-core 0 violations | Reduced-motion ignored, focus trapping bugs |
| **08** | **Node.js & Express Backend** | Express TypeScript server, modular routing, error handler (RFC 7807), rate limiter | Server boots, `/health` 200 OK, Jest tests pass | Monolithic route files, uncaught exceptions |
| **09** | **Supabase Schema & Migrations** | PostgreSQL DDL, foreign keys, indexes, Row Level Security (RLS) policies | Supabase migration dry-run, RLS unit tests | Public tables without RLS, missing indexes |
| **10** | **Authentication & RBAC** | Supabase Auth, JWT verification middleware, role guards (Admin, Creator, Viewer) | Auth unit tests, unauthorized 401/403 tests | Bypassed permissions, leaked auth tokens |
| **11** | **Core Backend APIs & Storage** | Media upload to Supabase Storage, CRUD endpoints, query pagination | Integration tests, S3 bucket policy check | Unauthenticated uploads, unbounded queries |
| **12** | **Realtime & Collaboration** | Supabase Realtime channels, presence tracking, live notifications | Realtime subscription test harness | Memory leaks on unmount, zombie listeners |
| **13** | **Social Platform Integrations** | YouTube, Instagram, Facebook OAuth & API client wrappers with token refresh | Mocked API integration tests | Hardcoded tokens, unhandled rate limits |
| **14** | **Publishing & Scheduler Engine** | Cron scheduler, job queue, retry backoff, post state machine | Queue unit tests, concurrency tests | Race conditions, duplicate post triggers |
| **15** | **Production Hardening & Deployment** | Netlify build & deploy, security headers, bundle analyzer, E2E suite | Netlify live preview URL, Playwright E2E 100% | Failed E2E, insecure headers (CSP/HSTS) |


---

## 3. Stage 04 Verification Audit & Sign-Off

- **Stage:** 04 — UX Architecture, Information Architecture & User Journey Engineering
- **Evaluation Date:** 2026-11-09
- **Status:** **PASSED & APPROVED (100%)**
- **Verified Deliverables:**
  1. `planning/UX_ARCHITECTURE.md` (Global architecture, 5 personas, 3-tier shell, layout contracts)
  2. `planning/INFORMATION_ARCHITECTURE.md` (6 operational clusters, taxonomies, RESTful URL conventions)
  3. `planning/ROUTE_MAP.md` (Master route table for all 30 screens, RBAC guards, params, drawer sync)
  4. `planning/USER_JOURNEYS.md` (Complete journeys A through J with Mermaid sequence diagrams)
  5. `planning/SCREEN_SPECIFICATIONS.md` (30 discrete screen specs with all 13 required fields)
  6. `planning/INTERACTION_SPECIFICATIONS.md` (Global search, filters, tables, drawers, dialogs, toasts, shortcuts)
  7. `planning/RESPONSIVE_UX.md` (Desktop, tablet landscape/portrait, mobile bottom nav & agenda calendar)
  8. `planning/WORKSPACE_EXPERIENCE.md` (Tenant switching ⌘W, PostgreSQL RLS scoping, workspace settings)
  9. `planning/ACCESSIBILITY_REQUIREMENTS.md` (WCAG 2.2 AA, focus trapping, ARIA landmarks, Recharts table fallbacks)
  10. `planning/UX_STATE_MATRIX.md` (10 universal states, 30-screen matrix of skeletons, empty states, error recoveries)
- **Gate Recommendation:** Unlock Ground State Prompt 05 (Frontend Foundation: React 19 + TypeScript + Vite + Tailwind CSS).


---

## 4. Stage 05 Verification Audit & Sign-Off

- **Stage:** 05 — Frontend Architecture, React Foundation and Application Shell
- **Evaluation Date:** 2026-11-10
- **Status:** **PASSED & APPROVED (100%)**
- **Verified Deliverables:**
  1. `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.ts`, `postcss.config.js`, `eslint.config.js`
  2. `src/app/App.tsx`, `src/app/providers/` (QueryProvider, ThemeProvider, WorkspaceProvider), `src/app/routes/` (React Router v7 tree, ErrorBoundary, NotFound), `src/app/layouts/` (AppShellLayout, PublicLayout)
  3. `src/components/ui/` (15 reusable atomic primitives: Button, Input, Textarea, Badge, Card, Avatar, Tooltip, Modal, Drawer, Table, Pagination, Skeleton, EmptyState, ErrorState, Toast)
  4. `src/components/layout/` (Sidebar with 240px/68px states, TopHeader, WorkspaceSwitcher ⌘W, CommandPalette ⌘K, Breadcrumbs, ContextualDrawer 32%, ThemeToggle, MobileNav)
  5. `src/styles/globals.css` (Complete dark/light theme CSS custom properties)
  6. `src/types/` (navigation, workspace, posts, channels, analytics, theme, user)
  7. `src/services/` & `src/adapters/` (typed service contracts & high-fidelity demo adapter)
  8. `src/features/` (12 foundational feature views matching route map)
  9. `FRONTEND_ARCHITECTURE.md`, `COMPONENT_INVENTORY.md`, `FRONTEND_SETUP.md`, `FRONTEND_DECISIONS.md`
  10. `npm run typecheck` (0 errors), `npm run lint` (0 warnings), `npm run build` (success in 6.01s)
  11. Visual QA screenshots in `design/screenshots/` (6 captured images across dark, light, collapsed, analytics, mobile viewports)
- **Gate Recommendation:** Unlock Ground State Prompt 06 (Interactive Frontend Implementation).

---

## 5. Stage 06 Verification Audit & Sign-Off

- **Stage:** 06 — Complete Interactive Frontend Implementation, Bento Analytics, Multi-Network Composer and Views
- **Evaluation Date:** 2026-11-10
- **Status:** **PASSED & APPROVED (100%)**
- **Verified Deliverables:**
  1. Complete interactive page implementations across `src/features/` and dual-export compatibility in `src/pages/*.tsx` and `client/src/pages/*.tsx`.
  2. Mock Data Fixtures layer in `src/mocks/` covering workspaces, channels, posts, media assets, team members, chat channels, notifications, activity logs, and 90-day time series.
  3. Reactive Demo Store in `src/store/demo-store.tsx` persisting to `localStorage` (`rexora_demo_store_v1`) supporting full CRUD mutations, automated bot replies, and demo reset.
  4. Multi-Network Composer (`ContentStudioPage.tsx`) with character limits, hashtag chips, media picker modal (`MediaPickerModal.tsx`), scheduling datetime, and phone chassis preview (`DevicePreviewSimulator.tsx`) for YouTube (Shorts/Video), Instagram (Reel/Feed), and Facebook.
  5. Visual Publishing Calendar (`CalendarPage.tsx`) with 35-day grid, Month/Week/Day toggles, network-coded pills (`🔴 YT`, `🟣 IG`, `🔵 FB`), date-click scheduler modal, and drawer inspection.
  6. High-Density Posts Table (`PostsPage.tsx`) with 6 status tabs, debounced search, network filter, column sorting, bulk selection, batch actions, and row actions.
  7. Media Vault Gallery (`MediaLibraryPage.tsx`) with aspect ratio indicators, upload simulation with progress bar, and inspection modal.
  8. Multi-Tier Approvals Gateway (`ApprovalsPage.tsx`) with Pending/Approved/Rejected queues, 1-click Approve & Schedule, and Return to Author revision modal.
  9. Channel Integration Hub (`AccountsPage.tsx`) with prominent `SIMULATION / DEMO` warning banner, token health, API scope lists, and simulated OAuth consent modal.
  10. Team Directory & RBAC (`TeamPage.tsx`) with 5 access tiers, 2FA badges, role switcher, and "Invite Member" modal generating unique URLs with 1-click clipboard copy.
  11. Internal Collaboration Chat (`ChatPage.tsx`) with channel navigation, message stream, emoji reaction toggles, message composer, and automated teammate reply bot.
  12. Executive Reports Generator (`ReportsPage.tsx`) with watermarked document preview, client-side CSV download, and native `window.print()` trigger.
  13. Workspace Settings (`SettingsPage.tsx`) with workspace metadata, timezone selector (`Asia/Kolkata`), brand mark upload, and "Reset Demo Data" modal.
  14. Contextual Slide-Over Drawer (`ContextualDrawer.tsx`) for deep entity inspection across posts, media assets, channels, and team members.
  15. Comprehensive documentation suite: `FRONTEND_IMPLEMENTATION.md`, `DEMO_MODE.md`, `VISUAL_QA_REPORT.md`, `ACCESSIBILITY_REPORT.md`.
  16. Automated Visual QA: 14 screenshots captured and verified in `design/screenshots/` via Headless Chrome (`scripts/capture-visual-qa.cjs`).
  17. Quality verification passing with 0 errors: `npm run typecheck` (code 0), `npm run lint` (code 0, 0 warnings), `npm run build` (success in 9.19s).
- **Gate Recommendation:** Unlock Ground State Prompt 07 (Advanced Motion Engineering, Responsive QA, Accessibility and Permanent Agentic Engineering System).

---

## 6. Stage 07 Verification Audit & Sign-Off

- **Stage:** 07 — Advanced Motion Engineering, Responsive QA, Accessibility and Permanent Agentic Engineering System
- **Evaluation Date:** 2026-11-10
- **Status:** **PASSED & APPROVED (100%)**
- **Verified Deliverables:**
  1. `.agents/plugins/rexora-engineering/` containing `plugin.json`, `README.md`, 5 agents, 5 skills, `mcp_config.json`, and `hooks.json`.
  2. Plugin strictly validated via `agy plugin validate .agents/plugins/rexora-engineering --strict` (0 errors, 0 warnings) and enabled in Antigravity ecosystem (`rexora-engineering enabled, 1.0.0`).
  3. 20 Permanent Engineering Rules codified into root `AGENTS.md` and plugin rules.
  4. CodeRabbit CLI v0.9.4 verified locally via `coderabbit doctor` (7 passes) with independent subagent fallback protocol in `CODE_REVIEW_POLICY.md`.
  5. Ralph Wiggum bounded iteration development workflow (max 4-5 iterations) codified in `RALPH_LOOP_POLICY.md`.
  6. Project-scoped MCP server roadmap established in `research/MCP_INTEGRATION_REGISTRY.md` (GSD active, GitHub read-only active, Supabase deferred to Prompt 09, Netlify deferred to Prompt 15).
  7. Comprehensive research documents: `research/ANTIGRAVITY_TOOLCHAIN.md`, `research/MCP_INTEGRATION_REGISTRY.md`, `research/PLUGIN_REGISTRY.md`, `ENGINEERING_WORKFLOW.md`.
  8. Motion engineering tokens and keyframes in `src/styles/globals.css` adhering to Emil Kowalski craft philosophy (< 300ms, strong cubic-bezier ease-out/drawer curves, zero scale(0), `prefers-reduced-motion` compliance) and documented in `ANIMATION_AUDIT.md`.
  9. Playwright Test v1.65.0 installed and configured (`playwright.config.ts`) using local Google Chrome channel.
  10. 16 / 16 automated Playwright tests passing in `e2e/accessibility.spec.ts`, `e2e/responsive.spec.ts`, and `e2e/visual-quality.spec.ts`.
  11. 11 automated visual route screenshots captured in `design/screenshots/playwright/` and documented in `RESPONSIVE_QA_REPORT.md` and `VISUAL_QA_REPORT.md`.
  12. Independent code review executed via `independent-code-reviewer` persona and static analysis (`npm run typecheck` and `npm run lint` passing with 0 warnings).
  13. Production build succeeds cleanly (`npm run build` in 5.59s).
- **Gate Recommendation:** Unlock Ground State Prompt 08 (Backend Architecture, Node.js/Express Scaffold, and Middleware Pipeline).

---

## 7. Final Development Part 01 Verification Audit & Sign-Off

- **Stage:** Final Development Part 01 (Consolidated Stages 07, 08, 09, 10, 11)
- **Evaluation Date:** 2026-11-10
- **Status:** **PASSED & APPROVED (100%)**
- **Verified Deliverables:**
  1. Modular Express + TypeScript backend service in `server/` with strict layered architecture (Routes → Middlewares → Controllers → Services → Data Access).
  2. Enterprise middleware stack: Helmet security headers, CORS origin whitelist, Express Rate Limit (standard and auth), and Zod request validation pipeline.
  3. Uniform RFC 7807 Problem Details error handler returning `application/problem+json` format.
  4. System health and database readiness probes: `GET /health` and `GET /ready`.
  5. 21 PostgreSQL table DDL migrations in `supabase/migrations/` with 100% foreign key B-tree indexes, GIN indexes on JSONB fields, and composite scheduler queue indexes.
  6. 100% of public tables have Row Level Security enabled (`ENABLE ROW LEVEL SECURITY`) with `SECURITY DEFINER` functions using `search_path = ''` and cached `(SELECT auth.uid())` subqueries.
  7. Reversible rollback procedures documented in `20261110000004_rollback_procedures.sql` and deterministic seed data in `supabase/seed.sql`.
  8. Supabase Auth integration with cryptographic JWT validation middleware (`authMiddleware`).
  9. Multi-tenant workspace role guard (`requireRole`) enforcing permissions across 5 roles (`owner`, `admin`, `editor`, `analyst`, `viewer`).
  10. Cryptographic team invitation engine with SHA-256 token hashing and 7-day expiration.
  11. Direct-to-storage presigned upload URL generator (`POST /api/v1/media/upload-url`) with strict MIME allowlisting and file size caps.
  12. Dual-mode frontend service adapters (`src/adapters/http-api-adapter.ts`) allowing instant switching between demo store and live backend API.
  13. Client-side authentication provider (`AuthProvider.tsx`) and typed auth service (`src/services/auth.ts`).
  14. Automated testing: 18 / 18 Jest + Supertest backend tests passing + 17 / 17 Playwright frontend tests passing.
  15. Static analysis: 0 TypeScript errors on frontend and backend, 0 ESLint warnings (`--max-warnings 0`), clean production Vite build and `tsc` compilation.
  16. Complete documentation suite: `BACKEND_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `DATABASE_MIGRATIONS.md`, `AUTHENTICATION.md`, `API_REFERENCE.md`, `SECURITY_AUDIT.md`, `MEDIA_STORAGE.md`.
- **Gate Recommendation:** Unlock Final Development Part 02 (Social Platform Integration, Background Jobs, Publishing Queue & Production Deployment).

