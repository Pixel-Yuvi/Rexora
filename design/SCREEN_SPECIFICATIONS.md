# REXORA — COMPLETE SCREEN SPECIFICATIONS CATALOG
## Detailed Visual Blueprints, Card Compositions, Interaction States, and Responsive Rules for All 15 Rexora Screens

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 02  
**Design Foundations:**
- Primary Visual Identity & Atmosphere: Reference A (`01-primary-dark-dashboard.png`)
- Component Composition & Layout: Reference B (`02-aniq-dashboard-composite.png` & Aniq-UI System)

---

## 1. Screen 01 — Authentication (`/auth/login`, `/auth/register`, `/auth/forgot-password`)

### 1.1 Main Layout & Architecture
- **Structure:** Split-screen layout (45% brand immersion left / 55% form interaction right) on desktop (`≥ 1024px`); centered obsidian floating card (`width: 440px`) on tablet/mobile.
- **Left Brand Showcase (Desktop):** Deep canvas `#090A0F` with prominent emerald/teal radial backlight (`radial-gradient(ellipse at 50% 40%, rgba(20, 184, 166, 0.20), rgba(9, 10, 15, 0) 70%)`). Universal Bull Logo prominently centered above bold display typography: *"The Sovereign Social Operations Command Center"*.
- **Right Form Shell:** Elevated charcoal card surface `#0D0F17` surrounded by subtle 1px border `rgba(255, 255, 255, 0.08)`.

### 1.2 Form Components & Card Composition
- **Header:** Horizontal lockup logo (`rexora-logo-horizontal.svg`), h1 *"Welcome to Rexora"* (24px font-bold `#F8FAFC`), subtitle *"Sign in to access your social operations cockpit"* (14px `#94A3B8`).
- **OAuth Social Auth Group:** Full-width pill buttons for Google and GitHub (`h-11`, background `#161926`, border `#1F2438`, hover `#252B40`).
- **Divider:** Line divider with centered text *"or continue with work email"* (12px `#64748B`).
- **Inputs:** Floating label text fields (`h-11`, background `#161926`, border `#282F48`, focus ring `0 0 0 2px rgba(20, 184, 166, 0.4)`).
- **Primary Action Button:** Full-width primary pill button (`h-12`, background `#14B8A6`, text `#090A0F` font-bold 15px, hover `#10B981`, active `scale-98`).

### 1.3 Interaction & Edge States
- **Loading State:** Button disables, shows spinning teal ring with text *"Authenticating..."*.
- **Error State:** Input border transitions to `#EF4444`, displays red alert banner with RFC 7807 problem details message.
- **Empty State:** Autofocus on first input (Email).

---

## 2. Screen 02 — Workspace Onboarding (`/app/onboarding`)

### 2.1 Main Layout & Architecture
- **Structure:** Stepped wizard container (`width: 680px` centered) on canvas `#090A0F`.
- **Progress Stepper Bar:** 3 steps: `1. Workspace Details` $\rightarrow$ `2. Connect Channels` $\rightarrow$ `3. Invite Team`.
- **Top Header:** Progress bar in teal (`#14B8A6`) with step indicator badges.

### 2.2 Card Composition & Fields
- **Step 1 (Workspace):**
  - Workspace Name input (`h-11`).
  - Auto-generated workspace slug pill (`rexora.app/nomad-gear`).
  - Timezone selector dropdown (`h-11`, searchable, default auto-detected via browser).
  - Brand Logo Upload dropzone: 80px circular drop well with camera icon.
- **Step 2 (Channels):**
  - Grid of 3 connection tiles: YouTube Channel, Instagram Professional, Facebook Page.
  - One-click OAuth connect buttons with live connection status chips.
- **Step 3 (Team):**
  - Multi-email invite chips input with role selector dropdown (`Admin`, `Editor`, `Viewer`).

### 2.3 Interaction States
- **Validation:** "Continue" button is disabled until Workspace Name is $\ge 3$ characters.
- **Responsive:** Container adapts to 100% width on `< 680px` with 16px horizontal margins.

---

## 3. Screen 03 — Overview Command Center (`/app/:slug/dashboard`)

### 3.1 Main Layout & Architecture
- **Visual Baseline:** Exact fusion of Reference A (`01-primary-dark-dashboard.png`) and Reference B (`02-aniq-dashboard-composite.png`).
- **Layout:** Collapsible sidebar (240px expanded / 68px collapsed), Sticky top header (64px), 12-column responsive Bento grid content container, Sticky 32% contextual detail inspection drawer.

### 3.2 Card Composition & Spacing
- **Row 1: Top-Line KPI Bento Cards (Col span 4 each):**
  - **Card 1 (Total Reach):** Display figure `1.42M` (28px font-bold `#F8FAFC`), sparkline trend curve in emerald (`+18.4%`), label `Total Audience Impressions`.
  - **Card 2 (Publishing Cadence):** Display figure `48 Posts` (28px font-bold), dual-segment horizontal progress bar (36 Published, 12 Queued), label `Active Queue Velocity`.
  - **Card 3 (Cross-Channel Engagement):** Display figure `4.85%` (28px font-bold), circular SVG donut gauge in amber/teal (`72% goal met`), label `Average Engagement Rate`.
- **Row 2: Left Data Table Area (Col span 8) & Right Detail Drawer (Col span 4):**
  - **Left Table Area (68% width):**
    - Action Header: Segmented status tabs (`All`, `Scheduled`, `In Review`, `Published`, `Failed`), search input with `⌘F`, primary action pill `[+ New Post]`, secondary `[Export Report]`.
    - Data Table: Row height 52px, checkboxes, thumbnail (36px), title + platform badges (YouTube, Instagram, Facebook), scheduled time, status pill badge (`Scheduled` teal, `Published` emerald, `Pending` amber, `Failed` crimson).
    - Pagination: Left label `1 - 14 of 300`, per-page selector `[10 v]`, right page buttons `< 1 2 3 .. 30 >`.
  - **Right Contextual Detail Drawer (32% width, 340px):**
    - Sticky container matching Reference A archetype (`ORD-AA908233` converted to `POST-AA908233`).
    - Header: Close button `✕`, Quick action dropdown `Mark as ▾`, Print, More actions `...`.
    - Key-Value Metadata: Status (`Scheduled` pill), Author (`Sarah Jenkins`), Target Channels (YouTube + Instagram), Scheduled Slot (`2026-11-10 18:30 GMT`).
    - Post Preview Well: 16px padding well `#161926` showing video thumbnail, title, and formatted caption.
    - Reach Telemetry Card: Subtotal impressions projection, engagement score, total impact rating highlighted in bold emerald.
    - Action Footer: Full-width pill button `[See Post Details]`.

---

## 4. Screen 04 — Analytics Bento (`/app/:slug/analytics`)

### 4.1 Main Layout & Architecture
- **Header Action Bar:** Date Range Selector pills (`7D`, `30D`, `90D`, `YTD`, `Custom`), Channel filter dropdown (`All Networks`, `YouTube`, `Instagram`, `Facebook`), Export action pill `[Export PDF / CSV]`.
- **Grid Layout:** 12-column responsive Bento grid with 20px gutters.

### 4.2 Card Composition & Visualizations
- **Col 1-8: Audience Growth Area Chart:** Recharts multi-line area chart with gradient fills (`rgba(20, 184, 166, 0.4)` to `rgba(20, 184, 166, 0)`). Tooltip on hover displays exact date, YouTube subscribers delta, and Instagram followers delta.
- **Col 9-12: Channel Distribution Donut:** SVG donut chart displaying audience split (YouTube 55%, Instagram 32%, Facebook 13%) with interactive legend.
- **Col 1-6: Impressions vs. Engagements Bar Chart:** Grouped bar chart comparing weekly reach against active comments/shares.
- **Col 7-12: Best Time to Post Heatmap:** 7-day $\times$ 24-hour matrix indicating optimal audience engagement density with glowing emerald/teal cells.
- **Col 1-12: Post Performance Leaderboard Table:** Ranked list of top 20 published posts sorted by CTR, video completion rate, or engagement rate.

---

## 5. Screen 05 — Connected Accounts (`/app/:slug/accounts`)

### 5.1 Main Layout & Architecture
- **Header:** Page title `Connected Social Channels`, subtitle `Manage API tokens, permissions, and channel connections`, action button `[+ Connect Channel]`.
- **Grid:** 3-column card grid (YouTube, Instagram, Facebook).

### 5.2 Card Composition & States
- **YouTube Account Card:**
  - Header: Red YouTube badge, channel avatar, channel name (`Tech With Marcus`), subscriber count (`820K`).
  - Health Status Pill: `Active` (Emerald) with green pulse dot.
  - Scopes List: `Upload Videos` (Checked), `Read Analytics` (Checked), `Manage Comments` (Checked).
  - Quota Usage Bar: Daily quota consumed (`3,200 / 10,000 units` - 32%).
  - Actions: `[Refresh Token]`, `[Channel Settings]`, `[Disconnect]`.
- **Instagram Professional Card:**
  - Header: Gradient Instagram badge, profile avatar, handle (`@nomadgear`), followers (`44.2K`).
  - Health Status Pill: `Active` (Emerald).
  - Token Expiration Warning: Inverted pill badge: `Token valid for 46 days`.
  - Publishing Rate Limit: `4 / 25 posts published today`.
- **Facebook Page Card:**
  - Blue Facebook badge, Page avatar, Page Name (`Nomad Gear Official`), Page likes (`12.8K`).

---

## 6. Screen 06 — Omnichannel Content Studio (`/app/:slug/compose`)

### 6.1 Main Layout & Architecture
- **Split Editor Layout:** 55% Left Composer Pane / 45% Right Live Device Simulator. Fixed height `calc(100vh - 64px)`.
- **Top Channel Selector Bar:** Interactive pill chips for YouTube, Instagram, Facebook with toggle states and unread counter alerts.

### 6.2 Left Composer Controls
- **Master vs Channel Override Tabs:** Allows writing one common caption or tailoring copy per platform.
- **Rich Editor Textarea:** Auto-expanding text area (`min-h-[180px]`), hashtag autocomplete popover, emoji picker, character counter dynamically calculating remaining characters per platform.
- **AI Hook Copilot Drawer:** Collapsible assistant prompt: *"Suggest 3 viral hooks for productivity creators"* $\rightarrow$ generates clickable suggestion cards.
- **Media Ingestion Dropzone:** Drag-and-drop well with upload progress bar, asset preview thumbnail, aspect ratio indicator (`9:16 Vertical Video`), duration badge (`48s`).
- **Footer Action Bar:** Pinned bottom bar: `[Save Draft]`, `[Add to Queue]`, `[Schedule Slot...]`, `[Publish Immediately]`.

### 6.3 Right Live Device Simulator
- **Device Frame Shell:** Renders high-fidelity smartphone silhouette (iPhone 16 Pro dimensions) with rounded edges, dynamic island, and authentic platform chrome.
- **Platform View Toggles:**
  - YouTube Shorts view: Vertical video background, right-side action buttons (Like, Dislike, Comments, Share), bottom author info + Sound ticker.
  - Instagram Reels view: Native Instagram header, bottom caption with `...more` truncation, audio track label.
  - Facebook Feed view: Profile header with timestamp, post copy, video player controls.

---

## 7. Screen 07 — Interactive Content Calendar (`/app/:slug/calendar`)

### 7.1 Main Layout & Architecture
- **Control Bar:** Month / Week / Day segmented toggle, `< Previous` `Today` `Next >` navigation buttons, Month Label (`November 2026`), Channel Filter dropdown, Status Filter dropdown.
- **7-Column Grid Container:** Responsive table-like grid with subtle borders `rgba(255, 255, 255, 0.05)`.

### 7.2 Cell Composition & Interaction
- **Day Cell:** Date number top-left (14px font-semibold), current day highlighted with teal circle ring.
- **Optimal Time Badge:** Top-right gold/teal star chip: `★ 18:30`.
- **Draggable Post Chips:**
  - Height 32px, rounded-lg, background `#161926`, border `1px solid rgba(255, 255, 255, 0.06)`, hover `border-teal-500/50`.
  - Icon & color dot: Red dot YouTube, Magenta dot Instagram, Blue dot Facebook.
  - Time label: `18:30` (Mono 11px).
  - Title snippet: Truncated text (12px `#F8FAFC`).
  - Drag Interaction: Framer Motion spring physics; dropping on a new date cell updates `scheduled_at` instantly.
  - Click Interaction: Opens the 32% Contextual Detail Drawer on the right.

---

## 8. Screen 08 — Media Library / Media Vault (`/app/:slug/media`)

### 8.1 Main Layout & Architecture
- **Sidebar Tree (Left 20%):** Folder navigation (`All Assets`, `B-Roll Video`, `Thumbnails`, `Product Photos`, `Brand Assets`, `Templates`).
- **Master Vault View (80%):** Top action bar with view toggle (Bento Grid vs Dense List), sort dropdown, tag filter, and primary pill button `[+ Upload Media]`.

### 8.2 Card Composition (Bento Grid Mode)
- **Asset Tile:** Aspect ratio container (16:9 or 9:16), rounded-xl, background `#0D0F17`, border `#1F2438`.
- **Badges:** Aspect ratio badge top-left (`9:16`, `1:1`, `16:9`), duration badge bottom-right (`0:48` in monospace pill).
- **Metadata Hover Bar:** File name, file size (`64.2 MB`), resolution (`1080 × 1920`), upload date.
- **Quick Action Overlay:** `[Insert into Post]`, `[Edit Tags]`, `[Download]`, `[Delete]`.

---

## 9. Screen 09 — Post Approvals Queue (`/app/:slug/approvals`)

### 9.1 Main Layout & Architecture
- **Filter Tabs:** `Pending My Approval (3)`, `Submitted by Me (2)`, `Approved History`, `Rejected / Needs Changes`.
- **Layout:** Two-column split: Left approval list (45%) / Right comprehensive audit & review viewer (55%).

### 9.2 Approval Reviewer Pane
- **Post Version Diff:** Highlights edits made between draft and submission.
- **Live Device Preview:** Exact rendering of post on target social network.
- **Threaded Review Notes:** Internal team comments list with author avatar, timestamp, and resolve checkbox.
- **Action Toolbar:**
  - `[Request Changes]` button: Opens feedback dialog.
  - `[Reject]` button: Sets status to `DRAFT` with required reason.
  - `[Approve Post]` primary pill button (Emerald `#10B981`): Sets status to `SCHEDULED` and logs approval timestamp.

---

## 10. Screen 10 — Team Management & RBAC (`/app/:slug/team`)

### 10.1 Main Layout & Architecture
- **Header:** Title `Team Members & Roles`, Member Count (`14 Active Members`), Action button `[+ Invite Member]`.
- **Data Table:** Dense table with columns: Member (Avatar + Name + Email), Role (`Owner`, `Admin`, `Editor`, `Client Viewer`), Assigned Channels, 2FA Status, Last Active, Actions (`Edit Role`, `Revoke Access`).

### 10.2 Role Assignment Modal
- Email address input, Role radio cards with capability checklists, Workspace channel access checkboxes (allow restricting editors to specific brands or channels).

---

## 11. Screen 11 — Team Chat & Social Inbox (`/app/:slug/inbox`)

### 11.1 Main Layout & Architecture (3-Column Split)
- **Column 1 (Channels & Filters, 22%):** `All Inbound`, `YouTube Comments`, `Instagram DMs`, `Facebook Messages`, `Unread`, `Flagged Negative Sentiment`.
- **Column 2 (Conversation Feed, 38%):** List of incoming messages/comments with author avatar, channel icon, preview snippet, sentiment badge (`Positive` green, `Neutral` slate, `Negative` red), timestamp.
- **Column 3 (Active Thread & Response, 40%):**
  - Top: Original post context card showing thumbnail and snippet.
  - Middle: Threaded message history.
  - Tabs: `Public Reply` vs `Internal Team Note` (yellow background well).
  - Bottom: Canned reply templates selector, rich input bar with send button.

---

## 12. Screen 12 — Notifications Center (`/app/:slug/notifications`)

### 12.1 Layout & Components
- **Category Filter Tabs:** `All`, `Approvals`, `Publishing Alerts`, `Mentions`, `System Health`.
- **Notification Item List:**
  - Unread indicator dot (Teal `#14B8A6`).
  - Icon badge indicating event type (Calendar icon for published post, Checkmark for approval, Alert triangle for failed dispatch).
  - Primary message text with clickable deep link to post or channel.
  - Relative timestamp (`2m ago`, `1h ago`).
  - Quick action: "Mark as read", "Dismiss".

---

## 13. Screen 13 — Activity Log & Audit Trail (`/app/:slug/activity`)

### 13.1 Layout & Table Architecture
- **Compliance Header:** Title `Immutable Audit Trail`, Date Range filter, User filter, Action Type filter (`POST_CREATED`, `POST_APPROVED`, `CHANNEL_CONNECTED`, `SETTINGS_CHANGED`).
- **Dense Data Table:**
  - Timestamp (Monospace ISO).
  - Actor (Avatar + Name + UUID).
  - Event Type (Uppercase badge pill).
  - Target Entity ID (`POST-84920`).
  - IP Address & User Agent.
  - JSON Diff Inspector: Clicking row opens drawer with before/after state diff.

---

## 14. Screen 14 — Reports & Data Export (`/app/:slug/reports`)

### 14.1 Layout & Card Composition
- **Report Template Cards:**
  - Executive Monthly Performance Deck (PDF).
  - Raw Engagement & Post Telemetry (CSV).
  - Channel Growth & Follower Trajectory (CSV).
  - Team Publishing Velocity & SLA Audit (PDF).
- **Custom Report Builder:** Date range picker, metric checkbox selector, client logo upload, "Generate Instant Report" button with live preview iframe.

---

## 15. Screen 15 — Workspace Settings (`/app/:slug/settings`)

### 15.1 Layout & Tab Architecture
- **Vertical Tabs:** `General Profile`, `Publishing Preferences`, `Brand & Watermark`, `Security & 2FA`, `Emergency Controls`, `API Keys & Webhooks`.
- **General Profile:** Workspace Name, Workspace Slug, Timezone, Currency.
- **Publishing Defaults:** Default scheduling windows, default UTM campaign parameters, link shortener configuration (`rex.to`).
- **Emergency Kill-Switch Panel:**
  - Warning card with crimson specular border (`#EF4444`).
  - Red button: `[Freeze All Upcoming Dispatches]`.
  - Confirmation modal requiring typing workspace name to immediately pause all scheduled worker jobs.
- **API Keys & Webhooks:** Signing secret generator, webhook endpoint URL input, test ping trigger.
