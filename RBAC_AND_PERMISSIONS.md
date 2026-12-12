# Roles and permissions

Rexora has five roles inside a workspace. A role belongs to a **membership**, so the same person can be an owner in one workspace and a viewer in another.

## The five roles

| Role | I made it for | In one line |
|---|---|---|
| **Owner** | The person who created the workspace | Full control, including deletion |
| **Admin** | A team lead or account manager | Runs the workspace; cannot delete it |
| **Editor** | A creator or copywriter | Makes and schedules content |
| **Analyst** | A reporting or strategy role | Reads performance, does not change content |
| **Viewer** | A client or stakeholder | Reads only |

## What each role can do

| Capability | Owner | Admin | Editor | Analyst | Viewer |
|---|:--:|:--:|:--:|:--:|:--:|
| View dashboard and analytics | Yes | Yes | Yes | Yes | Yes |
| Read posts and calendar | Yes | Yes | Yes | Yes | Yes |
| Create and edit drafts | Yes | Yes | Yes | No | No |
| Upload media | Yes | Yes | Yes | No | No |
| Submit for approval | Yes | Yes | Yes | No | No |
| Approve or reject content | Yes | Yes | No | No | No |
| Schedule and publish | Yes | Yes | Yes | No | No |
| Comment and mention | Yes | Yes | Yes | Yes | Yes |
| Send chat messages | Yes | Yes | Yes | Yes | Yes |
| Invite members | Yes | Yes | No | No | No |
| Change a member's role | Yes | Yes | No | No | No |
| Connect or disconnect social accounts | Yes | Yes | No | No | No |
| Manage workspace settings | Yes | Yes | No | No | No |
| Delete the workspace | Yes | No | No | No | No |

## Two checks, not one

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

1. **Express.** `server/src/middlewares/rbacGuard.ts` loads the membership and compares the role with what the route needs. On a route that carries an object id, it reads the workspace from that object's stored record. A client header that disagrees with the record is rejected with `403`.
2. **PostgreSQL.** Policies check `is_workspace_member` or `has_workspace_role` for the authenticated user id.

The database check is the one that matters. A leaked client, a forged header, or a forgotten middleware call still cannot read another tenant's rows, because the policy sits on the table.

## Membership status

| Status | Effect |
|---|---|
| `active` | Normal access |
| `pending` | Signed in but waiting for approval; only the pending screen is visible |
| `suspended` | No access to workspace data |

## Invitations

- An owner or admin creates them.
- The raw token is shown once and stored only as a SHA-256 hash.
- It expires after seven days.
- It is bound to the invited email address. A different signed-in user cannot accept it.

## Changing roles

- Only an owner or admin can change a role.
- A workspace always keeps at least one owner.
- An owner cannot demote themselves while they are the last owner.

## One thing I know is not perfect

A few routes carry the workspace id only in the body or a header, not in the path. On those routes the service layer filters by workspace, so a wrong id returns nothing rather than another tenant's data. The check is correct but indirect. The earlier, weaker version of this check is recorded as B-15 in [`REXORA_BUG_FIX_TRACKER.md`](REXORA_BUG_FIX_TRACKER.md), which now reads FIXED.
