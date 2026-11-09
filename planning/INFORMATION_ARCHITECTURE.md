# REXORA — INFORMATION ARCHITECTURE & SITEMAP CONTRACT
## Global Information Hierarchy, Module Taxonomies, URL Conventions, and Overlay Behaviors

**Document Version:** 2.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Information Hierarchy & Structural Overview

Rexora structures all platform intelligence and operational workflows into a unified, predictable 3-tier hierarchy:
1. **Public & Session Root:** Authentication, onboarding wizard, invitation acceptance, and third-party OAuth callbacks.
2. **Workspace Tenant Root (`/app/:workspaceSlug/*`):** Tenant routing enforcing multi-tenant isolation, data scoping, and role verification.
3. **Six Operational Clusters:** High-velocity functional modules mapped directly to agency and social team workflows:
   - **WORKSPACE:** High-level executive telemetry, cross-channel performance overview, and KPI tracking.
   - **PUBLISHING:** Content Studio, multi-network calendar, approval queues, drafts, scheduled queues, and publishing error handling.
   - **SOCIAL:** Social network account management, OAuth health monitoring, token freshness tracking, and platform audience metrics.
   - **ASSETS:** Centralized digital asset vault (Media Library), cloud storage buckets, folders, metadata tagging, and media inspector.
   - **COLLABORATION:** Real-time team communication, private/public channels, tasks, assignments, and audit trails.
   - **MANAGEMENT:** Notification center, scheduled PDF/CSV reports, workspace settings, team RBAC, and third-party integrations.

```mermaid
graph TD
  Root["/ (Root Domain)"] --> Public["Public & Session"]
  Root --> AppRoot["/app (Tenant Gateway)"]

  subgraph Public
    P_Login["/auth/login"]
    P_Register["/auth/register"]
    P_Forgot["/auth/forgot-password"]
    P_Verify["/auth/verify"]
    P_Callback["/auth/callback"]
    P_Onboard["/app/onboarding"]
    P_Invite["/invite/:token"]
  end

  AppRoot --> Tenant["/app/:workspaceSlug/*"]

  subgraph Tenant_Modules ["Operational Clusters"]
    direction TB
    M_Workspace["WORKSPACE<br/>• Overview (/overview)<br/>• Analytics (/analytics)"]
    M_Publishing["PUBLISHING<br/>• Content Studio (/studio)<br/>• Post Editor (/studio/editor/:id)<br/>• Calendar (/calendar)<br/>• Drafts (/drafts)<br/>• Approvals (/approvals)<br/>• Scheduled (/scheduled)<br/>• Published (/published)<br/>• Failed (/failed)"]
    M_Social["SOCIAL<br/>• Accounts (/accounts)<br/>• Account Detail (/accounts/:id)<br/>• Health & Tokens (/accounts/health)"]
    M_Assets["ASSETS<br/>• Media Vault (/media)<br/>• Uploads (/media/upload)"]
    M_Collab["COLLABORATION<br/>• Team & Roles (/team)<br/>• Invites (/team/invites)<br/>• Team Chat (/chat)<br/>• Channels (/chat/:id)<br/>• Tasks (/tasks)<br/>• Activity Log (/activity)"]
    M_Mgmt["MANAGEMENT<br/>• Notifications (/notifications)<br/>• Reports (/reports)<br/>• Workspace Settings (/settings)<br/>• Profile (/settings/profile)<br/>• Security (/settings/security)<br/>• Integrations (/settings/integrations)"]
  end

  Tenant --> M_Workspace
  Tenant --> M_Publishing
  Tenant --> M_Social
  Tenant --> M_Assets
  Tenant --> M_Collab
  Tenant --> M_Mgmt
```

---

## 2. Six Operational Clusters: Detailed Taxonomies

### 2.1 Cluster 1: WORKSPACE
The operational command cockpit providing top-level visibility across all connected client accounts.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Overview** | `/app/:workspaceSlug/overview` | Primary Dashboard | 4 Bento KPI Cards, Quick Action Pills, Mini-Calendar, 5 Recent Activity Events | Instant visual pulse of publishing velocity, queue status, and connected network reach. |
| **Analytics** | `/app/:workspaceSlug/analytics` | Telemetry Dashboard | Follower Growth Chart, Engagement Sparklines, Platform Distribution Donut, Top Posts Leaderboard | Deep cross-platform intelligence with interactive date range filtering (7d, 30d, 90d, custom). |

### 2.2 Cluster 2: PUBLISHING
The core operational engine of Rexora. Handles end-to-end post lifecycles from ideation to delivery.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Content Studio** | `/app/:workspaceSlug/studio` | Creation Engine | Platform Selector, Caption Editor, AI Hook Generator, Media Dropzone, Live Device Previews | Frictionless authoring across YouTube, Instagram, and Facebook with real-time constraint validation. |
| **Post Editor** | `/app/:workspaceSlug/studio/editor/:postId` | Deep Composer | Multi-platform customizer, image crop tool, thumbnail selector, schedule slot picker | Fine-tune channel-specific copy and media without duplicating master drafts. |
| **Content Preview** | `/app/:workspaceSlug/studio/preview/:postId` | High-Fidelity Simulator | Mobile device frame simulator for YouTube Shorts, IG Reels, FB Feed | 100% pixel-accurate simulation before publishing to prevent cropping or truncation errors. |
| **Content Calendar** | `/app/:workspaceSlug/calendar` | Visual Publishing Grid | Interactive Month/Week/Day Grid, Draggable Post Pills, Optimal Time Indicators | Drag-and-drop scheduling with collision detection and timezone alignment. |
| **Scheduled Posts** | `/app/:workspaceSlug/scheduled` | Tabular Queue | Dense data table with post snippet, target channels, schedule timestamp, countdown badge | Comprehensive oversight of all upcoming automated dispatches. |
| **Draft Management** | `/app/:workspaceSlug/drafts` | Draft Vault | Filterable grid of in-progress drafts, author tags, last modified stamps, completion scores | Staging environment for team copywriters and content ideators. |
| **Approval Queue** | `/app/:workspaceSlug/approvals` | Governance Gateway | Pending approval cards, reviewer assignments, threaded change requests, 1-click sign-off | Prevents unvetted content from reaching public client feeds. |
| **Published Posts** | `/app/:workspaceSlug/published` | Archive & Metrics | Live post list, external permalinks, views, likes, comments, retweets/shares | Historical archive with immediate post-level analytics drill-down. |
| **Failed Posts** | `/app/:workspaceSlug/failed` | Error Recovery Center | Failed dispatches, platform API error codes, retry counters, 1-click retry button | Rapid incident remediation with actionable error diagnostics. |

### 2.3 Cluster 3: SOCIAL
Centralized configuration, security, and telemetry for third-party social network connections.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Connected Accounts** | `/app/:workspaceSlug/accounts` | Channel Hub | Grid of platform cards (YouTube, Instagram, Facebook), connection status, follower counts | Centralized overview of active OAuth connections and channel profiles. |
| **Account Details** | `/app/:workspaceSlug/accounts/:accountId` | Channel Detail | Channel avatar, bio, granted permissions list, token expiration date, recent sync timestamps | Deep visibility into specific platform capabilities and token status. |
| **Platform Analytics** | `/app/:workspaceSlug/accounts/:accountId/analytics` | Channel Telemetry | Platform-specific metrics (e.g. YouTube Watch Time, Instagram Impressions, Facebook Reach) | Isolated performance analysis tailored to platform-specific data models. |
| **Connection Health** | `/app/:workspaceSlug/accounts/health` | Security Audit | Token freshness meters, scope verification checklist, reconnect action links | Proactive warning system preventing publishing disruptions due to expired tokens. |

### 2.4 Cluster 4: ASSETS
Enterprise digital asset management (DAM) built specifically for high-volume social media workflows.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Media Library** | `/app/:workspaceSlug/media` | Asset Vault | Filterable grid/list of media assets, folder hierarchy, search bar, bulk actions | High-speed asset organization with thumbnail previews and storage meter. |
| **Folders** | `/app/:workspaceSlug/media?folder=:folderId` | Tagged Taxonomy | Nested folder structure (e.g. "Brand Kits", "Client Campaigns", "Raw B-Roll") | Logical grouping of creative assets across multi-brand campaigns. |
| **Media Details** | `/app/:workspaceSlug/media/:mediaId` (or drawer) | Inspector | High-resolution viewer, dimensions, file size, MIME type, associated posts, download | Instant verification of media specs and usage history across campaigns. |

### 2.5 Cluster 5: COLLABORATION
Real-time workspace collaboration tools keeping agency teams and client stakeholders aligned.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Team Management** | `/app/:workspaceSlug/team` | Team Directory | Member table, avatar, email, assigned role, 2FA status, last active stamp | Role-based administration and channel access assignment. |
| **Invitation Management** | `/app/:workspaceSlug/team/invites` | Pending Invites | Active invitation tokens, recipient emails, invited roles, expiration countdowns, revoke action | Full control over pending workspace onboarding requests. |
| **Team Chat** | `/app/:workspaceSlug/chat` | Messaging Hub | Channel sidebar, message stream, message composer, rich media attachments, mentions | Eliminates external chat fragmentation by embedding discussion beside content. |
| **Channel Details** | `/app/:workspaceSlug/chat/:channelId` | Channel Thread | Channel topic, pinned messages, member list, shared media assets | Scoped conversations for specific client campaigns or operational topics. |
| **Tasks** | `/app/:workspaceSlug/tasks` | Action Items | Kanban / List of tasks, assigned editor, due date, linked post draft, completion checkbox | Structured editorial assignments directly tied to content production. |
| **Activity Log** | `/app/:workspaceSlug/activity` | Immutable Audit Trail | Chronological audit feed, actor avatar, action timestamp, IP address, changed entity diff | Complete compliance and accountability across all workspace operations. |

### 2.6 Cluster 6: MANAGEMENT
Administrative, personal, and platform integration configuration.

| Destination | Route Path | Navigation Context | Primary Objects Displayed | Key User Value |
| :--- | :--- | :--- | :--- | :--- |
| **Notifications** | `/app/:workspaceSlug/notifications` | Alert Center | Filterable list of alerts (Approvals, Mentions, Failures, System), read/unread toggles | Centralized inbox ensuring team members never miss critical events. |
| **Reports** | `/app/:workspaceSlug/reports` | Export Center | Saved report templates, automated schedule triggers, one-click PDF & CSV download links | Professional client-ready deliverables generated in seconds. |
| **Workspace Settings** | `/app/:workspaceSlug/settings` | Tenant Configuration | Workspace name, slug, custom logo upload, default timezone, approval workflow toggles | Customization of operational rules and branding per workspace. |
| **User Profile** | `/settings/profile` | Personal Profile | Full name, avatar upload, email address, time format preferences, interface theme | Personalized user preferences applicable across all workspaces. |
| **Security Settings** | `/settings/security` | Account Security | Password change form, Two-Factor Authentication (2FA) TOTP setup, active login sessions | Enterprise-grade protection of team member credentials. |
| **Integration Settings** | `/app/:workspaceSlug/settings/integrations` | External Webhooks | Slack notification webhook, Zapier connections, custom API keys | Seamless integration into existing agency automation stacks. |

---

## 3. URL Taxonomy & Routing Conventions

Rexora enforces clean, predictable, REST-compliant URL patterns:

```
https://app.rexora.com/app/:workspaceSlug/:module[/:entityId][?queryParameters]
```

### 3.1 Taxonomy Rules
1. **Lowercase Only:** All URL paths and parameters are strictly lowercase with kebab-case hyphenation (`/connected-accounts`, `/content-studio`).
2. **Deterministic Workspace Scoping:** Every authenticated operational view begins with `/app/:workspaceSlug/`, ensuring absolute tenant boundary awareness.
3. **Deep State via Query Parameters:** Ephemeral view states (active drawers, pagination, filters, active tabs) are preserved in the URL query string:
   - Drawer inspection: `?drawer=post-9821`
   - Filter by channel: `?platform=instagram&status=scheduled`
   - Date range: `?range=30d` or `?start=2026-11-01&end=2026-11-30`
   - Tab selection: `?tab=failed`
   - Pagination: `?page=2&limit=25`
4. **Shareable & Bookmarkable:** Any team member can copy a URL containing `?drawer=post-123` and send it via Slack; the recipient will open the exact screen with the inspector drawer pre-opened.

---

## 4. Overlay & Presentation Rules

To maintain high spatial continuity, Rexora uses a strict hierarchy for presentation mechanisms:

| Presentation Mechanism | Trigger Condition | UX Behavior | Dismissal Behavior |
| :--- | :--- | :--- | :--- |
| **Inline Viewport** | Primary navigation selection (Sidebar, Tabs). | Instant client-side page transition, breadcrumbs update. | Back button, breadcrumb click. |
| **Contextual Slide-Over Drawer** | Item click in table, calendar pill click, member click. | 32% slide-over from right edge; non-blocking underlying content; updates `?drawer=id`. | Escape key, click backdrop, click close button (`✕`). |
| **Centered Modal Dialog** | Disruptive, irreversible, or high-focus actions (Delete workspace, Disconnect account, Invite member). | Centered overlay dialog (520px width), background darkened `#05090B/80` with backdrop-blur, focus strictly trapped. | Cancel button, Escape key (with dirty form check). |
| **Floating Command Palette** | `⌘K` or `Ctrl+K` keypress, search bar click. | Centered elevated modal (640px width), instant keyboard filtering across all workspaces and entities. | Escape key, item selection. |
| **Toast Notification** | Async action resolution (Draft saved, Post scheduled, Token refreshed). | Stacked in top-right corner; 4000ms auto-dismiss; accessible `aria-live="polite"`. | Click dismiss button (`✕`), pause on hover. |

---

## 5. Breadcrumb & Navigation History Model

Every view within the workspace shell renders an explicit breadcrumb trail in the top header:

```
[Workspace Name] > [Cluster / Module Name] > [Sub-View or Entity Title]
```

**Examples:**
- `Nomad Gear > Publishing > Content Studio`
- `Nomad Gear > Publishing > Calendar > Post #8291`
- `Nomad Gear > Social > Connected Accounts > @nomadgear (Instagram)`
- `Nomad Gear > Management > Workspace Settings > Integrations`

Breadcrumb segments are fully clickable links, allowing instant jump-back to parent containers without relying on the browser's back button.
