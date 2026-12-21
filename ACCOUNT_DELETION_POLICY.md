# Account Deletion Policy

**Status: DRAFT — needs legal review.**
**Last updated:** 2026-12-11

## 1. Current state

| Path | Available today |
|---|---|
| Delete a workspace you own | Yes, in workspace settings |
| Leave a workspace you do not own | Yes |
| Disconnect a social account | Yes, token deleted |
| Delete a single post or media asset | Yes |
| Delete your whole account and all data | **Not self-service yet.** Needs an operator. |
| Export your data before deletion | Not automated. Needs an operator. |

Being clear about this matters more than looking complete.

## 2. How to request account deletion

1. Open an issue asking for deletion at [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose).
2. The operator confirms your identity through the email on the account.
3. The operator removes the profile row and every workspace row that belongs to you alone.

Do not send a password or token with the request.

## 3. What gets deleted

When the deletion is carried through:

| Data | Action |
|---|---|
| Profile | Deleted |
| Owned workspaces | Deleted, with cascading rows |
| Posts, targets, versions | Deleted with the workspace |
| Media records and storage objects | Deleted with the workspace |
| Social tokens | Deleted |
| Chat messages you wrote | Deleted with the channel |
| Activity log | Deleted with the workspace |
| Backups | Remain until the backup window expires |

## 4. What is not deleted

- Content already published on YouTube, Instagram or Facebook. Delete it at the platform.
- Records the operator must keep by law. `[OWNER TO SPECIFY — LEGAL REVIEW REQUIRED]`
- Aggregated counts with no personal identifier.

## 5. Before you delete

1. Export anything you want to keep. The clipper and voice studio exports are already on your device.
2. Cancel scheduled posts, or they will fail after deletion.
3. Tell your workspace owner if you are the only admin.

## 6. Timing

There is no published completion time, because the process is manual today. The operator will confirm in writing when it is done. A target of 30 days is reasonable once the automation exists; it is not promised now. `[OWNER TO CONFIRM — LEGAL REVIEW REQUIRED]`

## 7. Deleting a workspace only

An owner can delete a workspace without deleting an account. Members lose access immediately. Published content stays on the platforms.

## 8. Roadmap

A self-service account deletion endpoint with an export step is listed in [ROADMAP.md](ROADMAP.md) as the next privacy item.
