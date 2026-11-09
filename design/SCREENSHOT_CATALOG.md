# REXORA — SCREENSHOT & VIEW SPECIFICATION CATALOG
## Visual Expectations, Layout Composition & Acceptance Criteria for All 15 Core Application Views

**Document Version:** 2.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 02  

---

### 1. View 01 — Authentication (`/auth/login`, `/auth/register`, `/auth/forgot-password`)
- **Visual Baseline:** Brand immersion split-screen (45% left brand visual with obsidian teal aura / 55% right form container).
- **Branding:** Universal Bull Logo centered with bold crimson accenting and horizontal wordmark `REXORA`.
- **Form Controls:** Full-width Google and GitHub OAuth buttons (`#161926`), divider line, email and password floating inputs with teal focus rings, primary pill button `[Sign In / Create Account]`.
- **Acceptance Criteria:** Responsive collapse to 440px centered card on tablet/mobile; inline RFC 7807 problem details error display.

---

### 2. View 02 — Workspace Onboarding (`/app/onboarding`)
- **Visual Baseline:** Stepped configuration wizard (680px centered card on canvas `#090A0F`).
- **Steps:** 1. Workspace Details $\rightarrow$ 2. Connect Social Channels $\rightarrow$ 3. Invite Team.
- **Components:** Workspace name input, auto-generated slug badge, timezone dropdown, logo dropzone, channel connect cards (YouTube, Instagram, Facebook), email invitation chips.

---

### 3. View 03 — Dashboard Overview (`/app/:slug/dashboard`)
- **Visual Baseline:** Exact fusion of Reference A (`01-primary-dark-dashboard.png`) and Reference B (`02-aniq-dashboard-composite.png`).
- **Top Bar:** Workspace Switcher (`Acme Growth Studio`), Breadcrumbs (`Dashboard > Overview`), Search (`⌘K`), Notifications bell with badge (`16`), User Profile avatar.
- **Bento KPI Row (3 Columns):**
  - Total Audience Reach (`1.42M`, `+18.4%` sparkline, emerald).
  - Active Publishing Velocity (`48 Posts`, progress bar, teal).
  - Cross-Network Engagement Rate (`4.85%`, circular donut gauge, amber/teal).
- **Primary Section (8 Cols):** Tabular Publishing Queue with status pills (`Scheduled` teal, `Published` emerald, `Pending` amber, `Failed` crimson).
- **Sidebar Widget / Drawer (4 Cols):** Channel Health status widget and sticky 32% Contextual Detail Drawer (`ORD-AA908233` archetype converted to `POST-84920`).

---

### 4. View 04 — Unified Analytics Bento (`/app/:slug/analytics`)
- **Visual Baseline:** Reference B (`02-aniq-dashboard-composite.png` Dark Analytics view) + Buffer Insights reference.
- **Controls:** Date range pills (`7D`, `30D`, `90D`, `Custom`), channel filters, and `[Export Report]` pill button.
- **Bento Visualizations:**
  - Multi-line Audience Growth Area Chart (Recharts) with emerald/teal gradients.
  - Channel Distribution Donut Gauge.
  - Impressions vs Engagements grouped bar chart.
  - 7x24 Best Time to Post Heatmap matrix.
  - Top Performing Posts Leaderboard table sorted by CTR or engagement.

---

### 5. View 05 — Connected Accounts (`/app/:slug/accounts`)
- **Visual Baseline:** 3-column account health card grid.
- **Account Cards:**
  - YouTube Channel: Subscriber count, active scopes checklist, daily API quota progress bar (`3,200 / 10,000 units`).
  - Instagram Professional: Profile handle (`@nomadgear`), followers, rolling 24-hour publishing limit meter (`4 / 25 posts`).
  - Facebook Page: Page likes, token health indicator, permission scopes.
- **Actions:** One-click OAuth connect, token refresh button, and disconnect trigger.

---

### 6. View 06 — Omnichannel Content Studio (`/app/:slug/compose`)
- **Visual Baseline:** Reference 04 (`04-content-studio-reference.png`) split-pane layout.
- **Left Panel (Editor, 55%):**
  - Target channel selector chips (YouTube, Instagram, Facebook).
  - Rich textarea with dynamic character counters and hashtag clustering autocomplete.
  - AI Hook Copilot: Suggests 3 hook variations based on topic and tone.
  - Media Drag-and-Drop Dropzone with progress bar and 9:16 aspect ratio validation.
- **Right Panel (Live Device Simulator, 45%):**
  - Authentic mobile shell (iPhone 16 Pro styling) rendering native YouTube Shorts, Instagram Reels, and Facebook feed frames.
- **Footer:** `[Save Draft]`, `[Add to Queue]`, `[Schedule Slot...]`, `[Publish Immediately]`.

---

### 7. View 07 — Interactive Content Calendar (`/app/:slug/calendar`)
- **Visual Baseline:** Reference 05 (`05-content-calendar-reference.png`) Publer-inspired calendar.
- **Header:** Month / Week / Day toggles, `< Previous` `Today` `Next >` controls, channel filter chips.
- **Grid:** 7-column calendar grid with date badges, peak posting time recommendation stars (`★ 18:30`), and color-coded draggable post chips.
- **Interaction:** Drag-and-drop rescheduling with spring physics and instant optimistic sync; clicking chip opens sticky Contextual Drawer.

---

### 8. View 08 — Media Library / Media Vault (`/app/:slug/media`)
- **Visual Baseline:** Reference 06 (`06-media-library-reference.png`) Supabase Storage vault.
- **Hierarchy:** Folder tree navigation on left (B-Roll, Thumbnails, Photos, Templates).
- **Vault Grid:** Responsive asset cards with aspect ratio badges (`9:16`, `16:9`, `1:1`), duration badges, file sizes, and quick "Insert into Post" action.
- **Uploader:** Resumable multipart upload dropzone powered by Supabase Storage.

---

### 9. View 09 — Post Approvals Queue (`/app/:slug/approvals`)
- **Visual Baseline:** Two-column review layout (Left pending list / Right review viewer).
- **Review Viewer:** Side-by-side post version diffs, target channel preview, threaded team comments, and one-click `[Approve]` (Emerald) or `[Request Changes]` actions.

---

### 10. View 10 — Team Management & RBAC (`/app/:slug/team`)
- **Visual Baseline:** Reference 07 (`07-team-reference.png`) Linear-style team table.
- **Components:** Member table (Avatar, Name, Email, Role pill, Channel scopes, 2FA status, Last active), "Invite Team Member" modal with granular permission checkboxes.

---

### 11. View 11 — Team Chat & Social Inbox (`/app/:slug/inbox`)
- **Visual Baseline:** Reference 08 (`08-chat-reference.png`) 3-column unified inbox.
- **Columns:**
  - Col 1 (22%): Channel message filters & sentiment tags.
  - Col 2 (38%): Conversation feed with sender avatar, platform badge, sentiment pill (`Positive`, `Neutral`, `Negative`).
  - Col 3 (40%): Active conversation thread, original post context card, internal team notes tab, and canned reply templates.

---

### 12. View 12 — Notifications Center (`/app/:slug/notifications`)
- **Layout:** Activity feed with category tabs (`All`, `Approvals`, `Publishing Alerts`, `Mentions`, `System Health`).
- **Components:** Unread teal dot, event icon, clickable deep links, relative timestamps, and "Mark All as Read" trigger.

---

### 13. View 13 — Activity Log & Audit Trail (`/app/:slug/activity`)
- **Layout:** Compliance table showing immutable append-only event records.
- **Fields:** Timestamp (ISO), Actor UUID, Action Type (`POST_APPROVED`, `CHANNEL_CONNECTED`), Target Entity ID, IP address, and JSON before/after state inspector.

---

### 14. View 14 — Reports & Data Export (`/app/:slug/reports`)
- **Components:** Pre-built report template cards (Executive Monthly Deck, Raw CSV Dataset, Channel Growth Trajectory, SLA Audit), custom date picker, and instant PDF/CSV generator.

---

### 15. View 15 — Workspace Settings (`/app/:slug/settings`)
- **Tabs:** General Profile, Publishing Defaults, Brand & Watermarks, Security & 2FA, Emergency Controls, API Keys & Webhooks.
- **Emergency Kill-Switch:** Destructive crimson card with two-step confirmation to freeze all outgoing scheduled dispatches during a PR crisis.
