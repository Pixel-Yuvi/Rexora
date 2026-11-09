# REXORA — POST LIFECYCLE FINITE STATE MACHINE & USER JOURNEYS
## Deterministic Publishing State Transitions, Idempotency Contracts, and End-to-End Sequence Workflows

**Document Version:** 1.0.0  
**Status:** Approved Architectural Contract  
**Generated Date:** 2026-11-09  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Post Lifecycle Finite State Machine (FSM)

Every post entity in Rexora transitions through a strictly deterministic set of states governed by role permissions, validation guards, and background scheduler workers.

### 1.1 State Definitions

| State Name | Database Value | Mutability | Schedule Constraint | Worker Action | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **DRAFT** | `draft` | Full | Optional | Ignored | Post copy and media in progress; no publishing action taken. |
| **PENDING_APPROVAL** | `pending_approval` | Locked | Optional | Ignored | Creator submitted post; locked for edits until Admin approves or rejects. |
| **SCHEDULED** | `scheduled` | Admin/Editor | Required (`scheduled_at > NOW()`) | Monitored | Fully validated and queued; scheduled worker polls for execution window. |
| **PUBLISHING** | `publishing` | Immutable | Locked | Active | Worker acquired idempotent execution lock; dispatching to YouTube/Meta APIs. |
| **PUBLISHED** | `published` | Immutable | Immutable | Historical | Verified published on all target platforms; external IDs recorded. |
| **FAILED** | `failed` | Retry Only | Preserved | Error Logged | Dispatch failed after retries; RFC 7807 error details stored for triage. |
| **CANCELLED** | `cancelled` | Read-only | Cleared | Ignored | Withdrawn by user or admin; preserved for audit history. |

---

### 1.2 State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Create Post
    
    DRAFT --> PENDING_APPROVAL : Submit for Review
    DRAFT --> SCHEDULED : Schedule Directly (Admin)
    DRAFT --> PUBLISHING : Publish Immediately (Admin)
    DRAFT --> CANCELLED : Delete / Discard

    PENDING_APPROVAL --> SCHEDULED : Admin Approves
    PENDING_APPROVAL --> DRAFT : Admin Rejects (with Feedback)
    PENDING_APPROVAL --> CANCELLED : Withdraw

    SCHEDULED --> PUBLISHING : Scheduler Worker Trigger
    SCHEDULED --> DRAFT : Unschedule / Edit
    SCHEDULED --> CANCELLED : Cancel Post

    PUBLISHING --> PUBLISHED : All Social APIs Return 200 OK
    PUBLISHING --> FAILED : Terminal Error or Rate Limit Exceeded
    PUBLISHING --> SCHEDULED : Transient Error (Retry Backoff)

    FAILED --> SCHEDULED : Manual Retry by Admin
    FAILED --> DRAFT : Edit and Reschedule
    FAILED --> CANCELLED : Archive Failed Post

    PUBLISHED --> [*]
    CANCELLED --> [*]
```

---

### 1.3 State Transition Guard Matrix & Idempotency Rules

| From State | Event / Trigger | Target State | Required RBAC | Guard Conditions / Validation Checks |
| :--- | :--- | :--- | :--- | :--- |
| `DRAFT` | `SUBMIT_REVIEW` | `PENDING_APPROVAL` | `Editor` | Content length > 0, at least 1 channel selected. |
| `DRAFT` | `SCHEDULE` | `SCHEDULED` | `Admin`, `Owner` | Approval bypass enabled OR user is Admin; `scheduled_at > NOW() + 2min`. |
| `PENDING_APPROVAL` | `APPROVE` | `SCHEDULED` | `Admin`, `Owner` | Post must have a valid future `scheduled_at` timestamp. |
| `PENDING_APPROVAL` | `REJECT` | `DRAFT` | `Admin`, `Owner` | Rejection comment reason must be provided. |
| `SCHEDULED` | `DISPATCH_WORKER` | `PUBLISHING` | `System Worker` | Row level lock: `UPDATE posts SET status='publishing', locked_at=NOW() WHERE status='scheduled' AND scheduled_at <= NOW() AND locked_at IS NULL`. |
| `PUBLISHING` | `API_SUCCESS` | `PUBLISHED` | `System Worker` | External post ID and permalink returned from YouTube/Meta. |
| `PUBLISHING` | `API_TRANSIENT_ERROR`| `SCHEDULED` | `System Worker` | `retry_count < 3`. Increments `retry_count`, sets `scheduled_at = NOW() + backoff_delay`. |
| `PUBLISHING` | `API_TERMINAL_ERROR` | `FAILED` | `System Worker` | `retry_count >= 3` OR invalid OAuth credentials. Records RFC 7807 problem details. |
| `*` (Any active) | `CANCEL` | `CANCELLED` | `Admin`, `Owner` | Post cannot be in `PUBLISHING` state. |

---

## 2. End-to-End User Journey Sequence Workflows

### 2.1 Journey A: New User Onboarding & First Social Connection
```mermaid
sequenceDiagram
    autonumber
    actor User as Agency Director (Sarah)
    participant Web as Rexora Web App (React 19)
    participant API as Rexora API (Express)
    participant Auth as Supabase Auth
    participant DB as PostgreSQL (RLS)
    participant Meta as Meta Graph API (Instagram/FB)

    User->>Web: Visits /auth/register & submits email/password
    Web->>Auth: supabase.auth.signUp()
    Auth-->>Web: Session JWT + User UUID
    Web->>API: POST /api/v1/workspaces (Name: "Horizon Digital")
    API->>DB: INSERT INTO workspaces & workspace_members (role: 'owner')
    DB-->>API: Workspace Created (Slug: "horizon-digital")
    API-->>Web: 201 Created + Redirect to /app/horizon-digital/accounts
    
    User->>Web: Clicks "Connect Instagram Professional"
    Web->>API: GET /api/v1/auth/instagram/connect
    API-->>Web: Redirect URL with state nonce & client_id
    Web->>Meta: Opens OAuth Dialog
    User->>Meta: Grants scopes: instagram_content_publish, pages_read_engagement
    Meta-->>Web: Redirects to /auth/callback?code=AUTH_CODE&state=NONCE
    Web->>API: POST /api/v1/accounts/instagram/exchange { code }
    API->>Meta: Exchanges code for Long-Lived Token (60-day expiry)
    Meta-->>API: Access Token + Page ID + IG User ID
    API->>DB: INSERT INTO channel_accounts (encrypted_token, channel_type: 'instagram')
    DB-->>API: Account Bound to Workspace
    API-->>Web: 200 OK { connected: true, username: "@horizondigital" }
    Web-->>User: Green Active Status Pill + Follower Count Displayed
```

---

### 2.2 Journey B: Composing & Scheduling Cross-Platform Post
```mermaid
sequenceDiagram
    autonumber
    actor Creator as Content Creator (Marcus)
    participant Web as Rexora Web App
    participant Storage as Supabase Storage S3
    participant API as Rexora API
    participant DB as PostgreSQL
    participant Realtime as Supabase Realtime

    Creator->>Web: Navigates to /compose & selects YouTube + Instagram
    Creator->>Web: Drags video file (video.mp4, 120MB) into Dropzone
    Web->>Storage: Direct multipart upload to /media-vault bucket
    Storage-->>Web: 200 OK + Public signed asset URL
    Creator->>Web: Enters caption & triggers "AI Hook Assistant"
    Web->>API: POST /api/v1/ai/generate-hooks { topic, tone: "Authoritative" }
    API-->>Web: 3 Hook Variations
    Creator->>Web: Selects Variation 2; Live Simulator updates in real-time
    Creator->>Web: Chooses Schedule Date (Tomorrow, 18:30 GMT) & clicks "Schedule"
    Web->>API: POST /api/v1/posts { channels, content, media_urls, scheduled_at }
    API->>DB: INSERT INTO posts (status: 'scheduled', scheduled_at: '2026-11-10T18:30:00Z')
    DB-->>API: Post Record (ID: POST-98124)
    API->>Realtime: Broadcast 'POST_SCHEDULED' event on workspace channel
    Realtime-->>Web: Live event received
    Web-->>Creator: Toast confirmation + Calendar grid slot populated
```

---

### 2.3 Journey C: Team Review, Comments & Approval Flow
```mermaid
sequenceDiagram
    autonumber
    actor Junior as Junior Copywriter
    actor Lead as Brand Lead (Elena)
    participant Web as Rexora Web App
    participant API as Rexora API
    participant DB as PostgreSQL
    participant Realtime as Supabase Realtime

    Junior->>Web: Drafts post with claim & clicks "Submit for Review"
    Web->>API: PATCH /api/v1/posts/POST-4412/submit
    API->>DB: UPDATE posts SET status='pending_approval' WHERE id='POST-4412'
    DB-->>API: Status Updated
    API->>Realtime: Broadcast 'POST_PENDING_APPROVAL' event
    Realtime-->>Web: Elena's browser receives notification badge (Bell count: 1)
    
    Lead->>Web: Clicks notification, opening Contextual Inspection Drawer (Right 32%)
    Web->>API: GET /api/v1/posts/POST-4412/comments
    API-->>Web: Comment thread history
    Lead->>Web: Enters comment: "Please append standard compliance disclaimer #FinTechSafe"
    Web->>API: POST /api/v1/posts/POST-4412/comments { text, type: 'internal_note' }
    API->>DB: INSERT INTO post_comments
    API->>Realtime: Broadcast 'COMMENT_ADDED'
    Realtime-->>Junior: Real-time comment pill appears in drawer
    
    Junior->>Web: Edits caption to include disclaimer & updates draft
    Junior->>Web: Re-submits for review
    Lead->>Web: Reviews updated preview in simulator & clicks "Approve Post"
    Web->>API: PATCH /api/v1/posts/POST-4412/approve
    API->>DB: UPDATE posts SET status='scheduled', approved_by=Elena_ID, approved_at=NOW()
    DB-->>API: Post Scheduled
    API->>DB: INSERT INTO audit_logs (action: 'POST_APPROVED', actor: Elena_ID)
    API->>Realtime: Broadcast 'POST_APPROVED'
    Web-->>Lead: Status badge switches to green 'Scheduled'
```

---

### 2.4 Journey D: Deep-Dive Analytics & Executive Report Export
```mermaid
sequenceDiagram
    autonumber
    actor Director as Growth Director (Sarah)
    participant Web as Rexora Web App
    participant API as Rexora API
    participant DB as PostgreSQL
    participant Export as Report Generation Engine

    Director->>Web: Navigates to /analytics & selects "Last 30 Days"
    Web->>API: GET /api/v1/analytics/overview?range=30d
    API->>DB: Query aggregated metrics (impressions, clicks, follower deltas)
    DB-->>API: Metric dataset
    API-->>Web: 200 OK JSON
    Web-->>Director: Renders Bento KPI cards, Recharts Area Growth curve, Leaderboard
    
    Director->>Web: Clicks on "YouTube Shorts Retention" chart point
    Web-->>Director: Contextual Drawer opens displaying breakdown by video duration
    Director->>Web: Clicks "Export Executive PDF Report"
    Web->>API: POST /api/v1/analytics/reports/export { format: 'pdf', range: '30d' }
    API->>Export: Render styled vector PDF deck with company branding & KPIs
    Export-->>API: Binary PDF Stream
    API-->>Web: 200 OK (Content-Type: application/pdf, Content-Disposition: attachment)
    Web-->>Director: Browser downloads "Horizon-Digital-Executive-Report-Nov-2026.pdf"
```
