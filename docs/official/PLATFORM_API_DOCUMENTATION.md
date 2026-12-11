# Platform API Documentation

Official reference for every social platform Rexora touches, plus the honest status of each integration.

**Rule applied here:** a platform is marked *supported* only if a connector exists in `server/src/integrations/` **and** the required scopes are documented. A connector that exists but was never run is marked *implemented, unverified*.

Checked on 2026-12-11 against the official documentation linked below.

---

## Summary

| Platform | Connector in code | Publish | Analytics | Status |
|---|---|---|---|---|
| YouTube | `youtube/youtubeConnector.ts` | Yes (resumable upload) | Limited | Implemented, unverified |
| Instagram | `instagram/instagramConnector.ts` | Yes (container flow) | Limited | Implemented, unverified |
| Facebook Page | `facebook/facebookConnector.ts` | Yes (page feed) | Limited | Implemented, unverified |
| TikTok | **none** | No | No | **Not supported** |
| X | **none** | No | No | **Not supported** |
| LinkedIn | **none** | No | No | **Not supported** |

---

## YouTube Data API v3

- Documentation: <https://developers.google.com/youtube/v3/docs>
- Upload reference: <https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol>
- OAuth for installed apps: <https://developers.google.com/youtube/v3/guides/auth/installed-apps>
- Quota model: <https://developers.google.com/youtube/v3/determine_quota_cost>

| Item | Detail |
|---|---|
| Auth | Google OAuth 2.0, offline access for a refresh token |
| Scopes used | `https://www.googleapis.com/auth/youtube.upload`, `https://www.googleapis.com/auth/youtube.readonly` |
| Upload method | Resumable upload protocol, chunked |
| Content | Video files; Shorts are a vertical video, not a separate endpoint |
| Quota | One project gets a fixed daily quota. An upload costs far more than a read. |
| App review | The app must pass Google's OAuth verification before non-test users can authorize it |
| Token rules | Refresh tokens can expire if unused or if the app stays unverified |
| Analytics | YouTube Analytics API is separate from the Data API and needs its own scope |
| Rexora status | OAuth state, token encryption and payload validation built. **Provider HTTP transport not written**, so publish returns `501`. |

**Rexora restriction:** uploads are rejected when the file type or size is outside the limits set in `youtubeConnector.ts`. Failures return the provider message; Rexora never reports a fake success.

## Instagram Graph API

- Documentation: <https://developers.facebook.com/docs/instagram-platform>
- Content publishing: <https://developers.facebook.com/docs/instagram-platform/content-publishing>
- Rate limits: <https://developers.facebook.com/docs/graph-api/overview/rate-limiting>

| Item | Detail |
|---|---|
| Auth | Meta OAuth 2.0 through a Meta app |
| Account type | Instagram **Business** or **Creator**, linked to a Facebook Page |
| Publish flow | 1) create a media container, 2) poll its status, 3) publish it |
| Content | Single image, carousel, Reel video |
| Permissions | `instagram_basic`, `instagram_content_publish`, `pages_read_engagement` |
| App review | Publishing permissions require Meta app review |
| Rate limits | Per-app and per-user limits on the Graph API; container creation is capped per day |
| Token rules | Long-lived tokens are exchanged and refreshed on a schedule |
| Rexora status | Container flow modelled and validated. **Provider HTTP transport not written**, so publish returns `501`. |

**Known gap:** personal Instagram accounts cannot publish through this API at all. This is a platform rule, not a Rexora limitation, and the UI must say so.

## Facebook Graph API (Pages)

- Documentation: <https://developers.facebook.com/docs/graph-api>
- Page feed: <https://developers.facebook.com/docs/pages-api/posts>

| Item | Detail |
|---|---|
| Auth | Meta OAuth 2.0, Page access token |
| Content | Text, link, image, video |
| Permissions | `pages_manage_posts`, `pages_read_engagement` |
| App review | Required for `pages_manage_posts` on live users |
| Rate limits | Per-app and per-page |
| Rexora status | Page feed payload validated. **Provider HTTP transport not written**, so publish returns `501`. |

## TikTok

- Documentation: <https://developers.tiktok.com/doc/content-posting-api-get-started>
- **Rexora status: not supported.** No connector exists. Any claim of TikTok support in Rexora documentation would be false.

## X (Twitter)

- Documentation: <https://docs.x.com/x-api/introduction>
- **Rexora status: not supported.** No connector exists.

## LinkedIn

- Documentation: <https://learn.microsoft.com/en-us/linkedin/marketing/>
- **Rexora status: not supported.** No connector exists.

---

## Common rules that apply to all platforms

1. **Tokens are per user and per account, and they expire.** Rexora encrypts them and refreshes them on a schedule.
2. **Every publishing call can fail on the provider side** — duplicate content, media still processing, revoked permission. Rexora records the failure on the post.
3. **App review is the real gate.** Until an app passes review, only test users listed in the developer console can authorize it.
4. **Scopes must be minimal.** Requesting more than needed delays review and increases risk.
5. **Platform rate limits are hard limits.** Rexora backs off and queues; it does not retry in a tight loop.

## How to prove an integration works

See [`SOCIAL_ACCOUNT_TESTING_REPORT.md`](../../SOCIAL_ACCOUNT_TESTING_REPORT.md) for the exact procedure, including the evidence to capture for each provider.
