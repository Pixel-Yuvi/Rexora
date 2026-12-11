# Rexora Instagram Integration & Media Container Architecture

## 1. Meta Graph API Architecture & Account Requirements

Rexora connects to Instagram via the **Instagram Graph API (v21.0)**.
Under Meta's developer policies, direct API publishing is exclusively available for:
1. **Instagram Professional Accounts** (Business or Creator accounts).
2. The Instagram account must be connected to a verified **Facebook Page**.
3. Access tokens require the following permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `instagram_manage_insights`
   - `pages_show_list`
   - `pages_read_engagement`

---

## 2. The 3-Step Media Container Publishing Lifecycle

Unlike traditional REST endpoints where media and captions are submitted in a single request, Instagram mandates an asynchronous **3-step container lifecycle**:

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Rexora Publishing Engine
    participant Meta as Instagram Graph API

    Note over Engine,Meta: Step 1: Create Container
    Engine->>Meta: POST /{ig-user-id}/media<br/>{ image_url / video_url, caption, media_type: "REELS"|"IMAGE" }
    Meta-->>Engine: 200 OK { id: "container_1784140001" }

    Note over Engine,Meta: Step 2: Asynchronous Transcoding Polling
    loop Poll Every 5s (Max 120s)
        Engine->>Meta: GET /{container_1784140001}?fields=status_code,status
        Meta-->>Engine: 200 OK { status_code: "IN_PROGRESS" }
    end
    Engine->>Meta: GET /{container_1784140001}?fields=status_code,status
    Meta-->>Engine: 200 OK { status_code: "FINISHED" }

    Note over Engine,Meta: Step 3: Publish Container
    Engine->>Meta: POST /{ig-user-id}/media_publish<br/>{ creation_id: "container_1784140001" }
    Meta-->>Engine: 200 OK { id: "media_1784140002" }
    Note over Engine: Post verified published on Instagram Feed/Reels
```

### Step 1: Container Creation (`POST /{ig_user_id}/media`)
- **Single Image:** `image_url` (must be accessible over HTTPS from Meta edge servers), `caption`.
- **Reel / Video:** `video_url`, `media_type: 'REELS'`, `caption`, `share_to_feed: true`.
- **Carousel:** Step 1 creates child item containers with `is_carousel_item: true`, followed by a parent carousel container referencing child IDs in `children: [id1, id2, ...]`.

### Step 2: Status Polling (`GET /{container_id}?fields=status_code`)
Instagram transcodes video assets asynchronously. Valid status codes:
- `IN_PROGRESS` $\rightarrow$ The worker sleeps for 5 seconds and polls again.
- `FINISHED` $\rightarrow$ Media is ready for publication.
- `ERROR` $\rightarrow$ Transcoding failed (e.g. invalid aspect ratio, unsupported audio codec). Triggers `SocialIntegrationError` (`CONTAINER_PROCESSING_FAILED`).
- `EXPIRED` $\rightarrow$ Container timed out (containers expire 24 hours after creation).

### Step 3: Publish Container (`POST /{ig_user_id}/media_publish`)
- Submits `creation_id`. Meta publishes the container to the user's live profile.
- Returns the permanent Instagram Media ID (`ig_post_id`), which Rexora saves in the database.

---

## 3. Carousel Publishing Protocol

Carousels support between 2 and 10 items (mix of photos and videos):
1. **Iterate Items:** For each media item $i \in [1..N]$, call `POST /{ig_user_id}/media` with `is_carousel_item: true` and save `item_container_id[i]`.
2. **Poll All Video Items:** Poll status for any video items until all return `FINISHED`.
3. **Create Parent Container:**
   ```bash
   POST /{ig_user_id}/media
   {
     "media_type": "CAROUSEL",
     "children": ["item_container_1", "item_container_2", ...],
     "caption": "Your carousel caption here"
   }
   ```
4. **Publish Parent Container:** Call `POST /{ig_user_id}/media_publish` with the parent container ID.

---

## 4. Rate Limiting Rules & Safeguards

Meta enforces a strict **Content Publishing API limit**:
- **50 published posts per Instagram account within any rolling 24-hour window**.
- Carousel creation calls count as 1 publish against the 50 limit.
- If the limit is reached, Meta returns HTTP 400 (`error_subcode: 2207042: "Application request limit reached"`).
- Rexora tracks daily publish counts in the database and prevents scheduling that exceeds this platform boundary.

---

## 5. Instagram Insights Ingestion

Rexora periodically synchronizes performance metrics via `GET /{ig_user_id}/insights`:
- **Account-Level Metrics:** `impressions`, `reach`, `profile_views`, `follower_count`.
- **Media-Level Metrics:** `saved`, `shares`, `likes`, `comments`, `video_views`.

Normalized mapping:
```typescript
{
  impressions: insights.impressions,
  reach: insights.reach,
  engagements: insights.likes + insights.comments + insights.shares + insights.saved,
  engagementRate: ((engagements / reach) * 100),
  clicks: insights.website_clicks || 0,
  shares: insights.shares,
  saves: insights.saved
}
```
