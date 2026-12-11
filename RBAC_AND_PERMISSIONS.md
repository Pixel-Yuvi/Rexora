# Roles and Permissions

Rexora uses five roles inside a workspace. A role belongs to a **membership**, so the same person can be an owner in one workspace and a viewer in another.

## 1. The roles

| Role | Intended for | In one line |
|---|---|---|
| **Owner** | The person who created the workspace | Full control, including deletion |
| **Admin** | A team lead or account manager | Runs the workspace; cannot delete it |
| **Editor** | A creator or copywriter | Makes and schedules content |
| **Analyst** | A reporting or strategy role | Reads performance, does not change content |
| **Viewer** | A client or stakeholder | Reads only |

## 2. Capability matrix

| Capability | Owner | Admin | Editor | Analyst | Viewer |
|---|:--:|:--:|:--:|:--:|:--:|
| View dashboard and analytics | ✅ | ✅ | ✅ | ✅ | ✅ |
| Read posts and calendar | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create and edit drafts | ✅ | ✅ | ✅ | ❌ | ❌ |
| Upload media | ✅ | ✅ | ✅ | ❌ | ❌ |
| Submit for approval | ✅ | ✅ | ✅ | ❌ | ❌ |
| Approve or reject content | ✅ | ✅ | ❌ | ❌ | ❌ |
| Schedule and publish | ✅ | ✅ | ✅ | ❌ | ❌ |
| Comment and mention | ✅ | ✅ | ✅ | ✅ | ✅ |
| Send chat messages | ✅ | ✅ | ✅ | ✅ | ✅ |
| Invite members | ✅ | ✅ | ❌ | ❌ | ❌ |
| Change a member's role | ✅ | ✅ | ❌ | ❌ | ❌ |
| Connect or disconnect social accounts | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage workspace settings | ✅ | ✅ | ❌ | ❌ | ❌ |
| Delete the workspace | ✅ | ❌ | ❌ | ❌ | ❌ |

## 3. How it is enforced

Two independent checks. Both must pass.

```mermaid
flowchart LR
  R["Request"] --> A["authMiddleware<br/>verify JWT"]
  A --> B["rbacGuard<br/>load membership + role"]
  B -->|"allowed"| C["Controller"]
  C --> D["Service layer"]
  D --> E["PostgreSQL RLS<br/>workspace_id = member of(auth.uid())"]
  B -->|"denied"| X["403 problem response"]
  E -->|"denied"| X
```

1. **Express** — `server/src/middlewares/rbacGuard.ts` loads the membership and compares the role against the route's requirement.
2. **PostgreSQL** — row-level security policies check `is_workspace_member` or `has_workspace_role` for the authenticated user id.

The database check is the important one. A leaked client, a forged header, or a forgotten middleware call still cannot read another tenant's rows, because the policy is attached to the table.

## 4. Membership status

| Status | Effect |
|---|---|
| `active` | Normal access |
| `pending` | Signed in but waiting for approval; only the pending screen is visible |
| `suspended` | No access to workspace data |

## 5. Invitations

- Created by an owner or admin.
- The raw token is shown once and stored only as a SHA-256 hash.
- Expires after seven days.
- Bound to the invited email address: a different signed-in user cannot accept it.

## 6. Changing roles

- Only an owner or admin can change a role.
- A workspace must always keep at least one owner.
- An owner cannot demote themselves if they are the last owner.

## 7. Known gap

`rbacGuard` can fall back to the `X-Workspace-ID` header on routes whose path parameter is not a workspace id. The service layer then filters by workspace, which prevents cross-tenant reads, but the check is less direct than it should be. This is tracked as B-15 in [`REXORA_BUG_FIX_TRACKER.md`](REXORA_BUG_FIX_TRACKER.md).
