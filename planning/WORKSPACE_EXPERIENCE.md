# REXORA — MULTI-TENANT WORKSPACE EXPERIENCE & ARCHITECTURE
## Tenant Isolation, Workspace Switching Mechanics, Data Scoping, and Security Boundaries

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Multi-Tenant Philosophy & Model

Rexora is built from the ground up to support multi-brand agencies, corporate marketing teams, and holding companies that manage multiple client accounts simultaneously.

Each **Workspace** represents a completely isolated operational tenant:
- **Zero Cross-Tenant Leakage:** Social account tokens, media files, scheduled posts, team chats, and analytics data never bleed across workspace boundaries.
- **Dedicated Brand Identity:** Each workspace maintains its own brand name, custom avatar/logo, default operating timezone, and publishing approval policies.
- **Independent Role Assignments:** A user may be an `Owner` in their personal workspace, an `Editor` in Client Workspace A, and a `Viewer` in Client Workspace B.

```mermaid
graph TD
  User["Authenticated User (UUID: usr_771)"] --> MemberA["Membership: Workspace 'Summit Agency' (Role: Owner)"]
  User --> MemberB["Membership: Workspace 'Nomad Gear' (Role: Editor)"]
  User --> MemberC["Membership: Workspace 'Apex Retail' (Role: Viewer)"]

  subgraph Tenant_Summit ["Workspace: Summit Agency"]
    DB_A["PostgreSQL RLS: workspace_id = 'ws_summit'"]
    S3_A["Storage: /workspaces/ws_summit/*"]
    OAuth_A["Encrypted Channel Tokens: YouTube, IG"]
  end

  subgraph Tenant_Nomad ["Workspace: Nomad Gear"]
    DB_B["PostgreSQL RLS: workspace_id = 'ws_nomad'"]
    S3_B["Storage: /workspaces/ws_nomad/*"]
    OAuth_B["Encrypted Channel Tokens: IG, FB"]
  end

  MemberA --> Tenant_Summit
  MemberB --> Tenant_Nomad
```

---

## 2. Workspace Selector & Switching Ergonomics

### 2.1 Header Workspace Switcher Dropdown
- **Placement:** Top-left corner of the persistent header, adjacent to the Rexora logo mark.
- **Visual Display:** Active workspace logo/avatar + Workspace Name + down caret icon (`▾`).
- **Keyboard Shortcut:** Pressing `⌘W` (Mac) or `Ctrl+W` (Windows) opens the workspace switcher dropdown immediately.

### 2.2 Switcher Dropdown Composition
- **Active Workspace Pill:** Highlighted with a green checkmark and emerald border.
- **List of Available Workspaces:** Shows thumbnail, name, user's role badge in that workspace (`Owner`, `Admin`, `Editor`, `Analyst`, `Viewer`), and pending approval badge counter.
- **Search Input:** If user belongs to >5 workspaces, an inline filter field allows instant fuzzy searching.
- **Action Footers:**
  - `+ Create New Workspace` (launches modal)
  - `⚙ Workspace Settings` (navigates to current workspace settings)

### 2.3 Instant Switching Protocol & Cache Reset
When a user switches from `Workspace A` to `Workspace B`:
1. **URL Replacement:** Router navigates to `/app/:newWorkspaceSlug/overview`.
2. **Contextual Drawer Teardown:** Any open slide-over drawer (`?drawer=...`) is immediately closed to prevent cross-tenant entity inspection.
3. **Query Cache Invalidation:** TanStack Query cache is purged of all tenant-specific cache keys (`posts`, `media`, `chat`, `analytics`).
4. **WebSocket Re-subscription:** Supabase Realtime channels unsubscribe from `workspace:oldId:*` and subscribe to `workspace:newId:*`.
5. **Session Preference Persistence:** The user's active workspace preference is persisted to `localStorage` and `user_preferences` table, ensuring browser refresh restores the exact workspace.

---

## 3. Data Scoping & PostgreSQL Row Level Security (RLS)

Rexora guarantees mathematical data isolation through PostgreSQL Row Level Security enforced at the database kernel level:

```sql
-- Architectural Pattern for Tenant Scoping
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY workspace_isolation_policy ON posts
  FOR ALL
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members
      WHERE user_id = auth.uid()
    )
  );
```

### 3.1 Security Guarantees
- **No Global Queries:** The application never executes un-scoped `SELECT * FROM posts`. Every API route extracts the `workspace_id` from the verified session membership before query execution.
- **Media Asset Bucket Partitioning:** Cloud storage paths are strictly prefixed by workspace UUID: `/media-vault/{workspace_id}/{asset_id}.mp4`. Pre-signed URLs expire after 15 minutes.
- **Channel Account Encryption:** Third-party OAuth tokens (Meta Graph API, Google OAuth) are encrypted at rest using AES-256 (`pgcrypto`) with keys derived from a workspace salt.

---

## 4. Workspace Governance & Approval Configuration

Within **Workspace Settings (`/app/:workspaceSlug/settings`)**, Workspace Owners can enforce operational policies:

| Policy Setting | Default | Options | Operational Impact |
| :--- | :---: | :--- | :--- |
| **Mandatory Approval Workflow** | `Enabled` | `Enabled` / `Disabled` | When enabled, Content Editors cannot publish directly; posts must pass through Approval Queue. |
| **Client Sign-Off Required** | `Disabled` | `Enabled` / `Disabled` | Requires a user with the `Viewer` (Client Guest) role to sign off before post is scheduled. |
| **Default Workspace Timezone** | `UTC` | All IANA Timezones | Governs calendar slot display and scheduling dispatches across team members in different timezones. |
| **Restricted Media Uploads** | `Disabled` | `Enabled` / `Disabled` | Restricts media uploads to verified Admins and Owners only. |
| **Slack / Discord Alert Webhook** | `None` | Webhook URL string | Automatically dispatches alert notifications when publishing failures or approval requests occur. |

---

## 5. Team Member Visibility & Channel Scoping

- **Workspace Member Directory:** Members can only view fellow collaborators who belong to the same active workspace. Team member email addresses and roles are never visible across workspaces.
- **Channel Access Restrictions:** Workspace Owners can create "Private Channels" inside Team Chat, restricting visibility to specific named team members (e.g. `#agency-leadership` vs `#client-feedback`).
