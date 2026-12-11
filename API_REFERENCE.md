# API Reference

All application endpoints live under **`/api/v1`** and are served by the Express app mounted in `src/app/api/[[...slug]]/route.ts`.

The detailed, field-by-field reference is [`docs/architecture/API_REFERENCE.md`](docs/architecture/API_REFERENCE.md). This page is the map.

## Conventions

| Item | Rule |
|---|---|
| Base path | `/api/v1` |
| Auth | `Authorization: Bearer <jwt>` or the `rexora_sb_access_token` cookie |
| Content type | `application/json` |
| Errors | RFC 7807 problem details (`type`, `title`, `status`, `detail`, `instance`) |
| Validation | Zod on body, query and params; a bad request returns `400` |
| Rate limit | 100 requests per minute; 15 for authentication |
| Correlation | Every response carries a request id in the log; send `X-Request-Id` to set your own |

## Route map

| Mount | Router file | Covers |
|---|---|---|
| `/api/v1/auth` | `authRoutes.ts` | Sign-in, sign-up, session, refresh, sign-out, password reset, OAuth exchange |
| `/api/v1/workspaces` | `workspaceRoutes.ts` | Workspace list, detail, settings, members, roles |
| `/api/v1/posts` | `postRoutes.ts` | Drafts, schedule, publish, versions, approvals |
| `/api/v1/analytics` | `analyticsRoutes.ts` | Snapshots, metrics, summaries |
| `/api/v1/media` | `mediaRoutes.ts` | Upload URL, asset registration, listing, deletion |
| `/api/v1/creative` | `creativeRoutes.ts` | Creative projects for the clipper and voice studio |
| `/api/v1/invitations` | `invitationRoutes.ts` | Create, accept, revoke |
| `/api/v1/ai` | `aiRoutes.ts` | Creative assist, free agent |
| `/api/v1/mcp` | `mcpRoutes.ts` | Agent tool calls |
| `/api/v1/social/*` | `socialAuthRoutes.ts` | Connect, callback, refresh, disconnect, sync |
| `/api/v1/posts/:postId/comments` | `commentRoutes.ts` | Comment threads |
| `/api/v1/notifications` | `notificationRoutes.ts` | Feed, mark read |
| `/api/v1/chat/*` | `chatRoutes.ts` | Channels and messages |

Health and readiness are outside the version prefix:

| Path | Purpose |
|---|---|
| `GET /api/health` | Liveness. No database call. |
| `GET /api/ready` | Readiness. Fails closed with `503` when persistence is not configured. |

## Example: create a draft

```bash
curl -X POST https://rexora-app.netlify.app/api/v1/posts \
  -H "Authorization: Bearer $REXORA_TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Workspace-ID: $WORKSPACE_ID" \
  -d '{
    "title": "Launch teaser",
    "caption": "Something is coming.",
    "status": "DRAFT",
    "targets": [{ "platform": "instagram", "format": "reel" }]
  }'
```

`201` returns the post with its id. A role below `editor` returns `403`.

## Error shape

```json
{
  "type": "https://rexora.app/errors/forbidden",
  "title": "Forbidden",
  "status": 403,
  "detail": "Role viewer cannot create posts in this workspace",
  "instance": "/api/v1/posts"
}
```

No stack trace and no internal path is ever returned in production.

## Status codes used

| Code | Meaning |
|---|---|
| `200` | OK |
| `201` | Created |
| `400` | Validation failed |
| `401` | Missing or invalid session |
| `403` | Role does not allow this |
| `404` | Not found, or not in your workspace |
| `409` | Conflict, for example a duplicate email |
| `429` | Rate limit |
| `500` | Unexpected error, logged with a correlation id |
| `503` | A dependency is not configured |

## Not implemented

There is no public API key system, no webhook delivery and no GraphQL endpoint. Anything claiming otherwise is wrong.
