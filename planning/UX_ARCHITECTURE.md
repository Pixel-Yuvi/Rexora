# REXORA — UX ARCHITECTURE & PRODUCT EXPERIENCE SPECIFICATION
## Global Experience Architecture, Navigation Hierarchy, Spatial Contracts, and Frontend Engineering Handoff Blueprint

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  
**Design Authorities:**
- Reference A: `design/references/01-primary-dark-dashboard.png` (Deep dark teal luminescence, high-density cards, contextual drawer)
- Reference B: `design/references/02-aniq-dashboard-composite.png` (Modular 12-column Bento grid, dual-theme semantic clarity, sparkline KPIs)
- Brand Anchor: `assets/branding/rexora-logo-universal.png` (Universal Bull Logo & icon mark)

---

## 1. Executive Summary & UX Mission

Rexora is an enterprise-grade, high-velocity social media operations cockpit designed for marketing agencies, cross-platform creators, and multi-brand social teams. 

Unlike legacy platforms (Sprout Social, Hootsuite) that suffer from cluttered navigation, slow load times, and punitive per-seat pricing, Rexora provides:
1. **Frictionless Spatial Continuity:** All entity inspections (post details, approval threads, media assets, team profiles) occur within a persistent, non-blocking **32% Contextual Slide-Over Drawer**, eliminating disruptive full-page navigation.
2. **Deterministic Role-Based Visibility:** Every UI control, button, and navigation destination strictly reflects the user's role. Forbidden actions are never displayed as dead-ends or disabled mysteries.
3. **Multi-Tenant Isolation with Zero Friction:** Workspace switching occurs instantly via URL slug resolution (`/app/:workspaceSlug/*`) or keyboard command (`⌘W`), guaranteeing zero cross-client data leakage.
4. **Unified Multi-Network Operations:** Seamlessly bridges YouTube, Instagram, and Facebook in a single unified Content Studio with real-time platform simulators, character counters, and constraint validators.

---

## 2. Core User Experience Principles

| Principle | Architectural Rule | Practical User Experience Impact |
| :--- | :--- | :--- |
| **1. Spatial Continuity** | Deep inspection uses the 32% slide-over drawer synchronized to URL search params (`?drawer=item-id`). | Users never lose their place in a 100-row table or 30-day calendar when inspecting details. |
| **2. Zero Ghost Actions** | Controls and menus render only what the user has explicit RBAC permission to execute. | Viewers never see inactive "Delete Workspace" or disabled "Publish" buttons that clutter cognitive load. |
| **3. Instant Tactile Feedback** | All state-changing interactions complete optimistically with clear visual confirmation. | Liking, commenting, saving drafts, and moving calendar slots feel instantaneous. |
| **4. Predictive Information Density** | Dense tabular views on desktop paired with progressive disclosure. | Power users can review 25 posts at a glance; novice users can expand cards for rich previews. |
| **5. Multi-Tenant Spatial Isolation** | Active workspace context is permanently anchored in the top-left navigation and header. | Team members managing 20 client brands never accidentally post to the wrong account. |
| **6. Universal Keyboard Velocity** | Complete application navigable via global command palette (`⌘K`) and shortcuts. | Power users can schedule posts, switch workspaces, and filter analytics without touching the mouse. |

---

## 3. User Personas & Role-Based Access Control (RBAC) Matrix

Rexora defines 5 distinct user access tiers, each with tailored navigation, permissions, and dashboard visibility:

```mermaid
graph TD
  Owner["1. Workspace Owner (Full Tenant Sovereignty)"] --> Admin["2. Administrator (Operational Management)"]
  Admin --> Editor["3. Content Editor (Content Creation & Staging)"]
  Admin --> Analyst["4. Social Media Analyst (Telemetry & Reports)"]
  Admin --> Viewer["5. Viewer / Client Guest (Review & Approval Sign-Off)"]
```

### 3.1 Persona Profiles & Access Specifications

#### Persona 1: Workspace Owner
- **Primary Responsibilities:** Legal and financial governance, organization setup, client billing, channel OAuth authorization, workspace lifecycle management.
- **Common Tasks:** Connect social media accounts, manage subscription plans, invite administrators, transfer ownership, configure custom branding, review audit logs.
- **Navigation Scope:** Full access to all 30 application screens.
- **Permissions:** Unrestricted (`*.*`). Only role capable of deleting workspaces, transferring ownership, or accessing billing payment methods.
- **Dashboard Visibility:** Executive Bento overview with high-level MRR, total client accounts, team publishing velocity, and aggregate network reach.
- **Restricted Actions:** None within the owned workspace.
- **Notifications:** Critical billing alerts, security token expirations, team role elevation notices, workspace deletion requests.

#### Persona 2: Administrator
- **Primary Responsibilities:** Day-to-day team coordination, client onboarding, publishing schedule enforcement, approval gatekeeping, member role management.
- **Common Tasks:** Invite team members, assign channel permissions, review and override approval queues, configure workspace timezones, connect client social accounts.
- **Navigation Scope:** Access to 28 screens (excluding Workspace Billing & Ownership Transfer).
- **Permissions:** Full operational access (`posts.*`, `channels.*`, `team.*`, `media.*`, `analytics.*`, `settings.view`).
- **Dashboard Visibility:** Operational Bento dashboard emphasizing pending approvals, failed publish alerts, channel connection health, and weekly publishing cadence.
- **Restricted Actions:** Cannot delete workspace, cannot change Owner role, cannot alter credit card billing credentials.
- **Notifications:** New post submissions for approval, social account token expiration warnings (7-day notice), publishing failures, member join confirmations.

#### Persona 3: Content Editor (Copywriters, Video Editors, Designers)
- **Primary Responsibilities:** Content ideation, post drafting, media asset uploading, multi-platform copy customization, scheduling draft submissions.
- **Common Tasks:** Create posts in Content Studio, generate AI hooks, upload video/image assets to Media Library, format platform-specific captions, respond to social inbox comments.
- **Navigation Scope:** Focused on creation and collaboration: Content Studio, Calendar, Drafts, Media Library, Team Chat, Tasks, Notifications.
- **Permissions:** `posts.create`, `posts.edit_own`, `media.upload`, `media.view`, `chat.*`, `calendar.view`. If approval workflow is active, cannot directly publish (`posts.publish_direct` = false).
- **Dashboard Visibility:** Creator Bento dashboard highlighting assigned drafts, rejected posts requiring revisions, upcoming publishing calendar, and personal publishing stats.
- **Restricted Actions:** Cannot view workspace billing, cannot modify team roles, cannot connect or disconnect social accounts, cannot bypass approval gateways.
- **Notifications:** Content approved or rejected by client/admin, reviewer comments on drafted posts, assigned tasks, direct chat mentions (`@name`).

#### Persona 4: Social Media Analyst
- **Primary Responsibilities:** Telemetry analysis, post performance benchmarking, audience growth tracking, monthly reporting, campaign ROI presentation.
- **Common Tasks:** Filter analytics by platform, generate custom comparative date-range graphs, identify top-performing content, export branded PDF reports and CSV datasets.
- **Navigation Scope:** Telemetry-centric: Overview, Analytics, Reports, Connected Accounts (read-only), Published Posts (read-only), Activity Log.
- **Permissions:** `analytics.view`, `reports.create`, `reports.export`, `posts.view_published`, `accounts.view`.
- **Dashboard Visibility:** Deep analytical cockpit featuring follower growth delta, engagement rate benchmarks, viral reach multipliers, and platform conversion funnels.
- **Restricted Actions:** Cannot create or edit posts, cannot upload media, cannot modify workspace settings, cannot invite users.
- **Notifications:** Weekly performance digest, anomalous traffic spikes, custom threshold alerts (e.g. "Reel exceeded 100K views").

#### Persona 5: Viewer / Client Guest
- **Primary Responsibilities:** Stakeholder oversight, brand governance, one-click sign-off on scheduled content, compliance review.
- **Common Tasks:** Open visual calendar, inspect pending posts in contextual drawer, leave feedback notes on media or captions, click "Approve" or "Request Changes".
- **Navigation Scope:** Streamlined review portal: Visual Calendar, Approval Queue, Published Posts, Read-Only Reports.
- **Permissions:** `posts.view`, `posts.approve`, `posts.comment`, `reports.view`.
- **Dashboard Visibility:** High-level summary of upcoming scheduled content, review pending counter, and monthly published recap.
- **Restricted Actions:** Zero access to Content Studio, draft creation, media deletion, team management, chat channels, or settings.
- **Notifications:** Post ready for approval, scheduled post published confirmation, weekly calendar summary.

### 3.2 Granular RBAC Permission Matrix

| Module & Action | Owner | Administrator | Content Editor | Analyst | Viewer / Client |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Workspace Settings & Billing** | ✅ Full | ❌ View Only | ❌ Hidden | ❌ Hidden | ❌ Hidden |
| **Workspace Deletion & Transfer** | ✅ Full | ❌ Hidden | ❌ Hidden | ❌ Hidden | ❌ Hidden |
| **Team Invite & Role Management** | ✅ Full | ✅ Full | ❌ Hidden | ❌ Hidden | ❌ Hidden |
| **Connect / Disconnect Social Accounts**| ✅ Full | ✅ Full | ❌ Hidden | ❌ Hidden | ❌ Hidden |
| **View Channel Health & Tokens** | ✅ Full | ✅ Full | 👁️ View Only | 👁️ View Only | ❌ Hidden |
| **Create & Edit Post Drafts** | ✅ Full | ✅ Full | ✅ Full | ❌ Hidden | ❌ Hidden |
| **Bypass Approval (Direct Publish)** | ✅ Yes | ✅ Yes | ⚠️ Configurable | ❌ No | ❌ No |
| **Approve / Reject Post Submissions** | ✅ Full | ✅ Full | ❌ Hidden | ❌ Hidden | ✅ Full |
| **Upload / Delete Media Assets** | ✅ Full | ✅ Full | ✅ Upload / Own Delete | ❌ View Only | ❌ View Only |
| **Access Team Chat & Channels** | ✅ Full | ✅ Full | ✅ Full | 👁️ View Only | ❌ Hidden |
| **Create & Export Custom Reports** | ✅ Full | ✅ Full | ❌ Hidden | ✅ Full | 👁️ View Only |
| **Inspect System Audit Logs** | ✅ Full | ✅ Full | ❌ Hidden | ❌ Hidden | ❌ Hidden |

---

## 4. Shell Architecture & Spatial Layout Contracts

Rexora employs a persistent 3-tier layout model engineered for ultra-responsive density and continuous spatial orientation:

```
+---------------------------------------------------------------------------------------------------------------+
| TOPBAR HEADER (Height: 64px, Sticky, Backdrop Blur)                                                          |
| [Logo Mark] [Workspace Switcher ⌘W] > [Breadcrumbs]          [Search ⌘K]   [Theme] [Notifications] [Avatar]   |
+---------------------------------------------------------------------------------------------------------------+
| SIDEBAR NAVIGATION | PRIMARY VIEWPORT (12-Column Responsive Bento Grid)               | CONTEXTUAL DRAWER     |
| (Width: 240px /    |                                                                  | (Width: 32% Desktop,  |
| Collapsible 68px)  |  +--------------------+ +--------------------+ +---------------+  |  Slide-over on URL    |
|                    |  | Bento Metric Card  | | Bento Metric Card  | | Donut Chart   |  |  parameter change:   |
| ▣ Overview         |  +--------------------+ +--------------------+ +---------------+  |  ?drawer=item-id     |
| ▤ Analytics        |                                                                  |                      |
|                    |  +-------------------------------------------------------------+  |  - Full Post Preview |
| ✎ Content Studio   |  | Primary Interactive Data Table / Visual Calendar Grid       |  |  - Approval History  |
| ▦ Calendar         |  |                                                             |  |  - Comment Threads  |
| ▨ Publishing Queue |  |                                                             |  |  - Media Metadata   |
|                    |  |                                                             |  |  - Audit Timeline   |
| ◫ Media Vault      |  |                                                             |  |                      |
| 💬 Team Chat       |  +-------------------------------------------------------------+  |                      |
| ⚙ Settings         |                                                                  |                      |
+--------------------+------------------------------------------------------------------+----------------------+
```

### 4.1 Layout Component Specifications
1. **Collapsible Navigation Rail (`Sidebar`):**
   - **Expanded State:** 240px width. Features full section labels, badge counters (e.g. `16` unread approvals), and active indicator pill in emerald `#14B88A`.
   - **Collapsed State:** 68px width. Icons only with accessible floating hover tooltips. Keyboard shortcut `⌘B` toggles state.
   - **Mobile State:** Hidden completely off-screen; slides in via gesture or top-left hamburger button as a modal overlay with backdrop `#05090B/80`.
2. **Sticky Header Bar (`TopHeader`):**
   - **Dimensions:** Height 64px, sticky `top: 0`, `z-index: 40`, background `#05090B/90` with backdrop-blur 12px and 1px border-b `rgba(255,255,255,0.06)`.
   - **Left Zone:** Universal Bull Logo mark, Workspace Switcher Dropdown (`⌘W`), dynamic breadcrumb trail.
   - **Center Zone:** Global Command Palette trigger button (`Search... ⌘K`).
   - **Right Zone:** Theme toggle (Dark/Light), Connection status badge, Notification center bell with unread indicator, and User profile avatar with dropdown.
3. **Primary Viewport Canvas:**
   - Background `#05090B` (Dark) / `#F4F8F7` (Light).
   - Max-width: 1600px centered with 24px responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
   - Standard 12-column Bento CSS grid with 16px/24px gap tokens.
4. **Contextual Slide-Over Drawer (`InspectionDrawer`):**
   - **Dimensions:** Width 32% on desktop (`min-width: 440px`, `max-width: 580px`), width 50% on tablet, and bottom-sheet (`90vh`) on mobile.
   - **Synchronization:** Bound to URL search parameter `?drawer=post-123` or `?drawer=media-456`. Closing the drawer removes the parameter without triggering a page reload.
   - **Non-Blocking Interaction:** Users can continue scrolling the underlying table or calendar while the drawer remains open.

---

## 5. Information Architecture & Navigation Schema

The application is structured into 6 primary functional domains:

```mermaid
graph LR
  subgraph WORKSPACE
    W1[Overview Dashboard]
    W2[Analytics Telemetry]
  end

  subgraph PUBLISHING
    P1[Content Studio]
    P2[Content Calendar]
    P3[Drafts & Queues]
    P4[Approval Gateway]
  end

  subgraph SOCIAL
    S1[Connected Accounts]
    S2[Account Health]
  end

  subgraph ASSETS
    A1[Media Library]
    A2[Folder Organization]
  end

  subgraph COLLABORATION
    C1[Team & Roles]
    C2[Team Chat]
    C3[Activity Audit]
  end

  subgraph MANAGEMENT
    M1[Workspace Settings]
    M2[Profile & Security]
    M3[Integrations]
  end
```

---

## 6. Frontend Engineering Handoff Blueprint

This blueprint establishes the architectural contract for Ground State Prompt 05 (Frontend Scaffolding):

### 6.1 State Boundaries & Data Fetching
- **Client Routing:** React Router v7 / TanStack Router with type-safe route definitions.
- **Server State & Cache:** TanStack Query (React Query) v5 with 5-minute stale times on analytics and 30-second stale times on post queues.
- **Global UI State:** Lightweight Zustand store managing sidebar collapse state, active drawer parameters, command palette open state, and toast queues.
- **Realtime Sync:** Supabase Realtime WebSocket subscriptions scoped per workspace channel (`workspace:${workspaceId}:posts`, `workspace:${workspaceId}:chat`).

### 6.2 Component Hierarchy & Shared Atoms
- **Atoms:** `Button`, `Input`, `Badge`, `Avatar`, `Checkbox`, `Switch`, `Tooltip`, `DropdownMenu`, `Modal`, `Drawer`.
- **Molecules:** `BentoCard`, `MetricSparkline`, `AccountPill`, `PlatformSelector`, `CharacterCounter`, `MediaUploaderDropzone`, `CommentItem`.
- **Organisms:** `AppShell`, `TopHeader`, `SidebarNav`, `InspectionDrawer`, `CommandPalette`, `VisualCalendar`, `PostTable`, `ContentStudioComposer`.
- **Views:** 30 Screen components mapped to discrete client routes.
