# REXORA — PRODUCT REQUIREMENTS DOCUMENT (PRD)
## The Sovereign Social Operations Command Center for High-Velocity Agencies, Creators, and Brand Teams

**Document Version:** 1.0.0  
**Status:** Approved Architectural Contract  
**Generated Date:** 2026-11-09  
**Product Directory:** `C:\Users\Yuvraj\Desktop\Rexora-GroundUp`  
**Governing Prompt:** Ground State Prompt 01  

---

## 1. Executive Summary & Strategic Vision

### 1.1 The Problem
Social media marketing teams, high-cadence digital creator studios, and digital marketing agencies manage dozens of social channels across YouTube, Instagram, and Facebook. However, the current software tooling ecosystem is plagued by severe friction:
1. **Sluggish, Cluttered User Interfaces:** Incumbent enterprise platforms (Hootsuite, Sprout Social) suffer from 10+ years of technical debt, resulting in multi-second page loads, convoluted menus, and jarring modal windows that break creator flow.
2. **Punitive Pricing Models:** Legacy vendors charge \$249 to \$499 per user per month. Agencies managing 15 client accounts are forced to share single-user logins, introducing security hazards and destroying auditability.
3. **Fragmented Workflows:** Creators write captions in Notion, edit media in Premiere/CapCut, schedule in Buffer, analyze metrics in native YouTube Studio / Meta Business Suite, and collaborate in Slack. This fragmentation costs teams 12–18 hours per week in context switching.
4. **Stale Polling Feedback:** Existing schedulers rely on periodic polling. When a post fails to publish or goes live, team members only discover the status minutes or hours later upon refreshing their browser.

### 1.2 The Rexora Solution
Rexora is a next-generation, high-performance social operations command center. Built with an Obsidian Dark aesthetic, responsive Bento-grid layout, React 19 SPA architecture, Supabase PostgreSQL with strict Row-Level Security (RLS), and real-time pub/sub synchronization, Rexora unifies content creation, multi-platform scheduling, deep analytics, and team collaboration into a single, cohesive command console.

### 1.3 Core Product Tenets
- **Speed as a Feature:** Every page transition, filter change, and queue operation must render in under 800 milliseconds (p95).
- **Zero Modal Traps:** Critical inspection workflows (such as viewing post details, analytics telemetry, or approval histories) occur inside a sticky 32% contextual slide-over drawer, preserving the user's navigational position.
- **Strict Multi-Tenant Isolation:** Complete cryptographic and database-level isolation between agency client workspaces via PostgreSQL Row-Level Security (RLS).
- **Design Excellence:** A masterfully engineered Obsidian Dark operational aesthetic illuminated by subtle emerald and teal atmospheric glow, accompanied by an enterprise-ready dual-theme system.

### 1.4 Visual Reference Ingestion & Design Adaptation
Rexora's visual baseline is informed by two official reference assets:
- **Primary Visual Reference (`design/references/01-primary-dark-dashboard.png`):** Sovereign authority for visual identity, dark OLED surfaces (`#090A0F`), deep charcoal containers (`#0D0F17`), atmospheric teal radial glow, dense tabular layout, and sticky 32% contextual inspection drawer.
- **Secondary Structural Reference (`design/references/02-aniq-dashboard-composite.png`):** Structural blueprint for 12-column Bento-grid composition, KPI cards with micro-sparklines, circular progress meters, and dual-theme (dark/light) parity.
- **Domain Adaptation Contract:** E-commerce elements from reference materials are strictly adapted to social media operations (orders $\rightarrow$ posts/broadcasts, products $\rightarrow$ creative media, routes $\rightarrow$ social networks, customer discount $\rightarrow$ reach/engagement). Zero e-commerce specific products, catalogs, carts, or checkout flows exist in Rexora.

---

## 2. Target User Personas & Workflows

### 2.1 Persona A: Sarah Jenkins — Agency Growth Director
- **Demographics:** Age 36, Founder & Growth Director at Horizon Digital (a 14-person digital agency).
- **Context:** Sarah's agency manages social media presence for 18 distinct e-commerce and B2B clients, generating over 450 posts per month.
- **Pain Points:**
  - High seat licensing costs on legacy platforms make giving clients direct dashboard access financially prohibitive.
  - Client approval bottlenecks: Drafts are sent via Google Docs and email threads, leading to version confusion and accidental publishing of unapproved copy.
  - Lack of strict workspace isolation: Junior copywriters could accidentally publish content to the wrong client's Facebook Page.
- **Sarah's Core Workflows in Rexora:**
  1. *Workspace Partitioning:* Creates an isolated workspace for each client with tailored timezone settings, brand guidelines, and dedicated social channel bindings.
  2. *Multi-Tier Approval Chains:* Enforces a rule where Junior Editors can draft posts, but posts cannot transition to `Scheduled` until approved by an Agency Admin or Client Guest.
  3. *Client Presentation Exports:* Generates clean, branded PDF executive summaries and CSV audit exports in a single click for monthly client reporting.
- **Technical Requirements:**
  - Multi-tenant workspace switching in < 150ms.
  - Role-based permissions (`Owner`, `Admin`, `Editor`, `Client Viewer`).
  - Read-only guest invitation links with zero access to billing or other client workspaces.

---

### 2.2 Persona B: Marcus Vance — Solo High-Cadence Creator
- **Demographics:** Age 25, Full-Time Tech & Productivity Creator.
- **Context:** Marcus produces daily content across YouTube Shorts, Instagram Reels, and Facebook Video, driving 3.2M monthly impressions.
- **Pain Points:**
  - Repetitive copy-pasting of captions, tags, and thumbnails across multiple web interfaces.
  - Uploading 4K video clips to slow cloud schedulers that crash mid-upload or compress footage poorly.
  - Missing optimal posting windows due to unpredictable rendering and queue delays.
- **Marcus's Core Workflows in Rexora:**
  1. *Omnichannel Composition:* Pastes his video hook once into the Composer. Uses Rexora's AI assistant to generate tailored captions and hashtags formatted specifically for YouTube Shorts (title + description + tags) and Instagram Reels (caption + first comment).
  2. *Instant Visual Simulation:* Previews how the video thumbnail, cropped 9:16 frame, and caption truncation will appear on native mobile screens before scheduling.
  3. *Batch Media Ingestion:* Drops 10 video clips into the Media Vault, applies global tags (`#review`, `#productivity`), and schedules an entire week's content calendar in under 20 minutes.
- **Technical Requirements:**
  - Direct S3/Supabase Storage chunked resumable upload with progress bar.
  - Real-time character counter and aspect ratio verification per platform.
  - Keyboard shortcuts (`⌘Enter` to queue, `⌘K` command bar).

---

### 2.3 Persona C: Elena Rostova — Corporate Brand & Compliance Specialist
- **Demographics:** Age 41, Head of Social Communications at a regulated FinTech enterprise.
- **Context:** Elena oversees 6 corporate brand accounts across multiple regional jurisdictions with strict compliance, legal, and public relations oversight.
- **Pain Points:**
  - Regulatory non-compliance: Team members posting unauthorized claims or outdated disclaimers without legal review.
  - Security risks: Dispersed passwords and lack of centralized single sign-on or session termination.
  - Inability to trace who edited or approved a controversial post after publication.
- **Elena's Core Workflows in Rexora:**
  1. *Immutable Audit Trail:* Every post creation, caption modification, schedule time shift, and approval stamp is recorded in an immutable, append-only PostgreSQL audit table.
  2. *Social Crisis Triage:* During a PR crisis, Elena uses the "Emergency Pause All Channels" kill-switch to immediately freeze all upcoming scheduled posts across all channels.
  3. *Unified Social Inbox Triage:* Monitors real-time incoming mentions and comments across YouTube and Facebook with automated sentiment flags (Positive, Neutral, Urgent/Negative).
- **Technical Requirements:**
  - Cryptographic audit trail with IP address, user agent, and timestamp logging.
  - Session revocation and 2FA authentication enforcement.
  - RFC 7807 structured error responses and granular role enforcement.

---

## 3. Product Scope & Functional Requirements

```
+--------------------------------------------------------------------------------------------------+
|                                    REXORA PLATFORM ARCHITECTURE                                  |
+--------------------------------------------------------------------------------------------------+
| [View 01: Overview Bento]   [View 02: Content Studio]     [View 03: Visual Calendar]             |
| [View 04: Publishing Queue] [View 05: Analytics Bento]    [View 06: Media Vault]                 |
| [View 07: Social Inbox]     [View 08: Team Workspaces]    [View 09: Channel Accounts]            |
| [View 10: Settings & Audit] [View 11: Auth & Onboarding]                                         |
+--------------------------------------------------------------------------------------------------+
| CORE ENGINES:                                                                                    |
| - Omnichannel Preview Engine (YouTube / Instagram / Facebook native CSS simulators)              |
| - Publishing Queue Scheduler (Cron + Event Trigger + Worker dispatch)                           |
| - Realtime Pub/Sub Sync Engine (Supabase Realtime channels)                                      |
| - Media Transformation & Storage Vault (Supabase Storage buckets + metadata tagging)             |
| - Role-Based Access Control (RBAC) & PostgreSQL Row-Level Security (RLS)                         |
+--------------------------------------------------------------------------------------------------+
```

---

### 3.1 Feature 1: Omnichannel Content Studio (Post Composer)
- **FR-1.1 Multi-Channel Selection:** Users can select one, two, or all supported channels (YouTube, Instagram, Facebook) for a single post.
- **FR-1.2 Tailored Channel Copy:** Users can author a master caption or customize copy per channel (e.g. detailed description for YouTube, punchy caption + hashtags for Instagram).
- **FR-1.3 Live Device Simulator:** Interactive preview simulator displaying native mobile shell (iOS/Android frame) with platform-accurate font, handle, avatar, timestamp, media aspect ratio, and interaction buttons (Like, Comment, Share).
- **FR-1.4 Character & Constraint Validation:**
  - YouTube: Title (max 100 chars), Description (max 5,000 chars), Tags (max 500 chars).
  - Instagram: Caption (max 2,200 chars), Hashtags (max 30 tags), Image/Video aspect ratios (1:1, 4:5, 9:16).
  - Facebook: Post text (max 63,206 chars), Link preview generation.
- **FR-1.5 AI Creative Copilot:** Integrated assistant providing:
  - 3 hook variations based on post intent.
  - Automatic hashtag clustering based on industry category.
  - Tone adjustment (Authoritative, Casual, Urgent, Educational).
- **FR-1.6 Publishing Dispatch:** Actions to "Publish Now", "Add to Queue", "Schedule for Specific Slot", or "Save as Draft".

---

### 3.2 Feature 2: Interactive Content Calendar & Queue Orchestrator
- **FR-2.1 Multi-Scale Views:** Month, Week, and Day grid views with smooth transitions.
- **FR-2.2 Drag-and-Drop Rescheduling:** Dragging a post card to a new date/time cell automatically updates the database record and re-queues the background worker job.
- **FR-2.3 Visual Queue Timeline:** Color-coded badges indicating platform destination and post state (`Draft`, `Scheduled`, `In Review`, `Published`, `Failed`).
- **FR-2.4 AI Optimal Time Badges:** Calendar displays recommended posting windows based on historical audience engagement peaks.
- **FR-2.5 Filtering & Search:** Filter by workspace channel, author, status, or keyword.

---

### 3.3 Feature 3: Contextual Detail Inspection Drawer
- **FR-3.1 Sticky Pinned Architecture:** Clicking any post in the Queue, Calendar, or Inbox opens a 320px–360px contextual panel on the right without shifting or unmounting the underlying view.
- **FR-3.2 Real-Time Telemetry:** Displays post status, schedule timestamp, assigned author, target channel badges, and full copy.
- **FR-3.3 Live Engagement Counter:** If published, displays live metrics (Impressions, Likes, Comments, Shares, Saves).
- **FR-3.4 Audit Trail History:** Shows chronological log of state changes (Created by Sarah -> Edited by Marcus -> Approved by Elena -> Published to YouTube).
- **FR-3.5 Quick Actions:** "Edit Copy", "Reschedule", "Duplicate to New Post", "Delete Post".

---

### 3.4 Feature 4: Unified Analytics Bento & Reporting
- **FR-4.1 Top-Line KPI Cards:**
  - Total Impressions / Reach (with 14-day sparkline).
  - Net Audience Growth (followers gained/lost across channels).
  - Average Engagement Rate (formula: `(likes + comments + shares) / impressions * 100`).
  - Total Posts Published vs Scheduled.
- **FR-4.2 Trend Visualizations:**
  - Follower Growth Area Chart (Recharts) with toggleable channel curves.
  - Best Performing Content Types (Reels vs Longform vs Carousel).
  - Day-of-Week & Hour-of-Day Engagement Heatmap.
- **FR-4.3 Post Leaderboard:** Data table sorting top posts by impressions, CTR, or comments.
- **FR-4.4 Report Exporting:** Clean CSV dataset export and styled PDF executive summary generation.

---

### 3.5 Feature 5: Media Vault (Asset Library)
- **FR-5.1 Cloud Storage Integration:** Backed by Supabase Storage S3-compatible buckets.
- **FR-5.2 File Format Support:**
  - Images: JPEG, PNG, WebP, GIF (up to 25MB).
  - Videos: MP4, MOV (up to 500MB).
- **FR-5.3 Organization & Metadata:** Folder hierarchy, asset tagging, file dimensions, color palette extraction, and duration display.
- **FR-5.4 Instant Ingestion:** "Use in Post" button instantly inserts asset into Content Studio without re-uploading.

---

### 3.6 Feature 6: Unified Social Inbox & Engagement Feed
- **FR-6.1 Consolidated Inbox Feed:** Aggregates incoming comments and direct messages across connected YouTube, Instagram, and Facebook channels into a unified feed.
- **FR-6.2 Sentiment Flagging:** Automatic classification of comments into `Positive`, `Neutral`, or `Urgent / Negative`.
- **FR-6.3 Threaded Conversation View:** Displays the original post context alongside the comment thread.
- **FR-6.4 Quick Reply Templates:** Canned responses for common community inquiries.
- **FR-6.5 Internal Team Notes:** Private team comments visible only within the Rexora workspace, enabling collaboration before replying publicly.

---

### 3.7 Feature 7: Multi-Tenant Workspaces & RBAC
- **FR-7.1 Workspace Hierarchy:** Users can belong to multiple workspaces with distinct roles in each.
- **FR-7.2 Role Matrix:**
  - `Owner`: Full administrative privileges, billing management, workspace deletion.
  - `Admin`: Channel connection, team member invitation, approval override, publishing rights.
  - `Editor / Creator`: Post drafting, calendar scheduling, asset uploading (requires approval if enforced).
  - `Viewer / Client`: Read-only access to calendar, live queue, and analytics reports.
- **FR-7.3 Row-Level Security (RLS):** Every query executed against the database is bounded by `workspace_id = current_setting('app.current_workspace_id')`.

---

## 4. Non-Functional Requirements & Performance SLAs

### 4.1 Performance & Latency
- **NFR-1.1 Initial Page Load:** First Contentful Paint (FCP) < 600ms, Largest Contentful Paint (LCP) < 1.2s on standard broadband.
- **NFR-1.2 In-App Route Transitions:** Client-side SPA navigation < 150ms.
- **NFR-1.3 API Response Latency:** p95 backend response time < 300ms for read queries, < 500ms for complex mutations.
- **NFR-1.4 Realtime State Propagation:** Post status changes broadcast to all active workspace sessions in < 250ms via Supabase Realtime WebSocket.

### 4.2 Availability & Reliability
- **NFR-2.1 Uptime SLA:** 99.9% application availability.
- **NFR-2.2 Publishing Worker Fault Tolerance:** Background scheduler implements exponential backoff retry (1m, 5m, 15m) upon upstream API rate limits or transient errors. Failed posts record exact RFC 7807 problem details in the database.

### 4.3 Security & Compliance
- **NFR-3.1 Data Protection:** All communication encrypted in transit via TLS 1.3. Sensitive OAuth access tokens encrypted at rest in PostgreSQL using `pgcrypto` AES-256.
- **NFR-3.2 Authentication:** Managed via Supabase Auth with secure HTTP-only cookies and JWT rotation.
- **NFR-3.3 Zero Data Leakage:** 100% of public database tables protected with PostgreSQL Row-Level Security (RLS) policies.

### 4.4 Accessibility (a11y)
- **NFR-4.1 WCAG Standard:** Full compliance with WCAG 2.2 Level AA.
- **NFR-4.2 Contrast Ratio:** Minimum 4.5:1 for body copy against Obsidian surfaces; 3:1 for large display text and UI boundaries.
- **NFR-4.3 Keyboard Navigation:** Full accessibility via keyboard (`Tab`, `Shift+Tab`, `Arrow` keys in grid/calendar, `Escape` to close drawers, `Enter`/`Space` to activate). Screen reader aria labels on all interactive icons.

---

## 5. MoSCoW Feature Prioritization

```
===================================================================================================
MUST HAVE (P0 - Foundation for v1.0 Launch)
===================================================================================================
- Obsidian Dark Master Shell with Aniq-inspired 12-column responsive Bento grid.
- Dual-theme system (Dark Obsidian default, Light Studio theme).
- Omnichannel Content Studio with live device simulator for YouTube, Instagram, and Facebook.
- Interactive Content Calendar with drag-and-drop date rescheduling.
- Publishing Queue Table with sticky 32% Contextual Inspection Drawer (exact match to Reference 01).
- Unified Analytics Dashboard with KPI sparklines, follower growth curves, and post leaderboard.
- Media Vault with Supabase Storage bucket uploads and folder tagging.
- Team Workspace Switcher and RBAC roles (Owner, Admin, Editor, Client Viewer).
- Supabase Auth integration with secure JWT sessions.
- PostgreSQL database schema with 100% Row-Level Security (RLS) enforcement.
- Supabase Realtime synchronization for live post status updates.
- End-to-end Playwright automated test suites and Netlify SPA deployment.

===================================================================================================
SHOULD HAVE (P1 - Post-Launch Fast Follow)
===================================================================================================
- Unified Social Inbox with threaded comment triage and internal team discussion notes.
- AI Creative Copilot for caption generation and hashtag clustering.
- CSV and PDF executive analytics report export engines.
- Emergency "Freeze All Channels" publishing kill-switch.
- Automated token expiration alerts and one-click reconnect prompts.

===================================================================================================
COULD HAVE (P2 - Future Horizon)
===================================================================================================
- TikTok and LinkedIn channel integration.
- Public read-only client presentation portal links with password protection.
- Competitor social listening and sentiment radar benchmarking.
- Custom webhook dispatcher for external Zapier / Make automation.

===================================================================================================
WON'T HAVE (v1 Out of Scope)
===================================================================================================
- Direct paid ad campaign bidding or budget management (Meta Ads Manager / Google Ads API).
- Native video editing timeline (trimming/transitions) inside the browser.
- Invoicing and billing collection for agency client retainers.
- Multi-language UI localization beyond English in initial release.
===================================================================================================
```

---

## 6. Traceability Matrix to Ground State Prompts

| PRD Functional Area | Target Ground State Prompt | Deliverable Artifacts |
| :--- | :--- | :--- |
| **Visual Architecture & Reverse Engineering** | **Prompt 02** | `DESIGN_REVERSE_ENGINEERING.md`, `LAYOUT_METRICS_SPEC.md` |
| **Design System, Tokens & Theme** | **Prompt 03** | `design-system/MASTER.md`, `design-system/TOKENS.md`, `tailwind-theme.json` |
| **Monorepo Stack & Engineering Architecture** | **Prompt 04** | `apps/web/`, `apps/api/`, `packages/types/`, Vite + Tailwind + Express |
| **Database Schema, DDL & RLS Policies** | **Prompt 05** | `supabase/migrations/001_initial_schema.sql`, 100% RLS rules |
| **Express TypeScript Layered API** | **Prompt 06** | `apps/api/src/`, RFC 7807 Error handlers, Controllers, Services |
| **Supabase Authentication & RBAC** | **Prompt 07** | Auth middleware, JWT verification, session management |
| **Realtime Pub/Sub & Live Updates** | **Prompt 08** | Supabase Realtime channels, optimistic UI reconciliation |
| **Master Navigation, App Shell & Bento** | **Prompt 09** | App shell, collapsible sidebar, top bar, breadcrumbs, drawer |
| **Content Studio & Device Simulator** | **Prompt 10** | Multi-channel composer, live preview, character counter |
| **Content Calendar & Queue Scheduler** | **Prompt 11** | Interactive calendar grid, drag-and-drop, queue table |
| **Analytics Bento & Metrics** | **Prompt 12** | Recharts area/bar charts, KPI sparklines, leaderboard |
| **Media Vault & Supabase Storage** | **Prompt 13** | Storage bucket dropzone, asset grid, metadata modal |
| **Social Inbox & Team Workspaces** | **Prompt 14** | Threaded comments, sentiment pills, workspace switcher |
| **Playwright Testing & Netlify Deploy** | **Prompt 15** | E2E test suites, security audit, Netlify SPA production build |
