# Data Retention Policy

**Status: DRAFT — needs legal review.**
**Last updated:** 2026-12-11

## 1. The honest starting point

Rexora has **no scheduled purge job**. Data lives until a user or an operator deletes it. Any retention period you see elsewhere should be treated as a target, not as implemented behaviour.

This page records what is true now and what a future version should add.

## 2. What is kept today

| Data | Where | Removed when | Automatic purge |
|---|---|---|---|
| Account profile | `profiles` | The account is deleted by an operator | No |
| Workspace and settings | `workspaces`, `workspace_settings` | The owner deletes the workspace | No |
| Members and invitations | `workspace_members`, `workspace_invitations` | Member removed, or invite expires after 7 days | Expiry is enforced on read, rows stay |
| Posts and versions | `posts`, `post_targets`, `post_versions` | Post or workspace deleted | No |
| Media files | `media_assets` plus storage objects | Asset deleted, workspace deleted | No |
| Social tokens | `encrypted_social_tokens` | Account disconnected, workspace deleted | No |
| Chat | `chat_channels`, `chat_messages` | Message or channel deleted | No |
| Notifications | `notifications` | Read and cleared by the user | No |
| Activity log | `activity_logs` | Workspace deleted | No; audit trail by design |
| Analytics | `analytics_snapshots`, `analytics_metrics` | Workspace deleted | No |
| Server logs | Hosting provider | Provider's own window | Provider policy |
| Browser storage | Your device | You clear it, or the tab closes | Yes, for the sandbox flag |

## 3. Invitations

Invitation tokens are stored as SHA-256 hashes and expire after seven days. An expired invitation cannot be accepted, even if the row still exists.

## 4. Social tokens

A token is deleted, not disabled, when you disconnect. Rexora keeps no copy.

## 5. Published content

Content sent to YouTube, Instagram or Facebook is governed by that platform's retention rules. Deleting a post in Rexora does not delete it at the platform. You must remove it there.

## 6. Backups

Database backups are taken by Supabase according to the project plan. A deleted row can persist in a backup until that backup expires. Restoring a backup is an operator action and is logged.

## 7. What should be added

| Target | Work needed |
|---|---|
| Purge expired invitations | Scheduled job |
| Purge read notifications older than 90 days | Scheduled job |
| Purge activity log entries older than 24 months | Scheduled job with an audit exception |
| Export then delete an account | Deletion service |
| Per-workspace retention setting | Schema column plus enforcement |

Until these exist, no retention period is promised to a user.

## 8. Requests

To ask for deletion before these jobs exist, contact the operator through [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose). See also [ACCOUNT_DELETION_POLICY.md](ACCOUNT_DELETION_POLICY.md).
