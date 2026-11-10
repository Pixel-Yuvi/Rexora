# Rexora Facebook Integration & Page Publishing Architecture

## 1. Meta Graph API Architecture & Page Token Delegation

Rexora connects to Facebook Pages via the **Meta Graph API (v21.0)**.
To publish posts autonomously on behalf of a brand, Rexora utilizes **Page Access Tokens** obtained via token exchange:

```
┌─────────────────────────────────┐
│     User Login & Consent        │  Scope: pages_manage_posts, pages_read_engagement, read_insights
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│     Short-Lived User Token      │  (Expires in 1–2 hours)
└────────────────┬────────────────┘
                 │  Exchanged via /oauth/access_token?grant_type=fb_exchange_token
                 ▼
┌─────────────────────────────────┐
│     Long-Lived User Token       │  (Expires in 60 days)
└────────────────┬────────────────┘
                 │  GET /me/accounts with Long-Lived User Token
                 ▼
┌─────────────────────────────────┐
│      Permanent Page Token       │  (Never expires unless password changed or access revoked)
└─────────────────────────────────┘
```

Rexora securely stores the delegated **Page Access Token** encrypted in `encrypted_social_tokens`.

---

## 2. Multi-Target Publishing Endpoints

Facebook dispatches are routed according to media attachments:

### 1. Text Status Updates & Link Shares (`POST /{page_id}/feed`)
- **Payload:** `message`, `link` (optional URL preview).
- **Response:** `{ "id": "pageId_postId" }`.

### 2. Single Photo Publishing (`POST /{page_id}/photos`)
- **Payload:** `url` (HTTPS image URL), `caption`, `published: true`.
- **Response:** `{ "id": "photoId", "post_id": "pageId_postId" }`.

### 3. Video Uploads (`POST /{page_id}/videos`)
- **Payload:** `file_url`, `description`, `title`.
- Supports chunked video upload protocol for files larger than 100 MB.
- **Response:** `{ "id": "videoId" }`.

---

## 3. Duplicate Post Prevention & Idempotency

Facebook Graph API rejects duplicate posts submitted in quick succession with error code 506 (`"Duplicate status message"`).
Rexora guarantees idempotency by:
1. Embedding a unique tracking metadata comment or UTM parameter in link posts.
2. Generating a local idempotency hash before calling the endpoint.
3. Locking the post row with `lease_expires_at` during HTTP transmission so duplicate background workers cannot trigger simultaneous calls.

---

## 4. Facebook Page Insights Ingestion

Rexora periodically pulls page analytics via `GET /{page_id}/insights`:

| Metric Name | Period | Description | Normalized Rexora Field |
| :--- | :--- | :--- | :--- |
| `page_impressions` | `day` | Total times page content was displayed | `impressions` |
| `page_engaged_users` | `day` | Number of people who engaged with page | `engagements` |
| `page_post_engagements` | `day` | Post reactions, comments, and shares | `engagements` |
| `page_video_views` | `day` | Number of times page videos were viewed | `videoViews` |
| `page_actions_post_reactions_like_total` | `day` | Total likes across page posts | `likes` |

---

## 5. Token Invalidation & Error Remediation

When a brand owner changes their Facebook password or removes Rexora in Business Manager:
- Facebook returns HTTP 400 with `error.code = 190` (`"Error validating access token: Session has expired"`).
- The Facebook connector translates this to `SocialIntegrationError` with code `AUTH_REVOKED`.
- The database status for the channel is immediately updated to `DISCONNECTED`, and an alert is broadcast to the workspace admin prompting a 1-click reconnect flow.
