# REXORA — COMPLETE APPLICATION ROUTE MAP (30 SCREENS)
## Master Routing Table, Access Controls, URL Parameters, View Shells, and Contextual Overlays

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Global Route Architecture & Routing Strategy

Rexora's client routing is governed by modern declarative routing (React Router v7 / TanStack Router) with:
1. **Type-Safe Route Parameters:** All path segments (`:workspaceSlug`, `:postId`, etc.) are strictly typed with runtime validation.
2. **Deterministic Route Guards:** Navigation is evaluated against the authenticated session and workspace membership before rendering view components.
3. **URL State Synchronization:** All drawers, modals, filter parameters, and pagination positions are reflected in the URL search params (`?drawer=`, `?tab=`, `?page=`, `?range=`), enabling full shareability and deep linking.

---

## 2. Master Route Table: All 30 Application Screens

| # | Screen Name | Canonical Route Path | View / Layout Shell | Access Tier | Permitted RBAC Roles | Route & Query Parameters | Breadcrumb Hierarchy | Contextual Drawer Behavior |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **Login** | `/auth/login` | `AuthSplitLayout` > `SignInView` | Public (Guest) | Public / All | `?redirect=/app/...` | `Home > Sign In` | None |
| **02** | **Registration** | `/auth/register` | `AuthSplitLayout` > `SignUpView` | Public (Guest) | Public / All | `?invite_token=...` | `Home > Register` | None |
| **03** | **Password Recovery** | `/auth/forgot-password` | `AuthSplitLayout` > `ForgotPasswordView` | Public (Guest) | Public / All | None | `Home > Reset Password` | None |
| **04** | **Email Verification** | `/auth/verify` | `AuthSplitLayout` > `VerifyEmailView` | Authenticated | All Authenticated | `?token=...&type=signup` | `Home > Verify Email` | None |
| **05** | **Workspace Onboarding** | `/app/onboarding` | `StandaloneWizardLayout` > `OnboardingWizardView` | Authenticated | New Users (0 Workspaces) | `?step=1|2|3` | `Onboarding > Setup Workspace` | None |
| **06** | **Overview** | `/app/:workspaceSlug/overview` | `AppShellLayout` > `OverviewDashboardView` | Workspace | Owner, Admin, Editor, Analyst, Viewer | `:workspaceSlug`, `?range=7d|30d|90d` | `Workspace > Overview` | `PostDetailDrawer` on click |
| **07** | **Analytics** | `/app/:workspaceSlug/analytics` | `AppShellLayout` > `AnalyticsDashboardView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `?platform=all|yt|ig|fb`, `?range=30d` | `Workspace > Analytics` | `PostPerformanceDrawer` |
| **08** | **Connected Accounts** | `/app/:workspaceSlug/accounts` | `AppShellLayout` > `AccountsListView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `?status=active|expired` | `Workspace > Social > Accounts` | `ConnectAccountDrawer` |
| **09** | **Account Details** | `/app/:workspaceSlug/accounts/:accountId` | `AppShellLayout` > `AccountDetailView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `:accountId` | `Workspace > Social > Accounts > :accountName` | None (Inline view) |
| **10** | **Content Studio** | `/app/:workspaceSlug/studio` | `AppShellLayout` > `ContentStudioComposerView` | Workspace | Owner, Admin, Editor | `:workspaceSlug`, `?draftId=...` | `Workspace > Publishing > Content Studio` | `MediaPickerDrawer` |
| **11** | **Post Editor** | `/app/:workspaceSlug/studio/editor/:postId` | `AppShellLayout` > `PostEditorDeepView` | Workspace | Owner, Admin, Editor | `:workspaceSlug`, `:postId` | `Workspace > Publishing > Studio > Edit Post` | `PlatformSimulatorDrawer` |
| **12** | **Content Preview** | `/app/:workspaceSlug/studio/preview/:postId` | `AppShellLayout` > `ContentPreviewSimulatorView`| Workspace | Owner, Admin, Editor, Viewer | `:workspaceSlug`, `:postId`, `?device=mobile|desktop` | `Workspace > Publishing > Studio > Preview` | None (Full simulator) |
| **13** | **Content Calendar** | `/app/:workspaceSlug/calendar` | `AppShellLayout` > `VisualCalendarView` | Workspace | Owner, Admin, Editor, Analyst, Viewer | `:workspaceSlug`, `?view=month|week|day`, `?date=YYYY-MM` | `Workspace > Publishing > Calendar` | `ScheduledPostDrawer` |
| **14** | **Scheduled Post Details**| `/app/:workspaceSlug/scheduled/:postId` | `AppShellLayout` > `ScheduledPostDetailView` | Workspace | Owner, Admin, Editor, Viewer | `:workspaceSlug`, `:postId`, `?drawer=details` | `Workspace > Publishing > Scheduled > :postId` | `ScheduledPostDrawer` |
| **15** | **Draft Management** | `/app/:workspaceSlug/drafts` | `AppShellLayout` > `DraftsListView` | Workspace | Owner, Admin, Editor | `:workspaceSlug`, `?author=all|me`, `?sort=updated` | `Workspace > Publishing > Drafts` | `PostDetailDrawer` |
| **16** | **Approval Queue** | `/app/:workspaceSlug/approvals` | `AppShellLayout` > `ApprovalsQueueView` | Workspace | Owner, Admin, Viewer | `:workspaceSlug`, `?filter=pending|approved` | `Workspace > Publishing > Approvals` | `ApprovalReviewDrawer` |
| **17** | **Media Library** | `/app/:workspaceSlug/media` | `AppShellLayout` > `MediaVaultView` | Workspace | Owner, Admin, Editor, Analyst, Viewer | `:workspaceSlug`, `?folder=:id`, `?type=video|image` | `Workspace > Assets > Media Library` | `MediaDetailDrawer` |
| **18** | **Media Details** | `/app/:workspaceSlug/media/:mediaId` | `AppShellLayout` > `MediaDetailView` | Workspace | Owner, Admin, Editor, Analyst, Viewer | `:workspaceSlug`, `:mediaId` | `Workspace > Assets > Media > :fileName` | `MediaDetailDrawer` |
| **19** | **Team Management** | `/app/:workspaceSlug/team` | `AppShellLayout` > `TeamDirectoryView` | Workspace | Owner, Admin | `:workspaceSlug`, `?role=all|editor|viewer` | `Workspace > Collaboration > Team` | `MemberDetailDrawer` |
| **20** | **Invitation Management** | `/app/:workspaceSlug/team/invites` | `AppShellLayout` > `InvitesManagerView` | Workspace | Owner, Admin | `:workspaceSlug`, `?status=pending|revoked` | `Workspace > Collaboration > Invites` | `InviteMemberModal` |
| **21** | **Team Chat** | `/app/:workspaceSlug/chat` | `AppShellLayout` > `TeamChatWorkspaceView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `?channel=general` | `Workspace > Collaboration > Chat` | `ChannelInfoDrawer` |
| **22** | **Channel Details** | `/app/:workspaceSlug/chat/:channelId` | `AppShellLayout` > `ChatChannelDetailView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `:channelId` | `Workspace > Collaboration > Chat > :channelName` | `ChannelMembersDrawer` |
| **23** | **Tasks** | `/app/:workspaceSlug/tasks` | `AppShellLayout` > `EditorialTasksView` | Workspace | Owner, Admin, Editor, Analyst | `:workspaceSlug`, `?status=todo|in_progress|done` | `Workspace > Collaboration > Tasks` | `TaskDetailDrawer` |
| **24** | **Notifications** | `/app/:workspaceSlug/notifications` | `AppShellLayout` > `NotificationsCenterView` | Workspace | Owner, Admin, Editor, Analyst, Viewer | `:workspaceSlug`, `?filter=all|mentions|approvals`| `Workspace > Management > Notifications` | None |
| **25** | **Activity Log** | `/app/:workspaceSlug/activity` | `AppShellLayout` > `AuditLogFeedView` | Workspace | Owner, Admin | `:workspaceSlug`, `?actor=...&entity=...` | `Workspace > Collaboration > Activity` | `AuditDiffDrawer` |
| **26** | **Reports** | `/app/:workspaceSlug/reports` | `AppShellLayout` > `ReportsExportCenterView` | Workspace | Owner, Admin, Analyst, Viewer | `:workspaceSlug`, `?cadence=weekly|monthly` | `Workspace > Management > Reports` | `GenerateReportModal` |
| **27** | **Workspace Settings** | `/app/:workspaceSlug/settings` | `AppShellLayout` > `WorkspaceSettingsView` | Workspace | Owner, Admin | `:workspaceSlug`, `?tab=general|branding|billing`| `Workspace > Management > Settings` | None |
| **28** | **User Profile** | `/settings/profile` | `SettingsShellLayout` > `UserProfileSettingsView` | User Account | All Authenticated Users | `?tab=personal|preferences` | `User > Profile Settings` | None |
| **29** | **Security Settings** | `/settings/security` | `SettingsShellLayout` > `SecuritySettingsView` | User Account | All Authenticated Users | `?tab=password|2fa|sessions` | `User > Security Settings` | None |
| **30** | **Integration Settings** | `/app/:workspaceSlug/settings/integrations` | `AppShellLayout` > `IntegrationsSettingsView` | Workspace | Owner, Admin | `:workspaceSlug`, `?tab=webhooks|api_keys` | `Workspace > Settings > Integrations` | `WebhookConfigDrawer` |

---

## 3. Route Guard Specifications & Redirection Matrix

```mermaid
flowchart TD
  Request[User Navigates to Route] --> AuthCheck{Is Session Authenticated?}
  
  AuthCheck -- No --> IsPublic{Is Route Public /auth/*?}
  IsPublic -- Yes --> RenderPublic[Render Public View]
  IsPublic -- No --> RedirectLogin[Redirect to /auth/login with ?redirect=URL]

  AuthCheck -- Yes --> IsAuthRoute{Is User Navigating to /auth/*?}
  IsAuthRoute -- Yes --> RedirectWorkspace[Redirect to /app or User Last Workspace]
  
  IsAuthRoute -- No --> HasWorkspaces{User Belongs to >=1 Workspace?}
  HasWorkspaces -- No --> RedirectOnboard[Redirect to /app/onboarding]
  
  HasWorkspaces -- Yes --> TenantCheck{Valid :workspaceSlug Membership?}
  TenantCheck -- No --> Redirect404[404 Workspace Not Found or 403 Forbidden]
  
  TenantCheck -- Yes --> RBACCheck{User Role Permitted on Screen?}
  RBACCheck -- No --> Denied[Render 403 Access Restricted Screen]
  RBACCheck -- Yes --> RenderView[Mount AppShell & Hydrate View]
```

### 3.1 Security Guard Policies
1. **Unauthenticated Redirect Guard:** If an unauthenticated user navigates to any `/app/*` or `/settings/*` route, they are immediately redirected to `/auth/login?redirect=${encodeURIComponent(currentPath)}`.
2. **Authenticated Bounce Guard:** If an authenticated user navigates to `/auth/login` or `/auth/register`, they are redirected to their most recently active workspace (`/app/:lastWorkspaceSlug/overview`).
3. **Tenant Membership Guard:** If a user attempts to access `/app/:workspaceSlug/*` for a workspace where their account has no row in `workspace_members`, the router returns a secure 404 (preventing organization enumeration).
4. **RBAC Guard:** If a `Viewer` navigates directly to `/app/:workspaceSlug/studio`, the router intercepts the navigation and renders the `403 Restricted Access` component with a clear explanation and button to return to `/app/:workspaceSlug/calendar`.
