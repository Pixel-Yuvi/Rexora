# REXORA — SOCIAL PLATFORM API CAPABILITIES & CONSTRAINTS SPECIFICATION
## Authoritative Technical Constraints, Endpoints, Rate Limits, and Media Standards for YouTube, Instagram, and Facebook

**Document Version:** 1.0.0  
**Research Date:** 2026-11-09  
**Status:** Verified Technical Baseline  
**Sources:** Official Google Developers & Meta for Developers Documentation  

---

## 1. Executive Summary & Verification Methodology

To prevent publishing failures, unexpected rate limit blocks, and media encoding rejections, Rexora enforces platform constraints at the **client input stage** (pre-flight validation in the Content Studio) and the **backend dispatch stage**.

This document compiles the exact technical parameters governing the three primary supported networks:
- **YouTube:** YouTube Data API v3 + YouTube Resumable Upload API
- **Instagram:** Instagram Graph API (for Instagram Professional & Creator accounts)
- **Facebook:** Meta Graph API v21.0 (Pages API + Video Upload API)

---

## 2. YouTube Data API v3 Specification

### 2.1 Official Endpoints & Documentation
- **Official Documentation:** `https://developers.google.com/youtube/v3/docs/videos/insert` [Verified: 2026-11]
- **API Base URL:** `https://www.googleapis.com/youtube/v3`
- **Upload Base URL:** `https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable`
- **Required OAuth 2.0 Scopes:**
  - `https://www.googleapis.com/auth/youtube.upload` (Upload videos and manage metadata)
  - `https://www.googleapis.com/auth/youtube.readonly` (Read channel stats, video analytics)
  - `https://www.googleapis.com/auth/youtubepartner` (Channel management and monetization analytics)

### 2.2 Quota System & Rate Limits
- **Daily Quota Units:** Default quota is **10,000 units per project per day** (resets midnight PST).
- **Cost per Operation:**
  - `videos.insert` (Video Upload): **1,600 units** per upload.
  - `videos.update` (Edit Title/Description/Tags): **50 units**.
  - `videos.list` (Read video details): **1 unit**.
  - `channels.list` (Read channel info): **1 unit**.
- **Publishing Capacity per API Key:**
  - At 10,000 units/day, standard projects can perform approximately **6 direct video uploads per day** under default quota.
  - *Engineering Strategy:* Rexora must support custom Google Cloud OAuth client credentials per workspace, allowing high-cadence agency workspaces to apply for direct quota extension (up to 1,000,000 units/day).

### 2.3 YouTube Shorts vs. Longform Constraints
- **YouTube Shorts Classification:**
  - Vertical aspect ratio: `9:16` (recommended resolution `1080 × 1920` px) or square `1:1`.
  - Duration: **60 seconds or less** (strictly enforced by YouTube algorithms).
  - Hashtag recommendation: `#Shorts` included in the title or description.
- **Character & Field Limits:**
  - **Video Title:** Max **100 characters** (UTF-8).
  - **Video Description:** Max **5,000 characters**.
  - **Tags:** Max **500 characters** total (comma-separated).
  - **Category ID:** Required integer (e.g., `22` for People & Blogs, `28` for Science & Technology).
  - **Privacy Status:** `private`, `unlisted`, or `public`.
  - **Made for Kids Flag:** Required boolean (`selfDeclaredMadeForKids: true/false`).
- **Media Container Specifications:**
  - Container format: `.mp4`, `.mov`, `.webm`.
  - Video Codec: H.264, HEVC, ProRes.
  - Audio Codec: AAC-LC, Stereo, 48kHz or 96kHz.
  - Max File Size: Up to **256 GB** or **12 hours** (for verified channels).

---

## 3. Instagram Graph API Specification

### 2.1 Official Endpoints & Documentation
- **Official Documentation:** `https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/content-publishing` [Verified: 2026-11]
- **API Base URL:** `https://graph.facebook.com/v21.0`
- **Account Requirement:** User must operate an **Instagram Professional Account** (Business or Creator) connected to a verified **Facebook Page**.
- **Required OAuth Scopes:**
  - `instagram_basic`
  - `instagram_content_publish`
  - `pages_show_list`
  - `pages_read_engagement`
  - `business_management`

### 2.2 Publishing Workflow & Rate Limits
- **Container-Based Asynchronous Publishing Workflow:**
  1. `POST /{ig-user-id}/media` (Creates media container; returns `{ "id": "CONTAINER_ID" }`).
  2. Poll status: `GET /{container-id}?fields=status_code` until status is `FINISHED` (or `ERROR`).
  3. `POST /{ig-user-id}/media_publish?creation_id={container-id}` (Publishes the media live).
- **Publishing Limits (Strict Anti-Spam Gate):**
  - **25 posts per rolling 24-hour period per Instagram Account** (includes Reels, single image, carousel, and video posts).
  - Stories publishing does not count against the 25-post limit, but carousel posts count as 1 post against the limit.

### 2.3 Post Types & Formatting Constraints

#### A. Instagram Reels (Video)
- **Aspect Ratio:** Strictly `9:16` (vertical). Video must not have letterbox bars.
- **Resolution:** Minimum `720p` (720 × 1280), recommended `1080 × 1920`.
- **Duration:** **3 seconds to 15 minutes** (via API; 90 seconds recommended for Reels feed discovery).
- **File Size:** Max **1 GB**.
- **Frame Rate:** 23 to 60 fps.
- **Audio:** AAC, 48kHz sampling rate, stereo.

#### B. Single Image Posts
- **Aspect Ratios:**
  - Square: `1:1` (recommended `1080 × 1080` px).
  - Portrait: `4:5` (recommended `1080 × 1350` px).
  - Landscape: `1.91:1` (recommended `1080 × 566` px).
- **File Formats:** JPEG, PNG. Max file size: **8 MB**.

#### C. Carousel Posts (Multi-Item)
- **Item Count:** Minimum **2 items**, Maximum **10 items** (mix of photos and videos).
- **Constraint:** All items within a single carousel must share the identical aspect ratio as the primary (first) item.

#### D. Caption & Text Constraints
- **Caption Length:** Max **2,200 characters** (UTF-8).
- **Hashtag Limit:** Max **30 hashtags** per post (including caption and first comment).
- **User Mentions:** Max **20 mentions** (`@username`) per caption.

---

## 4. Facebook Graph API v21.0 (Pages API) Specification

### 4.1 Official Endpoints & Documentation
- **Official Documentation:** `https://developers.facebook.com/docs/pages-api/posts` [Verified: 2026-11]
- **API Base URL:** `https://graph.facebook.com/v21.0`
- **Required OAuth Scopes:**
  - `pages_manage_posts`
  - `pages_read_engagement`
  - `pages_manage_engagement`
  - `pages_show_list`

### 4.2 Endpoints & Capabilities
- **Feed Publishing:** `POST /{page-id}/feed` (Text posts, link shares).
- **Photo Publishing:** `POST /{page-id}/photos` (Single image or multi-photo albums).
- **Video Publishing:** `POST /{page-id}/videos` (Direct binary or chunked upload for video/reels).
- **Token Model:** Page Access Token obtained via `GET /{page-id}?fields=access_token` using a User Long-Lived Token (never expires as long as user is Page Admin).

### 4.3 Constraints & Formatting Standards
- **Post Text:** Max **63,206 characters**.
- **Video Constraints:**
  - Aspect Ratios: `16:9` (landscape), `1:1` (square), `9:16` (vertical Reels).
  - Duration: Up to **240 minutes**.
  - File Size: Up to **10 GB** (using chunked upload session).
- **Rate Limits:**
  - Standard Business Use-Case (BUC) limit: **200 API calls per user per hour** multiplied by total active Page users.
  - Error code `368` (Temporarily blocked for spam) occurs if identical links or text are published across multiple Pages in under 60 seconds.

---

## 5. Unified Pre-Flight Validation Engine Matrix

This table defines the validation rules executed inside Rexora's `ContentStudioView` before enabling the "Schedule" or "Publish" actions:

| Validation Rule | YouTube Shorts | YouTube Long | Instagram Reels | Instagram Feed | Facebook Post |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Title Required** | Yes (max 100) | Yes (max 100) | No | No | No |
| **Primary Text / Caption** | Max 5,000 | Max 5,000 | Max 2,200 | Max 2,200 | Max 63,206 |
| **Hashtags Max** | Uncapped (500 chars) | Uncapped | Max 30 | Max 30 | Uncapped |
| **Media Required** | Video Only | Video Only | Video Only | Image or Video | Optional |
| **Aspect Ratio Gate** | Strictly `9:16` or `1:1`| Any (`16:9` ideal)| Strictly `9:16` | `1:1`, `4:5`, `1.91:1` | Any |
| **Max Duration** | ≤ 60 seconds | ≤ 12 hours | 3s – 15m | 3s – 60s | ≤ 240m |
| **Max File Size** | 256 GB | 256 GB | 1 GB | 8 MB (img) / 1GB | 10 GB |
| **24h Account Limit** | Quota-based | Quota-based | **25 posts / 24h** | **25 posts / 24h** | Rate-limit based |

---

## 6. Technical Dependencies & API Risks

1. **Token Invalidation on Password Change:**  
   - *Risk:* If a client changes their Instagram or Facebook password, Meta immediately revokes all issued Page Access Tokens without a webhook event.
   - *Mitigation:* Daily proactive token health check cron (`GET /debug_token`); UI warning pill in top navigation ("Instagram Token Expiring / Invalid") prompting one-click re-auth.
2. **Quota Exhaustion on YouTube:**  
   - *Risk:* Uploading multiple 4K videos in a day can exhaust the default 10,000 unit project quota (1,600 units per upload).
   - *Mitigation:* Allow workspaces to input custom Google Cloud Client credentials, distributing quota consumption across agency Google Cloud projects.
3. **Instagram Asynchronous Media Processing Lag:**  
   - *Risk:* Instagram video containers can take 30 to 180 seconds to transition from `IN_PROGRESS` to `FINISHED`.
   - *Mitigation:* Non-blocking asynchronous worker polling with exponential backoff and timeout thresholds (max 10 minutes) before flagging a post as `FAILED`.
