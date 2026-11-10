# REXORA — Architectural and Engineering Decision Log

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Current Stage:** Ground State Prompt 00 (Foundation & Skills)

---

## Decision Record 001: Workspace Isolation and Green-Field Clean Repository
- **Date:** 2026-11-09
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The previous codebase exists at `C:\Users\Yuvraj\Desktop\Rexora`.
- **Decision:** Establish a completely clean, isolated directory at `C:\Users\Yuvraj\Desktop\Rexora-GroundUp`. Initialize a new Git repository with `main` branch. Treat the previous directory as an immutable read-only reference. Under no circumstances will old files be overwritten or deleted.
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

