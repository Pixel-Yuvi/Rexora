# REXORA — INFORMATION ARCHITECTURE & ROUTE HIERARCHY
## Sitemap, URL Taxonomy, Navigation Layout Contracts, and Route Security Guards

**Document Version:** 1.0.0  
**Status:** Approved Architectural Contract  
**Generated Date:** 2026-11-09  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Application Navigation Hierarchy & Sitemap

Rexora organizes user tasks into a clear 3-tiered navigational structure:
1. **Public & Authentication Shell:** Unauthenticated landing, sign in, sign up, password reset, and OAuth callback handlers.
2. **Global Workspace Root:** Tenant routing resolving the active organization/agency workspace context.
3. **Workspace Operations Shell (App Shell):** Persistent collapsible sidebar, sticky top header bar, primary bento viewport, and sticky 32% contextual slide-over drawer.

```mermaid
graph TD
  Root["/ (Root)"] --> Auth["/auth/* (Public & Session)"]
  Root --> AppRedirect["/app (Tenant Redirect)"]
  
  Auth --> Login["/auth/login"]
  Auth --> Register["/auth/register"]
  Auth --> Forgot["/auth/forgot-password"]
  Auth --> Callback["/auth/callback"]

  AppRedirect --> Workspace["/app/:workspaceSlug/* (Authenticated Shell)"]
  
  Workspace --> Dashboard["/dashboard (Command Center)"]
  Workspace --> Compose["/compose (Content Studio)"]
  Workspace --> Calendar["/calendar (Visual Scheduler)"]
  Workspace --> Posts["/posts (Publishing Queue)"]
  Workspace --> Analytics["/analytics (Performance Bento)"]
  Workspace --> Media["/media (Asset Vault)"]
  Workspace --> Inbox["/inbox (Social Feed & DMs)"]
  Workspace --> Accounts["/accounts (Channel Connections)"]
  Workspace --> Team["/team (Members & RBAC)"]
  Workspace --> Settings["/settings (Workspace Config & Audit)"]
```

---

## 2. Complete Client-Side Route Specification

| Route Path | View / Component | Access Level | RBAC Required | Contextual Drawer Behavior | Breadcrumb Trail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `LandingRedirect` | Public | None | None | Home |
| `/auth/login` | `SignInView` | Public (Guest) | None | None | Home > Sign In |
| `/auth/register` | `SignUpView` | Public (Guest) | None | None | Home > Sign Up |
| `/auth/forgot-password` | `ForgotPasswordView` | Public (Guest) | None | None | Home > Reset Password |
| `/auth/callback` | `AuthCallbackHandler` | Public (Session) | None | None | Home > Authenticating |
| `/app` | `WorkspaceResolver` | Protected | Authenticated | None | App |
| `/app/onboarding` | `WorkspaceOnboarding` | Protected | Authenticated | None | App > Onboarding |
| `/app/:workspaceSlug/dashboard` | `DashboardOverviewView` | Protected | `Viewer` or higher | Post / Event Quick Preview | Dashboard |
| `/app/:workspaceSlug/compose` | `ContentStudioView` | Protected | `Editor` or higher | Live Mobile Simulator (Right 45%) | Dashboard > Content Studio |
| `/app/:workspaceSlug/compose/:postId` | `ContentStudioView` | Protected | `Editor` or higher | Live Mobile Simulator (Right 45%) | Dashboard > Content Studio > Edit |
| `/app/:workspaceSlug/calendar` | `ContentCalendarView` | Protected | `Viewer` or higher | Selected Post Inspector (340px) | Dashboard > Calendar |
| `/app/:workspaceSlug/posts` | `PublishingQueueView` | Protected | `Viewer` or higher | Selected Post Inspector (340px) | Dashboard > Publishing Queue |
| `/app/:workspaceSlug/analytics` | `AnalyticsBentoView` | Protected | `Viewer` or higher | Metric Explainer Drawer | Dashboard > Analytics |
| `/app/:workspaceSlug/media` | `MediaVaultView` | Protected | `Editor` or higher | Asset Metadata & Tag Drawer | Dashboard > Media Vault |
| `/app/:workspaceSlug/inbox` | `SocialInboxView` | Protected | `Editor` or higher | Conversation Thread Detail | Dashboard > Social Inbox |
| `/app/:workspaceSlug/accounts` | `ChannelAccountsView` | Protected | `Admin` or higher | Account Health & Auth Logs | Dashboard > Connected Channels |
| `/app/:workspaceSlug/team` | `TeamManagementView` | Protected | `Admin` or higher | Member Role Edit Drawer | Dashboard > Team Members |
| `/app/:workspaceSlug/settings` | `SettingsView` | Protected | `Admin` or `Owner` | None | Dashboard > Settings |
| `/app/:workspaceSlug/settings/audit` | `AuditLogsView` | Protected | `Admin` or `Owner` | Audit Event JSON Inspector | Dashboard > Settings > Audit Trail |

---

## 3. Persistent Shell & Layout Contracts

### 3.1 Collapsible Sidebar Structure (Left Rail)
- **Top Section:**
  - Universal Bull Horns logo (`assets/branding/rexora-logo-horizontal.svg`).
  - Workspace Switcher dropdown: displays active organization logo/name, member count, and switch trigger with keyboard shortcut (`⌘W`).
- **Main Navigation Group:**
  - Dashboard Overview (`/dashboard`)
  - Content Studio (`/compose`)
  - Content Calendar (`/calendar`)
  - Publishing Queue (`/posts`) with dynamic badge counter (e.g. `16` queued).
  - Analytics Bento (`/analytics`)
  - Media Vault (`/media`)
  - Social Inbox (`/inbox`) with dynamic unread counter badge.
- **Administrative Group:**
  - Connected Channels (`/accounts`)
  - Team & RBAC (`/team`)
  - Settings & Audit (`/settings`)
- **Bottom Callout & User Footer:**
  - Promo Callout: "Discover New Features! Upgrade Now".
  - User Profile Tile: Avatar, Name (`Saboor`), Role subtitle (`Admin Store`), and settings trigger.

### 3.2 Top Header Bar Structure
- **Left Region:** Dynamic breadcrumb navigation trail reflecting active route.
- **Center Region:** Quick action pills (`[Export Report]`, `[+ New Post]`).
- **Right Region:**
  - Global Command Search input (`⌘K`).
  - Channel Health status indicator (all systems operational green dot).
  - Language selector dropdown (`EN v`).
  - Theme mode toggle button (Obsidian Dark ↔ Studio Light).
  - Notification center bell icon with unread indicator badge.
  - User avatar quick menu.

### 3.3 Contextual Inspection Drawer (Right 32% Panel)
- Persistent, non-blocking slide-over drawer mounted at `width: 340px`.
- Synchronized with URL search query parameter: `?inspect=POST-84920` or state selection.
- Can be closed via `✕` button, `Escape` key, or backdrop click on mobile.
- Never unmounts or interrupts the primary table, calendar, or inbox view.

---

## 4. Modal Dialogs & Overlay Workflows

Modals are strictly reserved for blocking confirmation flows or standalone creation wizards:
1. **Invite Team Member Modal (`/team`):** Email input, role selector (`Admin`, `Editor`, `Viewer`), client workspace access checkboxes.
2. **Connect Channel OAuth Modal (`/accounts`):** Platform selector (YouTube, Instagram, Facebook), permission scope checklist, redirect trigger.
3. **Emergency Channel Freeze Modal (`/settings`):** High-impact destructive confirmation dialog with red warning border and two-step verification to freeze all queued posts.
4. **Export Report Dialog (`/analytics`):** Format selector (CSV Dataset vs PDF Executive Deck), date range confirmation, download trigger.
