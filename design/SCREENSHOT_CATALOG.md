# REXORA — SCREENSHOT & VIEW SPECIFICATION CATALOG
## Visual Expectations, Layout Composition & Acceptance Criteria for All 11 Core Views

**Generated:** 2026-11-09  
**Status:** Approved Specification  

---

### 1. View 01 — Dashboard Overview (Command Center)
- **Visual Baseline:** `01-primary-dark-dashboard.png` + `02-aniq-dashboard.png`.
- **Top Bar:** Workspace switcher ("Acme Growth Studio"), Global Search (`⌘K`), Notifications bell (badge count), Profile menu with Universal Bull logo avatar.
- **Bento KPI Row (3 Columns):**
  - Total Audience Reach (`1.42M`, `+12.4%` sparkline, emerald).
  - Active Publishing Velocity (`48 Posts`, progress bar, teal).
  - Cross-Network Engagement Rate (`4.85%`, circular donut gauge, amber/teal).
- **Primary Section (8 Cols):** Recent Publishing Queue Table with status pills (`Published`, `Scheduled`, `In Review`, `Failed`).
- **Sidebar Widget (4 Cols):** Channel Health status (YouTube Token Active, Instagram Re-auth in 14d, Facebook OK), quick post action button.

---

### 2. View 02 — Omnichannel Content Studio (Post Composer)
- **Visual Baseline:** `04-content-studio-reference.png`.
- **Left Panel (Editor, 55%):**
  - Target Account Picker (chips for YouTube, Instagram, Facebook with toggle states).
  - Rich Text Area with hashtag autocomplete, emoji picker, mention detection.
  - Character and media constraint indicators per platform (e.g. YouTube Title 100, Instagram Caption 2200).
  - AI Assistant Panel (Prompt box: "Generate 3 hook variations", tone selector).
  - Media Drag-and-Drop Zone with thumbnail previews and video duration tags.
- **Right Panel (Live Device Simulator, 45%):**
  - Switchable device frames (Mobile Feed preview, Reel/Short 9:16 preview).
  - Platform-accurate header, avatar, username, caption truncation ("...more"), like/comment buttons.
- **Action Footer:** "Save as Draft", "Add to Queue", "Schedule Date/Time", "Publish Immediately".

---

### 3. View 03 — Interactive Content Calendar
- **Visual Baseline:** `05-content-calendar-reference.png`.
- **Controls Header:** Month / Week / Day view toggles, Next/Previous month controls, "Today" button, Channel filter pills, Status filter dropdown.
- **Calendar Grid:**
  - 7-column grid with subtle borders (`rgba(255, 255, 255, 0.05)`).
  - Day cells displaying date number, optimal posting time recommendation badges ("★ Best Time: 18:30").
  - Draggable post chips color-coded by channel:
    - YouTube: Red dot + video icon.
    - Instagram: Magenta dot + image/carousel icon.
    - Facebook: Blue dot + link/post icon.
- **Interaction:** Drag post between dates to instantly update scheduled timestamp; click post chip to open Contextual Post Drawer.

---

### 4. View 04 — Publishing Queue & Posts Table
- **Visual Baseline:** `01-primary-dark-dashboard.png` (Exact Layout Match).
- **Left Table Area (68% width):**
  - Filter tabs: `All`, `Scheduled`, `Drafts`, `Needs Approval`, `Published`, `Failed`.
  - Batch action bar on row selection (Bulk Reschedule, Bulk Delete, Export CSV).
  - Columns: Checkbox, Post ID (`POST-84920`), Thumbnail + Snippet, Channel, Scheduled Date/Time, Status Badge (`Published`, `Queued`, `Pending Approval`).
- **Right Contextual Inspection Drawer (32% width):**
  - Sticky panel showing selected post details: High-res preview, channel badge, creator attribution, compliance status, full audit log of edits.

---

### 5. View 05 — Unified Analytics Bento
- **Visual Baseline:** `03-analytics-reference.png` + `02-aniq-dashboard.png`.
- **Date Range Picker:** Presets ("Last 7 days", "Last 30 days", "Quarter to Date", Custom Range).
- **Chart Widgets:**
  - Follower & Subscriber Growth (Multi-line area chart with gradient fills).
  - Impressions vs Engagements (Composite bar + line chart).
  - Audience Demographics (Horizontal bar charts for age/location).
  - Top Performing Posts (Leaderboard cards sorted by CTR or engagement rate).
- **Export Actions:** "Export Executive PDF Report", "Export Raw CSV".

---

### 6. View 06 — Media Vault (Asset Library)
- **Visual Baseline:** `06-media-library-reference.png`.
- **File Management:**
  - Folder tree navigation on left (Brand Assets, Video B-Roll, Product Photos, Templates).
  - View mode toggle: Bento Grid (responsive cards) vs Dense List.
  - Multi-file dropzone with upload progress bars and Supabase Storage bucket integration.
- **Asset Detail Modal:** File dimensions, aspect ratio (16:9, 1:1, 9:16), file size, AI-generated tags, and direct "Use in Composer" button.

---

### 7. View 07 — Unified Social Inbox & Engagement Feed
- **Visual Baseline:** `08-chat-reference.png`.
- **Layout (Split 3-Column):**
  - Column 1 (25%): Channel message filters (All, YouTube Comments, Instagram DMs & Comments, Facebook Messages, Unread, Flagged).
  - Column 2 (35%): Conversation feed list with sender avatar, platform badge, preview snippet, sentiment badge (Positive, Neutral, Negative), timestamp.
  - Column 3 (40%): Active conversation thread, original post context card, internal team notes tab, quick response templates, send message bar.

---

### 8. View 08 — Team Workspaces & RBAC
- **Visual Baseline:** `07-team-reference.png`.
- **Features:**
  - Workspace selector and creation modal.
  - Team member table with Role pills: `Owner`, `Admin`, `Editor / Creator`, `Viewer / Client`.
  - Granular permission matrix checklist (Can Publish Directly, Requires Approval, Can View Analytics, Can Manage Billing).
  - "Invite Member" modal with email and pre-assigned role.

---

### 9. View 09 — Channel Accounts & OAuth Connections
- **Connected Accounts Grid:**
  - Dedicated cards for YouTube Channel, Instagram Professional Account, Facebook Page.
  - Connection status pill (`Active`, `Token Expired`, `Disconnected`).
  - Refresh Token button, permissions overview, follower count preview.
  - "Connect New Channel" workflow with standard OAuth redirect simulation / provider setup.

---

### 10. View 10 — Settings & Security Preferences
- **Tabs:**
  - Workspace Profile (Name, Timezone, Default Currency, Logo Upload).
  - Publishing Preferences (Default posting schedules, link shortener settings, UTM parameter templates).
  - Security & Authentication (Two-factor authentication status, Active sessions, Audit log table).
  - API Keys & Webhooks (Webhook URL configuration, signing secret generator).

---

### 11. View 11 — Authentication & Onboarding
- **Sign In / Sign Up Flow:**
  - Split screen or centered obsidian card with subtle teal/emerald ambient aura.
  - Universal Bull logo prominently displayed with sharp crimson accenting.
  - Email/Password form with validation + Social OAuth buttons (Google, GitHub).
  - Onboarding Step: "Select or Create your first Workspace" -> "Connect your first Channel".
