# REXORA — COMPLETE FRONTEND IMPLEMENTATION SPECIFICATION
## Ground State Prompt 06 Deliverable | React 19 + TypeScript + Tailwind CSS

---

### 1. Executive Summary

Ground State Prompt 06 transforms the verified React 19 application foundation from Prompt 05 into a comprehensive, 100% interactive social media management SaaS interface. In accordance with GSD Core standards, every page contains operational user workflows, responsive behaviors, state persistence, and dynamic simulation layers without static wireframes or non-functional buttons.

---

### 2. Architecture & Directory Topography

The frontend follows a modular, feature-based architecture that cleanly isolates domain logic, reactive store state, and UI primitives:

```
C:\Users\<user>\Desktop\Rexora-GroundUp\
├── src\
│   ├── app\
│   │   ├── layouts\
│   │   │   └── AppShellLayout.tsx          # 3-tier persistent shell layout
│   │   ├── providers\
│   │   │   ├── ThemeProvider.tsx          # Dark / Light theme engine
│   │   │   ├── WorkspaceProvider.tsx      # Multi-tenant workspace switcher context
│   │   │   └── index.tsx                  # Root DemoStoreProvider wrapper
│   │   └── routes\
│   │       ├── index.tsx                  # React Router v7 route definitions
│   │       └── ErrorBoundary.tsx          # Application error boundary
│   ├── store\
│   │   └── demo-store.tsx                 # Reactive demo store with LocalStorage hydration
│   ├── mocks\
│   │   ├── workspaces.ts                  # 4 enterprise workspaces
│   │   ├── channels.ts                    # YouTube, Instagram, Facebook account fixtures
│   │   ├── posts.ts                       # 20+ realistic social publications across all statuses
│   │   ├── media.ts                       # 8+ photography & video reel vault assets
│   │   ├── team.ts                        # 6 team members across 5 RBAC tiers
│   │   ├── chat.ts                        # 3 channels + direct messages with auto-reply
│   │   ├── notifications.ts               # Categorized alert center fixtures
│   │   ├── activity.ts                    # Chronological security & audit entries
│   │   └── analytics.ts                   # 90-day time-series and demographic datasets
│   ├── components\
│   │   ├── composer\
│   │   │   └── DevicePreviewSimulator.tsx # Real-time IG, YT, FB phone preview chassis
│   │   ├── media\
│   │   │   └── MediaPickerModal.tsx       # Vault asset picker modal
│   │   ├── layout\
│   │   │   ├── Sidebar.tsx                # Collapsible navigation with dynamic unread badges
│   │   │   ├── TopHeader.tsx              # Quick create, search, theme, notifications, avatar
│   │   │   ├── ContextualDrawer.tsx       # Deep entity inspector (posts, media, channels, users)
│   │   │   └── CommandPalette.tsx         # ⌘K global quick-jump dialog
│   │   └── ui\                            # 15 accessible design system atoms
│   ├── features\                          # Domain feature pages
│   │   ├── overview\OverviewPage.tsx      # Bento cockpit with 6 KPIs and Recharts spline
│   │   ├── analytics\AnalyticsPage.tsx    # 4 tabs, audience growth, demographic breakdowns
│   │   ├── content\
│   │   │   ├── ContentStudioPage.tsx      # Multi-network composer with live mobile simulator
│   │   │   └── PostsPage.tsx              # High-density repository table with bulk actions
│   │   ├── calendar\CalendarPage.tsx      # Month, Week, Day views with quick-create modal
│   │   ├── media\MediaLibraryPage.tsx     # Grid/List asset vault with upload simulator
│   │   ├── approvals\ApprovalsPage.tsx    # 3-tier review gateway with 1-click approvals
│   │   ├── accounts\AccountsPage.tsx      # Connected channels with OAuth simulation
│   │   ├── team\TeamPage.tsx              # RBAC directory, role editor, invite link generator
│   │   ├── chat\ChatPage.tsx              # Collaboration streams with teammate auto-reply
│   │   ├── notifications\NotificationsPage.tsx # Alert center with mark-all-read
│   │   ├── reports\ReportsPage.tsx        # Executive PDF layout and instant CSV download
│   │   ├── activity\ActivityLogPage.tsx   # Audit trail with CSV export
│   │   └── settings\SettingsPage.tsx      # Governance, timezone Asia/Kolkata, demo reset
│   └── pages\                             # Compatibility re-exports for Prompt 06 criteria
```

---

### 3. Screen-by-Screen Implementation Specifications

#### 3.1 Overview Cockpit (`/overview`)
- **6 KPI Metric Cards**: Net Reach (`1.42M`), Total Audience (`266.6K`), Engagements (`84.3K`), Scheduled Queue (`4 Posts`), Avg Engagement Rate (`4.92%`), and Active Channels (`3/3`).
- **Performance Curve (Recharts)**: Smooth monotone spline with dark obsidian gradient (`#23C7AD` & `#14B88A`), custom dark tooltip, and 7D / 30D / 90D range toggle.
- **Audience Donut Chart**: Proportional distribution across YouTube (52%), Instagram (32%), and Facebook (16%) with centered total.
- **Upcoming Dispatches**: Clickable post summary cards triggering the Contextual Drawer.
- **Channel Telemetry**: Live status cards with simulated refresh sync triggers.
- **Audit Stream**: Real-time recent actions with user avatars.

#### 3.2 Multi-Network Content Studio & Composer (`/studio`)
- **Channel Selector Chips**: Multi-select toggle for YouTube, Instagram, and Facebook simultaneously.
- **Dynamic Character Limiter**: Live counter against channel limits (Instagram: 2,200, YouTube: 5,000, Facebook: 63,206).
- **Hashtag Palette & AI Hook**: 5 quick hashtag chips and an AI prompt button appending high-converting hooks.
- **Media Vault Picker**: Modal integration allowing single-click asset selection or dropzone upload.
- **Live Device Simulator (`DevicePreviewSimulator.tsx`)**:
  - Accurate mobile chassis with dynamic island, 5G status bar, and home indicator.
  - Instagram 9:16 vertical full-bleed Reel vs 1:1 Feed post toggle.
  - YouTube Shorts vertical player with action rail vs 16:9 standard video player.
  - Facebook Feed card with verified badges, public globe, and reaction bar.
- **Publishing Controls**: Date picker, time selector in workspace timezone (`Asia/Kolkata`), Save Draft, Submit for Review, and Schedule buttons.

#### 3.3 Visual Publishing Calendar (`/calendar`)
- **Month / Week / Day Toggles**: Dynamic view switching.
- **Month Matrix**: 35-day grid displaying post pills with network indicator icons (`🔴 YT`, `🟣 IG`, `🔵 FB`), scheduled times, and captions.
- **Quick Create Modal**: Clicking any empty calendar day opens a pre-populated date composer.
- **Contextual Drawer Integration**: Clicking any scheduled post pill opens the drawer for instant approval or rescheduling.

#### 3.4 Posts Repository Table (`/posts`)
- **Status Tabs**: All, Scheduled, Pending Review, Published, Drafts, Failed.
- **Debounced Text Search**: Instant client-side search across caption, author, and ID.
- **Bulk Selection**: Header checkbox toggling multi-row selection with "Batch Approve" and "Batch Delete" controls.
- **Row Actions**: Inspect, Approve, Duplicate, and Delete options.

#### 3.5 Media Vault (`/media`)
- **Grid and List Views**: Instant layout toggle.
- **Asset Metadata**: Displays aspect ratio badges (`16:9`, `9:16`, `1:1`), file size in MB, dimensions, and post usage count.
- **Simulated Uploader**: Progress bar with simulated upload adding assets directly into the global store.
- **Inspector Modal**: Full-resolution asset view with download and tag details.

#### 3.6 Approvals Gateway (`/approvals`)
- **Role-Gated Queue**: Tabs for Pending Review (with dynamic badge count), Approved Queue, and Needs Revision.
- **Review Cards**: Detailed post breakdowns, media previews, and reviewer feedback inputs.
- **1-Click Approvals**: Updates post state to `scheduled`, decrements pending badge across the app, and logs the audit event.
- **Return to Author**: Modal capturing revision reasons and returning post to `draft` state.

#### 3.7 Connected Accounts & OAuth Simulator (`/accounts`)
- **Platform Cards**: Branded styling for YouTube, Instagram, and Facebook.
- **Clear Demo Disclaimers**: Explicitly labeled `SIMULATION / DEMO` to ensure no confusion with production API tokens.
- **Simulated OAuth Consent Flow**: Step-by-step modal displaying permission scopes and granting simulated consent.
- **Token Health**: Expiration countdowns and refresh sync triggers.

#### 3.8 Team Management & RBAC (`/team`)
- **Member Directory**: Directory table covering 6 members across 5 roles (`Owner`, `Admin`, `Editor`, `Analyst`, `Viewer`).
- **2FA Status Indicators**: Visual security badges for each user.
- **Invite Modal**: Email, name, and role selector with unique simulated onboarding URL generation and 1-click clipboard copy.

#### 3.9 Team Collaboration Chat (`/chat`)
- **Sidebar Channels**: `#general`, `#campaign-winter-26`, `#client-approvals`, plus direct messages.
- **Message Threads**: User avatars, formatted timestamps, and emoji reaction counts.
- **Simulated Auto-Reply**: Sending a message triggers an automated teammate response after 1.4 seconds.

#### 3.10 Alert & Notification Center (`/notifications`)
- **Categorized Feeds**: All, Unread, Approvals, Publishing, Accounts, System.
- **Clear All**: Single-click "Mark All as Read" resetting notification badges across the UI.
- **Direct Actions**: Contextual buttons routing straight to the relevant feature view.

#### 3.11 Executive Reports (`/reports`)
- **Templates**: Executive Performance Brief, Campaign Engagement Audit, Demographics.
- **Branded Document Layout**: Official Rexora watermark, workspace headers, and KPI tables.
- **Client-Side CSV Download**: Real `rexora-report.csv` generation triggering native browser download.
- **Print / PDF Export**: Functional `window.print()` integration.

#### 3.12 Workspace Settings & Danger Zone (`/settings`)
- **General Configuration**: Workspace name, URL slug, and timezone selector defaulted to `Asia/Kolkata (IST +05:30)`.
- **Publishing Safeguards**: Multi-person approval toggle for accounts over 50k followers.
- **Danger Zone**: "Reset Demo Data" modal clearing localStorage and restoring fresh fixtures.

---

### 4. Verification & Health Summary

| Verification Step | Command | Status | Result |
| :--- | :--- | :--- | :--- |
| **TypeScript Compilation** | `npm run typecheck` | PASS | Exit code 0, zero errors |
| **ESLint Quality Gate** | `npm run lint` | PASS | Exit code 0, zero warnings |
| **Production Build** | `npm run build` | PASS | Exit code 0, 9.19s build time |
| **Page Path Criteria** | `Test-Path src\pages\*.tsx` | PASS | All 8 required paths return True |
| **Client Proxy Criteria** | `cd client; npm run build` | PASS | Exit code 0, delegates cleanly |
| **Visual QA Capture** | `node scripts/capture-visual-qa.cjs` | PASS | 14 headless screenshots captured |
