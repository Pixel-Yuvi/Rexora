# API reference

Every application endpoint sits under **`/api/v1`**. The Express app inside `src/app/api/[[...slug]]/route.ts` serves them.

I keep the field-by-field reference in [`docs/architecture/API_REFERENCE.md`](docs/architecture/API_REFERENCE.md). This page is the map, and it lists 82 endpoints across 14 route files.

## How the API behaves

| Item | Rule |
|---|---|
| Base path | `/api/v1` |
| Auth | `Authorization: Bearer <jwt>`, or the `rexora_sb_access_token` cookie |
| Content type | `application/json` |
| Errors | RFC 7807 problem details (`type`, `title`, `status`, `detail`, `instance`) |
| Validation | Zod on body, query and params. A bad request returns `400` |
| Rate limit | 100 requests per minute, and 15 for authentication |
| Correlation | Every response is logged with a request id. Send `X-Request-Id` to choose your own |

## Where each router lives

| Mount | Router file | Covers |
|---|---|---|
| `/api/v1/auth` | `authRoutes.ts` | Sign-in, sign-up, session, refresh, sign-out, password reset, OAuth exchange, two-factor setup and challenge |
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

Two probes sit outside the version prefix:

| Path | Purpose |
|---|---|
| `GET /api/health` | Liveness. No database call. |
| `GET /api/ready` | Readiness. Returns `503` when persistence is not configured. |

## Make a draft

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

`201` returns the post with its id. A role below `editor` gets `403`.

## What an error looks like

```json
{
  "type": "https://rexora.app/errors/forbidden",
  "title": "Forbidden",
  "status": 403,
  "detail": "Role viewer cannot create posts in this workspace",
  "instance": "/api/v1/posts"
}
```

Production responses carry no stack trace and no internal path.

## Status codes

| Code | Meaning |
|---|---|
| `200` | OK |
| `201` | Created |
| `400` | Validation failed |
| `401` | Missing or invalid session |
| `403` | The role does not allow this |
| `404` | Not found, or not in your workspace |
| `409` | Conflict, for example a duplicate email |
| `429` | Rate limit |
| `500` | Unexpected error, logged with a correlation id |
| `501` | The action needs a provider transport that is not written yet. Publishing returns this. |
| `503` | A dependency is not configured |

## What the API does not have

No public API keys, no webhook delivery and no GraphQL endpoint. If a page or a person tells you otherwise, that page is wrong.
