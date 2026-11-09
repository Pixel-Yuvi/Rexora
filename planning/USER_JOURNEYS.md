# REXORA — END-TO-END USER JOURNEYS & INTERACTION FLOWS
## Step-by-Step Navigational Paths, State Machine Hooks, Error Handling, and Visual Sequence Flows

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 01  

---

## 1. Journey 1: New Workspace Creation & Social Account Connection

### 1.1 Intent & Context
An agency director (Sarah) logs in for the first time, establishes an isolated workspace for a new client brand ("Nomad Gear"), and connects official YouTube and Instagram accounts via OAuth 2.0.

### 1.2 Step-by-Step Flow
1. **Landing & Authentication (`/auth/register` or `/auth/login`):**
   - User inputs email and secure password.
   - Supabase Auth verifies credentials and issues a JWT session cookie.
2. **Workspace Creation Wizard (`/app/onboarding`):**
   - User enters Workspace Name: `"Nomad Gear"`.
   - Workspace slug is auto-generated: `"nomad-gear"`.
   - User selects workspace timezone (`America/Denver`) and uploads client brand logo.
   - Database creates row in `workspaces` and sets user as `owner` in `workspace_members`.
3. **Channel Connection Manager (`/app/nomad-gear/accounts`):**
   - **Empty State:** UI renders an empty state card with teal specular border: *"No channels connected yet. Connect YouTube, Instagram, or Facebook to enable publishing."*
   - User clicks **"Connect Instagram Professional"**.
   - App redirects to Meta OAuth dialog with scopes: `instagram_basic`, `instagram_content_publish`, `pages_read_engagement`.
   - User grants permission; Meta redirects to `/auth/callback?code=AUTH_CODE`.
   - Backend exchanges code for a 60-day Long-Lived Token, retrieves Instagram Account details, encrypts token using `pgcrypto` AES-256, and stores in `channel_accounts`.
4. **Active State:**
   - Account card displays green status pill: `Active`.
   - Shows profile avatar, account handle (`@nomadgear`), and follower count (`44.2K`).

```mermaid
sequenceDiagram
    autonumber
    actor Sarah as Agency Director
    participant Web as Rexora Web App
    participant API as Rexora API
    participant DB as PostgreSQL (RLS)
    participant Meta as Meta Graph API

    Sarah->>Web: Submits New Workspace ("Nomad Gear")
    Web->>API: POST /api/v1/workspaces { name: "Nomad Gear", slug: "nomad-gear" }
    API->>DB: INSERT INTO workspaces (name, slug) & workspace_members (role: 'owner')
    DB-->>API: Workspace Created
    API-->>Web: 201 Created -> Navigate to /app/nomad-gear/accounts

    Sarah->>Web: Clicks "Connect Instagram"
    Web->>API: GET /api/v1/auth/instagram/authorize
    API-->>Web: Meta OAuth Redirect URL
    Web->>Meta: Opens Meta OAuth Flow
    Sarah->>Meta: Approves Scopes (Content Publish, Pages Read)
    Meta-->>Web: Redirects to /auth/callback?code=CODE
    Web->>API: POST /api/v1/accounts/instagram/exchange { code }
    API->>Meta: Exchanges Code for Long-Lived Token
    Meta-->>API: Access Token + IG Profile Data
    API->>DB: INSERT INTO channel_accounts (encrypted_token, username: "@nomadgear")
    DB-->>API: Account Saved
    API-->>Web: 200 OK
    Web-->>Sarah: Renders Account Card with Active Status Pill
```

---

## 2. Journey 2: Omnichannel Content Composition & Live Mobile Simulation

### 2.1 Intent & Context
A creator (Marcus) authors a high-cadence shortform video post, tailoring the caption and hashtags simultaneously for YouTube Shorts and Instagram Reels, assisted by Rexora's AI Hook Copilot.

### 2.2 Step-by-Step Flow
1. **Accessing Content Studio (`/app/:workspaceSlug/compose`):**
   - Split view loads: Left panel is the rich editor (55%), Right panel is the Live Device Simulator (45%).
2. **Channel Selection:**
   - Marcus clicks channel pill badges: **YouTube** and **Instagram**.
   - The editor displays shared fields and tabbed channel overrides.
3. **Media Upload:**
   - Marcus drags `video-final.mp4` (1080×1920, 48s, 64MB) into the dropzone.
   - Pre-flight client validation checks: Aspect ratio is `9:16`, duration is `< 60s`. Both YouTube Shorts and Instagram Reels gates pass.
   - Direct multipart upload streams file into Supabase Storage `/media-vault` bucket with an animated progress bar.
4. **AI Caption & Hook Generation:**
   - Marcus types initial idea: *"Why high-agency engineers build faster with Antigravity"*.
   - Clicks **"AI Hook Copilot"**.
   - Modal suggests 3 hook variations with estimated virality scores. Marcus selects Variation 2.
   - System formats caption:
     - For YouTube Shorts: Generates title (84 chars), description, and `#Shorts` tag.
     - For Instagram Reels: Generates punchy 2-line caption with 8 clustered hashtags.
5. **Live Mobile Simulator Verification:**
   - Marcus toggles between **YouTube Shorts** and **Instagram Reels** mobile simulator shells.
   - Verifies that UI buttons (Like, Share, Comment) do not obstruct critical on-screen text.
6. **Dispatch:**
   - Marcus clicks **"Schedule Post"** and picks `Tomorrow at 18:30`.
   - Post transitions to `SCHEDULED` in the database.

```mermaid
sequenceDiagram
    autonumber
    actor Marcus as Content Creator
    participant Web as Content Studio
    participant Storage as Supabase Storage
    participant API as Rexora API
    participant AI as Gemini / AI Copilot
    participant DB as PostgreSQL

    Marcus->>Web: Selects YouTube & Instagram + Drops video-final.mp4
    Web->>Web: Validates 9:16 Aspect & 48s Duration
    Web->>Storage: Direct Multipart Upload
    Storage-->>Web: Upload Complete (Asset URL returned)
    
    Marcus->>Web: Enters prompt & clicks "Generate Hooks"
    Web->>API: POST /api/v1/ai/generate-hooks { topic, tone: "High-Agency" }
    API->>AI: Prompts Gemini API for tailored hooks
    AI-->>API: 3 Formatted Hooks
    API-->>Web: Displays hook variations
    
    Marcus->>Web: Selects Hook & sets Schedule (Tomorrow 18:30)
    Web->>API: POST /api/v1/posts { channels, content, media_url, scheduled_at }
    API->>DB: INSERT INTO posts (status: 'scheduled', scheduled_at)
    DB-->>API: Created (ID: POST-84920)
    API-->>Web: 201 Created
    Web-->>Marcus: Toast confirmation: "Post Scheduled for Tomorrow at 18:30"
```

---

## 3. Journey 3: Visual Calendar Scheduling & Drag-and-Drop Rescheduling

### 3.1 Intent & Context
Sarah reviews Nomad Gear's monthly calendar, spots an empty slot on Thursday, and drags a Friday post to Thursday to optimize audience reach.

### 3.2 Step-by-Step Flow
1. **Calendar View (`/app/:workspaceSlug/calendar`):**
   - 7-column monthly grid renders with current month dates.
   - Days display AI recommendation badges: `"★ Best Time: 18:30"`.
   - Scheduled post chips are color-coded by destination channel:
     - Red badge: YouTube Shorts
     - Magenta badge: Instagram Reels
     - Blue badge: Facebook Post
2. **Drag-and-Drop Interaction:**
   - Sarah clicks and drags post chip `POST-84920` from `Friday Nov 14` to `Thursday Nov 13`.
   - Drag preview renders with Framer Motion spring physics.
   - On drop, the target cell highlights with teal specular glow.
3. **Optimistic UI & Backend Sync:**
   - The UI immediately moves the post chip to the new cell (zero layout flicker).
   - Client sends `PATCH /api/v1/posts/POST-84920/reschedule { scheduled_at: "2026-11-13T18:30:00Z" }`.
   - If network fails: Client gracefully reverts the post chip to its original cell and triggers an error toast notification.
4. **Contextual Inspection Drawer:**
   - Sarah clicks the rescheduled post chip.
   - Pinned 32% Contextual Detail Drawer slides in from right displaying post metadata, author, and preview.

---

## 4. Journey 4: Team Review, Threaded Drawer Comments & Approval

### 4.1 Intent & Context
A junior copywriter drafts a post for corporate brand client Finova. Corporate Lead (Elena) reviews the post, requests a disclaimer change via internal comment, and approves the post once updated.

### 4.2 Step-by-Step Flow
1. **Submission for Review:**
   - Junior copywriter completes caption and clicks **"Submit for Review"**.
   - Post state transitions: `DRAFT` $\rightarrow$ `PENDING_APPROVAL`.
   - Editor controls are locked for the junior copywriter.
2. **Notification & Inspection:**
   - Elena receives real-time notification badge on the notification bell (`🔔 1`).
   - Elena navigates to `/app/finova/posts` (Filter tab: `Needs Approval`).
   - Elena clicks row `POST-7721`. The **Contextual Detail Drawer** slides open on the right (340px).
3. **Internal Threaded Notes:**
   - Elena selects the **"Internal Notes"** tab inside the drawer.
   - Elena types: *"Please append standard disclaimer: Capital at risk. Regulated by FCA."*
   - Clicks "Send Note".
   - Note is broadcast via Supabase Realtime; junior copywriter sees the note appear instantly without page reload.
4. **Correction & Approval:**
   - Junior copywriter edits draft to include disclaimer and re-submits.
   - Elena reviews updated text in the Live Simulator and clicks **"Approve Post"**.
   - API executes:
     `UPDATE posts SET status='scheduled', approved_by=Elena_UUID, approved_at=NOW() WHERE id='POST-7721'`.
   - Post state transitions: `PENDING_APPROVAL` $\rightarrow$ `SCHEDULED`.
   - Immutable audit log entry recorded in `audit_logs`.

---

## 5. Journey 5: Deep Performance Analytics & Executive PDF Export

### 5.1 Intent & Context
Sarah conducts a monthly stakeholder performance review with client Nomad Gear, exploring reach trajectories and exporting a branded executive PDF presentation.

### 5.2 Step-by-Step Flow
1. **Analytics Bento (`/app/:workspaceSlug/analytics`):**
   - Top-line Bento KPI cards display:
     - **Total Reach:** `1.42M` (`+18.4%` sparkline, emerald).
     - **Engagement Velocity:** `4.85%` (circular donut meter).
     - **Publishing Cadence:** `48 Posts` (progress meter).
2. **Interactive Chart Exploration:**
   - Sarah toggles channel filters on the Recharts Area Chart to compare YouTube vs Instagram growth curves.
   - Hovers over data points to inspect peak engagement days.
3. **Post Performance Leaderboard:**
   - Table displays top 10 posts ranked by Click-Through-Rate (CTR).
   - Sarah clicks top-ranked post to open the Contextual Drawer and examine retention metrics.
4. **One-Click Executive PDF Export:**
   - Sarah clicks **"Export Report"** in the top header.
   - Modal allows selection of date range ("Last 30 Days") and format ("Executive PDF Presentation").
   - Backend renders a vector-styled PDF deck including client branding, KPI summary, top posts, and audience demographics.
   - Browser initiates instant binary download: `"Nomad-Gear-Performance-Report-Nov-2026.pdf"`.
