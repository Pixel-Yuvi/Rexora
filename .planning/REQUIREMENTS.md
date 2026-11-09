# Requirements: Rexora

**Defined:** 2026-11-09  
**Core Value:** A sovereign, obsidian-dark, real-time social operations command center for high-cadence agencies, creator studios, and enterprise brand teams across YouTube, Instagram, and Facebook.  
**Governing PRD:** `planning/PRD.md`  

---

## v1 Requirements

Requirements for the initial production-ready release of Rexora. Each requirement maps to a specific Ground State Prompt phase.

### Visual Identity, Tokens & Design System (DES)

- [ ] **DES-01**: Obsidian dark canvas theme (`#090A0F`), deep surfaces (`#0D0F17`, `#161926`), and teal/emerald atmospheric radial backlights.
- [ ] **DES-02**: Enterprise dual-theme architecture with seamless, zero-flash transition to Light Studio theme.
- [ ] **DES-03**: Tailored 12-column responsive Bento grid system derived from Aniq-UI structural standards.
- [ ] **DES-04**: Universal Bull Horns geometric "R" logo integration with crimson (`#DC2626`) accenting for brand signifiers.
- [ ] **DES-05**: Accessible typography hierarchy using Inter / Plus Jakarta Sans for UI and JetBrains Mono for data metrics.

### Technical Foundation & Monorepo Architecture (ARCH)

- [ ] **ARCH-01**: Clean npm workspaces monorepo structure separating frontend (`apps/web`), backend (`apps/api`), and shared types (`packages/types`).
- [ ] **ARCH-02**: React 19 + TypeScript + Vite + Tailwind CSS frontend shell with Lucide icons and Framer Motion transitions.
- [ ] **ARCH-03**: Node.js + Express + TypeScript layered backend API utilizing RFC 7807 Problem Details for all error responses.
- [ ] **ARCH-04**: Comprehensive environment configuration with validation schemas for Supabase and Netlify deployment.

### Database, Security & Row-Level Security (DATA)

- [ ] **DATA-01**: PostgreSQL relational schema covering Workspaces, Users, Workspace Members, Channel Accounts, Posts, Post Channels, Media Assets, and Audit Logs.
- [ ] **DATA-02**: 100% Row-Level Security (RLS) enforcement on all public tables with zero tenant cross-contamination.
- [ ] **DATA-03**: AES-256 encrypted storage for sensitive OAuth credentials and tokens using `pgcrypto`.
- [ ] **DATA-04**: Immutable, append-only PostgreSQL audit table recording all post lifecycle transitions and user actions.

### Authentication & Role-Based Access Control (AUTH)

- [ ] **AUTH-01**: Supabase Auth email/password authentication with secure HTTP-only cookies and JWT rotation.
- [ ] **AUTH-02**: Multi-tenant workspace switcher enabling instantaneous (< 150ms) tenant context changes.
- [ ] **AUTH-03**: Four-tier Role-Based Access Control (`Owner`, `Admin`, `Editor`, `Client Viewer`) enforced in API middleware and UI gates.
- [ ] **AUTH-04**: Secure session persistence across browser refreshes and tab closures.

### Omnichannel Content Studio & Preview Simulator (STUDIO)

- [ ] **STUDIO-01**: Multi-channel composer supporting simultaneous creation for YouTube, Instagram, and Facebook.
- [ ] **STUDIO-02**: Per-channel text overrides, character counters, and hashtag formatters.
- [ ] **STUDIO-03**: High-fidelity live mobile device preview simulator matching native YouTube, Instagram, and Facebook shells.
- [ ] **STUDIO-04**: AI Creative Copilot offering hook generation, tone selection, and hashtag clustering.
- [ ] **STUDIO-05**: Publishing dispatch actions for "Publish Now", "Add to Queue", "Schedule Slot", and "Save Draft".

### Interactive Calendar & Queue Orchestrator (CAL)

- [ ] **CAL-01**: Month, Week, and Day calendar views with smooth transitions and status filters.
- [ ] **CAL-02**: Drag-and-drop post rescheduling that updates PostgreSQL scheduled timestamps in real time.
- [ ] **CAL-03**: Color-coded channel badges and status chips (`Draft`, `Scheduled`, `Published`, `Failed`).
- [ ] **CAL-04**: AI-driven optimal posting time recommendation badges displayed on calendar grid cells.

### Queue Table & Contextual Inspection Drawer (QUEUE)

- [ ] **QUEUE-01**: Dense data table layout matching Reference 01 (`01-primary-dark-dashboard.png`) with row hover and selection checkboxes.
- [ ] **QUEUE-02**: Sticky 320px–360px Contextual Detail Drawer on the right displaying complete post telemetry and preview.
- [ ] **QUEUE-03**: Status pill badges with distinct theme colors (`Published` emerald, `Scheduled` teal, `Pending` amber, `Failed` crimson).
- [ ] **QUEUE-04**: Quick action controls in drawer for "Reschedule", "Edit", "Duplicate", and "Delete".

### Unified Analytics Bento & Reporting (ANLY)

- [ ] **ANLY-01**: Top-line KPI bento cards for Total Reach, Publishing Velocity, and Engagement Rate with sparklines.
- [ ] **ANLY-02**: Recharts area and bar charts for follower trajectory, impressions, and engagement distributions.
- [ ] **ANLY-03**: Post performance leaderboard sorted by engagement rate, clicks, or comments.
- [ ] **ANLY-04**: Single-click CSV dataset export and styled PDF executive summary generator.

### Media Vault & Cloud Storage (MEDIA)

- [ ] **MEDIA-01**: Supabase Storage bucket integration with chunked resumable uploads for images and 4K video files.
- [ ] **MEDIA-02**: Asset grid and list views with aspect ratio badges (1:1, 4:5, 16:9, 9:16) and duration indicators.
- [ ] **MEDIA-03**: Folder organization hierarchy and multi-tag filtering.
- [ ] **MEDIA-04**: Direct "Insert into Post" workflow transferring assets to the Content Studio without re-uploading.

### Realtime Synchronization & Team Collaboration (SYNC)

- [ ] **SYNC-01**: Supabase Realtime pub/sub synchronization broadcasting post status updates to active sessions in < 250ms.
- [ ] **SYNC-02**: Real-time notification center with unread counters and activity event feeds.
- [ ] **SYNC-03**: Unified 3-column Social Inbox aggregating cross-channel comments and direct messages.
- [ ] **SYNC-04**: Sentiment analysis classification badges (`Positive`, `Neutral`, `Urgent / Negative`) on incoming messages.

### Quality, Testing & Netlify Production Deployment (OPS)

- [ ] **OPS-01**: Comprehensive end-to-end Playwright automated test suites covering authentication, composer, and calendar flows.
- [ ] **OPS-02**: Full WCAG 2.2 Level AA accessibility compliance with 4.5:1 minimum contrast and complete keyboard navigation.
- [ ] **OPS-03**: Netlify production configuration (`netlify.toml`) with client-side SPA routing rewrites and API proxies.
- [ ] **OPS-04**: Zero build warnings, clean TypeScript compilation, and reproducible production bundle.

---

## v2 Requirements

Deferred to future releases. Documented and tracked for roadmap continuity.

### Advanced Automation & Expansion

- **AUTO-01**: Direct TikTok and LinkedIn native publishing integrations.
- **AUTO-02**: Public password-protected client presentation links for live calendar review.
- **AUTO-03**: Social listening radar monitoring brand mentions across public feeds.
- **AUTO-04**: Webhook dispatch engine for third-party automation tools (Zapier, Make).
- **AUTO-05**: Multi-language localization for Spanish, German, French, and Japanese.

---

## Out of Scope

Explicitly excluded to protect engineering velocity and focus.

| Feature | Reason for Exclusion |
| :--- | :--- |
| **Paid Ad Campaign Bidding** | Direct ad spend management belongs in Meta Ads Manager / Google Ads API; out of scope for organic SMM command center. |
| **Browser Video NLE Editing** | Timeline trimming, transitions, and audio mixing belong in CapCut/Premiere; Rexora ingests finished assets. |
| **Client Invoice Billing** | Agency invoice collection belongs in Stripe/QuickBooks; Rexora focuses on operations, not accounting. |
| **Decentralized Social Protocols** | Mastodon/Bluesky direct publishing represents < 2% of agency demand in v1. |

---

## Traceability Matrix

Mapping of v1 requirements to Ground State Prompts (02–15).

| Requirement ID | Target Ground State Prompt | Phase Name | Status |
| :--- | :--- | :--- | :--- |
| **DES-01, DES-02, DES-03** | **Prompt 02** | Design Reverse-Engineering & Layout Metrics | Pending |
| **DES-04, DES-05** | **Prompt 03** | Master Design System & Tailwind Theme | Pending |
| **ARCH-01, ARCH-02, ARCH-03, ARCH-04** | **Prompt 04** | Monorepo Workspace & Stack Architecture | Pending |
| **DATA-01, DATA-02, DATA-03, DATA-04** | **Prompt 05** | PostgreSQL Schema, DDL & 100% RLS | Pending |
| **ARCH-03, DATA-04** | **Prompt 06** | Express TypeScript Layered API & RFC 7807 | Pending |
| **AUTH-01, AUTH-02, AUTH-03, AUTH-04** | **Prompt 07** | Supabase Auth, Sessions & RBAC Middleware | Pending |
| **SYNC-01, SYNC-02** | **Prompt 08** | Supabase Realtime Pub/Sub & Notification Feed | Pending |
| **DES-01, DES-02, DES-03** | **Prompt 09** | Master App Shell, Navigation & Bento Layout | Pending |
| **STUDIO-01, STUDIO-02, STUDIO-03, STUDIO-04, STUDIO-05** | **Prompt 10** | Content Studio & Live Device Simulator | Pending |
| **CAL-01, CAL-02, CAL-03, CAL-04** | **Prompt 11** | Interactive Content Calendar & Scheduler | Pending |
| **QUEUE-01, QUEUE-02, QUEUE-03, QUEUE-04** | **Prompt 11** | Queue Table & Contextual Inspection Drawer | Pending |
| **ANLY-01, ANLY-02, ANLY-03, ANLY-04** | **Prompt 12** | Unified Analytics Bento & Report Export | Pending |
| **MEDIA-01, MEDIA-02, MEDIA-03, MEDIA-04** | **Prompt 13** | Media Vault & Supabase Storage Integration | Pending |
| **SYNC-03, SYNC-04, AUTH-03** | **Prompt 14** | Team Workspaces & Unified Social Inbox | Pending |
| **OPS-01, OPS-02, OPS-03, OPS-04** | **Prompt 15** | Playwright E2E Testing, Audits & Netlify Deploy | Pending |

**Coverage:**
- v1 requirements: 40 total
- Mapped to prompts: 40
- Unmapped: 0 

---
*Requirements defined: 2026-11-09*  
*Last updated: 2026-11-09 after Ground State Prompt 01 Completion*
