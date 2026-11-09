# REXORA — COMPLETE USER JOURNEY SPECIFICATION (JOURNEYS A THROUGH J)
## Step-by-Step Workflows, Decision Logic, Error Recovery Paths, and Mermaid Sequence Architectures

**Document Version:** 2.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Journey Overview & Index

This specification defines the 10 foundational interaction journeys across Rexora:
- **Journey A:** First-Time User Onboarding & Workspace Initialization
- **Journey B:** Team Member Invitation & Role Provisioning
- **Journey C:** Social Network OAuth Connection & Token Verification
- **Journey D:** Multi-Platform Content Creation & Hook Ideation
- **Journey E:** Content Approval, Threaded Commentary & Sign-Off
- **Journey F:** Visual Content Scheduling & Queue Placement
- **Journey G:** Automated Publishing Engine, Webhook Verification & Error Recovery
- **Journey H:** Cross-Network Analytics Exploration & Executive Report Export
- **Journey I:** Real-Time Team Chat, Channels & In-Context File Sharing
- **Journey J:** Workspace Governance, Role Alterations & Immutable Audit Inspection

---

## 2. Journey A: First-Time User Onboarding

### 2.1 Intent & Context
A new agency director or creator visits Rexora, signs up, verifies their email, configures their initial workspace, sets up their profile, and lands on their personalized dashboard with an empty-state checklist.

### 2.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as New User (Owner)
    participant Web as Rexora Web App
    participant Auth as Supabase Auth
    participant API as Rexora API Server
    participant DB as PostgreSQL Database

    User->>Web: Lands on /auth/register
    User->>Web: Enters Email, Full Name, Password
    Web->>Auth: signUp(email, password, { full_name })
    Auth-->>Web: Session created (Pending email verification)
    Web->>User: Displays /auth/verify screen ("Check your inbox")

    User->>Web: Clicks magic link in email (/auth/verify?token=...)
    Web->>Auth: verifyOtp(token)
    Auth-->>Web: Email confirmed, Session Token returned
    Web->>API: GET /api/v1/workspaces/me
    API-->>Web: 200 OK [] (0 workspaces)
    Web->>User: Redirects to /app/onboarding?step=1

    User->>Web: Step 1: Enters Workspace Name ("Summit Agency"), Slug ("summit-agency")
    User->>Web: Step 2: Uploads Brand Logo, Selects Timezone ("America/Chicago")
    User->>Web: Step 3: Selects Primary Channels (YouTube, Instagram)
    Web->>API: POST /api/v1/workspaces { name, slug, timezone, logo }
    API->>DB: INSERT INTO workspaces & INSERT INTO workspace_members (role: 'owner')
    DB-->>API: Workspace Created (UUID)
    API-->>Web: 201 Created { workspaceSlug: "summit-agency" }
    Web->>User: Redirects to /app/summit-agency/overview (Onboarding Checklist Active)
```

### 2.3 Step-by-Step Actions & Decision Branches
1. **Landing & Registration (`/auth/register`):**
   - User provides work email, password (≥8 characters, 1 number, 1 special symbol), and full name.
   - *Decision:* If email already exists, form displays error: *"An account with this email already exists. Please sign in."* with quick link to `/auth/login`.
2. **Email Verification (`/auth/verify`):**
   - App renders high-contrast verification state showing user's email address and a "Resend verification email" button with 60-second cooldown timer.
3. **Workspace Creation Wizard (`/app/onboarding`):**
   - Step 1: Workspace Name & Auto-generated slug (debounced check against existing slugs).
   - Step 2: Timezone selector with browser auto-detection default.
   - Step 3: Platform preference selector (YouTube, Instagram, Facebook).
4. **Initial Dashboard Landing (`/app/:workspaceSlug/overview`):**
   - Renders "Workspace Setup Checklist" Bento card with 3 action items:
     - [ ] Connect your first social account (+25% progress)
     - [ ] Upload an asset to the Media Vault (+25% progress)
     - [ ] Draft your first scheduled post (+50% progress)

---

## 3. Journey B: Team Invitation & Role Provisioning

### 3.1 Intent & Context
A Workspace Owner or Administrator invites an external collaborator (e.g. David, a freelance copywriter) as a `Content Editor`. The invitee accepts, creates an account, and is granted exact role-restricted access.

### 3.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Workspace Owner
    participant Web as Rexora Web App
    participant API as Rexora API Server
    participant DB as PostgreSQL Database
    participant Mail as Resend / SMTP Engine
    actor Invitee as Invited Team Member

    Owner->>Web: Navigates to /app/summit-agency/team
    Owner->>Web: Clicks "Invite Member" -> Opens Modal
    Owner->>Web: Inputs email ("david@summit.com"), selects Role ("editor")
    Web->>API: POST /api/v1/workspaces/summit-agency/invitations
    API->>DB: INSERT INTO workspace_invitations (email, role, token, expires_at)
    API->>Mail: Send invitation template with secure URL
    Mail-->>Invitee: Delivers invite email with 7-day token link

    Invitee->>Web: Clicks https://app.rexora.com/invite/tok_8921a
    Web->>API: GET /api/v1/invitations/verify?token=tok_8921a
    API-->>Web: 200 OK { workspaceName: "Summit Agency", role: "editor", email: "david@summit.com" }
    
    alt Existing Rexora User
        Web->>Invitee: Prompts for password to sign in
    else New User
        Web->>Invitee: Displays streamlined registration (prefilled email)
    end

    Invitee->>Web: Submits credentials
    Web->>API: POST /api/v1/invitations/accept { token: "tok_8921a" }
    API->>DB: INSERT INTO workspace_members (workspace_id, user_id, role: 'editor')
    API->>DB: UPDATE workspace_invitations SET status = 'accepted'
    API-->>Web: 200 OK { success: true }
    Web->>Invitee: Navigates to /app/summit-agency/overview (Editor View)
```

### 3.3 Success & Error Recovery
- **Success:** Invitee is bound to `summit-agency` as `editor`, audit log records `team.member_joined`, Owner receives notification.
- **Error (Token Expired >7 Days):** UI displays error banner: *"This invitation link has expired. Please contact your workspace administrator to request a new invite."*
- **Error (Email Mismatch):** If invitee logs in with an email different from the invitation recipient, system rejects join with a clear explanation.

---

## 4. Journey C: Social Account Connection (OAuth 2.0)

### 4.1 Intent & Context
An Administrator connects an official Instagram Professional account and a YouTube Brand Channel to the workspace, validating scopes and persisting encrypted tokens.

### 4.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Workspace Administrator
    participant Web as Rexora Web App
    participant API as Rexora API Server
    participant Meta as Meta Graph API / Google OAuth
    participant DB as PostgreSQL Database

    Admin->>Web: Navigates to /app/summit-agency/accounts
    Admin->>Web: Clicks "Connect Instagram"
    Web->>API: GET /api/v1/oauth/instagram/authorize?workspace=summit-agency
    API-->>Web: Returns signed OAuth redirect URL with CSRF state token
    Web->>Meta: Browser redirects to Instagram OAuth Consent Screen
    
    Admin->>Meta: Approves permissions (instagram_basic, instagram_content_publish)
    Meta-->>Web: Redirects to /auth/callback?code=AUTH_CODE&state=STATE_TOKEN
    Web->>API: POST /api/v1/oauth/instagram/callback { code, state }
    
    API->>Meta: Exchange code for Short-Lived Token
    Meta-->>API: Short-Lived Access Token
    API->>Meta: Exchange for 60-Day Long-Lived Token
    Meta-->>API: Long-Lived Access Token + User Profile
    
    API->>DB: INSERT INTO channel_accounts (workspace_id, platform: 'instagram', encrypted_token, metadata)
    DB-->>API: Account Stored
    API-->>Web: 200 OK { accountId: "acc_ig_99", handle: "@summitgear" }
    Web->>Admin: Toast: "Instagram @summitgear connected successfully!"
    Web->>Web: Updates Connected Accounts grid with green "Active" badge
```

### 4.3 Error Handling & Edge Cases
- **OAuth Denial / Cancel:** User clicks "Cancel" on provider dialog $\rightarrow$ Provider redirects with `error=access_denied` $\rightarrow$ Web app displays friendly warning toast: *"Connection was cancelled. No account was connected."*
- **Missing Required Scope:** User unchecked a mandatory publishing scope $\rightarrow$ API detects missing scope $\rightarrow$ Displays modal: *"Rexora requires publishing permission to schedule posts. Please reconnect and grant all requested scopes."*

---

## 5. Journey D: Multi-Platform Content Creation

### 5.1 Intent & Context
A Content Editor creates a cross-platform campaign post in the Content Studio, selects Instagram and YouTube, uploads video media, customizes captions with platform-specific hashtags, and submits the post for approval.

### 5.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Editor as Content Editor
    participant Studio as Content Studio View
    participant Drop as Media Dropzone
    participant AI as AI Hook Copilot
    participant API as Rexora API Server
    participant DB as PostgreSQL Database

    Editor->>Studio: Opens /app/summit-agency/studio
    Editor->>Studio: Selects Target Channels: [Instagram @summitgear, YouTube @SummitHQ]
    
    Editor->>Drop: Drags & drops "launch-video-9x16.mp4" (42MB)
    Drop->>API: POST /api/v1/media/upload (multipart/form-data)
    API-->>Drop: Upload complete -> { mediaId: "med_441", cdnUrl: "https://..." }
    
    Editor->>Studio: Enters Master Caption: "The new alpine series drops tomorrow at dawn."
    Editor->>AI: Clicks "Generate Hook Variations"
    AI-->>Studio: Returns 3 viral hooks -> Editor selects Hook #2
    
    Editor->>Studio: Clicks "Customize for Instagram"
    Studio->>Studio: Adds 5 niche hashtags (#alpinelife #outdoorclimbing)
    
    Editor->>Studio: Clicks "Preview" -> Inspects 9:16 mobile mockup for IG Reels and YT Shorts
    Editor->>Studio: Clicks "Submit for Approval"
    Studio->>API: POST /api/v1/posts { status: 'pending_approval', mediaId, captions, channels }
    API->>DB: INSERT INTO posts & INSERT INTO post_approval_requests
    DB-->>API: Post Record Stored (UUID)
    API-->>Studio: 201 Created -> Post FSM State: PENDING_APPROVAL
    Studio->>Editor: Toast: "Post submitted for approval. Admins notified."
    Studio->>Studio: Redirects to /app/summit-agency/approvals
```

### 5.3 Validation & Constraint Checking
- **Aspect Ratio Validation:** If user attaches a 16:9 video to an Instagram Reel target, Studio displays a non-blocking warning: *"16:9 video will be letterboxed on Instagram Reels. Recommended ratio is 9:16."*
- **Character Count Checking:** YouTube Title capped at 100 chars, Instagram Caption capped at 2,200 chars. Real-time counter turns amber at 90% and red at 100%.

---

## 6. Journey E: Content Approval & Threaded Sign-Off

### 6.1 Intent & Context
An Administrator or Client Guest receives an approval request, opens the contextual drawer, reviews the media and platform copy, leaves an editorial comment, and signs off on publication.

### 6.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Reviewer as Client Guest / Admin
    participant Web as Rexora Web App
    participant Drawer as Contextual Slide-Over Drawer
    participant API as Rexora API Server
    participant DB as PostgreSQL Database
    actor Editor as Content Editor

    API-->>Reviewer: Realtime WebSocket / Email Alert: "New Post Pending Review"
    Reviewer->>Web: Navigates to /app/summit-agency/approvals
    Reviewer->>Web: Clicks Post #8821 in Pending Queue
    Web->>Drawer: Opens ?drawer=post-8821 (32% Slide-Over)
    
    Reviewer->>Drawer: Reviews video playback & platform copy
    Reviewer->>Drawer: Adds comment: "Caption looks great, let's fix the typo in line 2."
    Drawer->>API: POST /api/v1/posts/post-8821/comments { text: "..." }
    API->>DB: INSERT INTO post_comments
    API-->>Editor: Realtime badge on post: "1 New Comment"
    
    Editor->>Drawer: Edits caption to fix typo -> Updates draft
    Drawer->>API: PATCH /api/v1/posts/post-8821 { caption: "..." }
    
    Reviewer->>Drawer: Reviews updated caption -> Clicks "Approve Post"
    Drawer->>API: POST /api/v1/posts/post-8821/approve
    API->>DB: UPDATE posts SET status = 'scheduled' (or 'ready_to_schedule')
    API->>DB: INSERT INTO post_audit_log (action: 'approved', actor_id)
    API-->>Drawer: 200 OK -> FSM State: SCHEDULED
    Drawer-->>Web: Closes drawer, removes post from Pending Queue
    Web->>Reviewer: Toast: "Post approved and placed into publishing queue."
```

### 6.3 Rejection Path
- If Reviewer clicks **"Request Changes (Reject)"**:
  - Requires mandatory feedback reason text field.
  - Post FSM transitions: `PENDING_APPROVAL` $\rightarrow$ `DRAFT`.
  - Content Editor receives immediate high-priority notification with feedback text.

---

## 7. Journey F: Visual Content Scheduling

### 7.1 Intent & Context
A team member schedules approved content via the Visual Content Calendar, dragging a post to an optimal engagement time slot, validating timezone offsets, and confirming queue placement.

### 7.2 Step-by-Step Flow
1. **Calendar Navigation (`/app/:workspaceSlug/calendar`):**
   - User opens calendar view (default: Current Month Grid).
   - Sidebar displays unassigned/approved posts awaiting scheduling.
2. **Drag-and-Drop Action:**
   - User drags post pill onto `Friday, Nov 14 at 18:00`.
   - Calendar displays ghost drop target with teal highlight `#23C7AD`.
3. **Collision & Timezone Validation:**
   - System checks if another post is already scheduled within 15 minutes on the same channel.
   - If collision detected, calendar displays warning badge: *"Another post is scheduled at 18:10 on Instagram @summitgear"*. User adjusts time to 19:30.
4. **Schedule Confirmation:**
   - Post status updates to `SCHEDULED`.
   - Publishing engine registers job timestamp in UTC (`2026-11-15T01:30:00Z`).

---

## 8. Journey G: Automated Publishing Engine & Recovery

### 8.1 Intent & Context
The backend scheduler detects a due post, locks the record with an idempotent lock, dispatches API requests to social platforms, handles intermittent network failures with exponential backoff, and records external permalinks.

### 8.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Scheduler Daemon (BullMQ)
    participant Worker as Publishing Worker
    participant DB as PostgreSQL Database
    participant Meta as Instagram Graph API
    participant Slack as Alert Webhook

    Cron->>Worker: Trigger Due Post Job (post_id: "post_8821")
    Worker->>DB: UPDATE posts SET status = 'publishing', locked_at = NOW() WHERE status = 'scheduled'
    Note over DB: Idempotent row lock prevents duplicate execution
    
    Worker->>Meta: POST https://graph.facebook.com/v21.0/{ig_user_id}/media_publish
    
    alt Successful Publish
        Meta-->>Worker: 200 OK { id: "17942289102", permalink: "https://instagram.com/p/..." }
        Worker->>DB: UPDATE posts SET status = 'published', external_id = '17942289102', published_at = NOW()
        Worker->>DB: INSERT INTO activity_logs (event: 'post.published_success')
    else Transient API Failure (503 Service Unavailable / Rate Limit)
        Meta-->>Worker: 503 Server Error / Rate Limit Exceeded
        Worker->>DB: UPDATE posts SET retry_count = retry_count + 1, last_error = 'Meta 503'
        Worker->>Worker: Enqueue exponential retry (1min, 5min, 15min)
    else Permanent Failure (Invalid Media Format / Revoked Token)
        Worker->>DB: UPDATE posts SET status = 'failed', failure_reason = 'OAuth token revoked'
        Worker->>Slack: Send critical alert: "Publishing failed for @summitgear: Token revoked"
    end
```

---

## 9. Journey H: Analytics Exploration & Reporting

### 9.1 Intent & Context
A Social Media Analyst selects Instagram and YouTube accounts, sets a 30-day comparative date range, reviews Bento engagement metrics, identifies top-performing video reels, and exports a branded PDF report for client review.

### 9.2 Step-by-Step Flow
1. **Navigate to Analytics (`/app/:workspaceSlug/analytics`):**
   - User selects platform filter: `Instagram` + `YouTube`.
   - Date range selector: `Last 30 Days (Oct 10 - Nov 09)`.
2. **Inspect Bento Metric Cards:**
   - Total Impressions: `1.42M` (+18.4% vs previous period).
   - Net Follower Growth: `+12.8K` (sparkline trend).
   - Average Engagement Rate: `4.9%` (donut meter).
3. **Drill Down into Top Content:**
   - User clicks top post in Leaderboard table.
   - Contextual Drawer opens (`?drawer=post-8821`) displaying deep telemetry: Watch Time retention curve, share count, and comment sentiment distribution.
4. **Export Executive Report (`/app/:workspaceSlug/reports`):**
   - User clicks **"Export PDF Report"**.
   - System renders branded PDF with agency logo, client name, Recharts vector charts, and top post summaries.
   - Browser initiates instant file download: `SummitAgency_Nov2026_Report.pdf`.

---

## 10. Journey I: Real-Time Team Chat & Collaboration

### 10.1 Intent & Context
A team copywriter mentions an agency video editor in the `#campaign-winter` channel, attaches a storyboard graphic from the Media Library, and receives an instant reply via real-time WebSocket sync.

### 10.2 Step-by-Step Flow
1. **Open Team Chat (`/app/:workspaceSlug/chat`):**
   - User clicks `#campaign-winter` from channel list.
   - Chat stream loads recent message history with infinite scroll upward.
2. **Compose & Mention:**
   - User types: *"Hey @marcus, check out the updated hook thumbnail for Friday's reel."*
   - Mention autocomplete popover filters team members as user types `@`.
3. **Attach Media Asset:**
   - User clicks paperclip icon $\rightarrow$ selects **"Choose from Media Library"**.
   - Media picker drawer opens; user selects `thumbnail-winter-v2.png`.
4. **Real-Time Delivery:**
   - Message renders optimistically in chat.
   - Supabase Realtime publishes event to channel `workspace:summit-agency:chat`.
   - Marcus receives browser notification and desktop sound alert.

---

## 11. Journey J: Workspace Governance & Audit Inspection

### 11.1 Intent & Context
A Workspace Owner promotes an existing Content Editor to Administrator, revokes an inactive user's access, and reviews the immutable audit log to verify recent security events.

### 11.2 Step-by-Step Flow
1. **Team Directory (`/app/:workspaceSlug/team`):**
   - Owner finds member "Elena Rostova" in the directory.
   - Clicks Role dropdown $\rightarrow$ selects **"Administrator"**.
   - Confirmation dialog prompts: *"Elevate Elena to Administrator? They will have full operational access to channels and team settings."*
   - Owner confirms $\rightarrow$ Elena's permissions update instantly without requiring logout.
2. **Revoke Access:**
   - Owner clicks **"Remove Member"** on a departing contractor.
   - System deletes contractor's membership row and revokes active JWT sessions.
3. **Audit Log Review (`/app/:workspaceSlug/activity`):**
   - Owner filters activity log by event type: `team.*`.
   - Feed displays:
     - `2026-11-09 21:14:02` — *Sarah Jenkins elevated Elena Rostova from Editor to Administrator.*
     - `2026-11-09 21:15:30` — *Sarah Jenkins removed John Doe from Summit Agency.*
   - Clicking an event row opens the **Audit Diff Drawer** showing exact before/after JSON states and actor IP addresses.
