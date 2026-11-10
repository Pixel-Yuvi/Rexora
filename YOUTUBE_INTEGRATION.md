# Rexora YouTube Integration & Video Publishing Architecture

## 1. Overview & Protocol Scope

The Rexora YouTube integration provides enterprise-grade video scheduling, automated uploads, Shorts classification, and channel analytics reporting via the **Google Data API v3** and **YouTube Analytics API v2**.

All interactions are executed through OAuth 2.0 authorized bearer channels using fine-grained scopes:
- `https://www.googleapis.com/auth/youtube.upload` — Automated video ingestion and metadata setting.
- `https://www.googleapis.com/auth/youtube.readonly` — Video details, playlist info, and publication confirmation.
- `https://www.googleapis.com/auth/yt-analytics.readonly` — Daily analytics reporting (views, watch time, subscribers).

---

## 2. Resumable Video Upload Protocol

Standard single-request HTTP `POST` uploads fail unpredictably on large media files when network hiccups or TCP timeouts occur. Rexora implements Google's multi-step **Resumable Upload Protocol** for all video dispatches:

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Rexora Publishing Engine
    participant YouTube as Google Video Ingestion Server

    Note over Engine,YouTube: Step 1: Initialize Resumable Session
    Engine->>YouTube: POST /upload/youtube/v3/videos?uploadType=resumable<br/>Headers: X-Upload-Content-Type, X-Upload-Content-Length<br/>Body: Video Metadata (title, description, tags, privacy)
    YouTube-->>Engine: 200 OK (Location: https://upload.youtube.com/upload_id=xxx)

    Note over Engine,YouTube: Step 2: Stream Chunks (5MB - 256MB)
    Engine->>YouTube: PUT {Location}<br/>Headers: Content-Length, Content-Range: bytes 0-5242879/10485760<br/>Body: Binary Chunk 1
    YouTube-->>Engine: 308 Resume Incomplete (Range: bytes=0-5242879)

    Note over Engine,YouTube: Step 3: Stream Final Chunk
    Engine->>YouTube: PUT {Location}<br/>Headers: Content-Length, Content-Range: bytes 5242880-10485759/10485760<br/>Body: Binary Chunk 2
    YouTube-->>Engine: 200 OK (JSON: videoId, status: "uploaded")

    Note over Engine,YouTube: Network Interruption Recovery (If broken)
    Engine->>YouTube: PUT {Location}<br/>Headers: Content-Range: bytes */10485760
    YouTube-->>Engine: 308 Resume Incomplete (Range: bytes=0-5242879)
    Engine->>YouTube: Resumes transmission from byte 5242880
```

### Key Reliability Characteristics
- **Network Resilience:** If a TCP connection drops mid-upload, Rexora queries the upload session URI with `Content-Range: bytes */total_bytes`. YouTube replies with the exact byte offset successfully received, allowing transmission to resume without restarting the upload.
- **Backoff on Server 5xx:** Server-side Google transcoding delays (HTTP 500/503) trigger exponential backoff without destroying the resumable upload URI.

---

## 3. YouTube Shorts vs. Long-Form Video Detection

Rexora automatically inspects video metadata and aspect ratios before submitting payloads:

| Attribute | Standard YouTube Video | YouTube Shorts |
| :--- | :--- | :--- |
| **Aspect Ratio** | `16:9` (1920x1080, 3840x2160) | `9:16` (1080x1920) or `1:1` |
| **Duration Limit** | Up to 12 hours | $\le$ 60 seconds |
| **Hashtags Injected** | User defined | `#Shorts` appended automatically to title/description |
| **Default Player UI** | Standard widescreen player | Full-screen vertical swipe player |

When a post payload is flagged as a Short ($<60\text{s}$ duration with vertical aspect ratio), the connector automatically injects the `#Shorts` classification tag, ensuring immediate routing to YouTube's Shorts shelf.

---

## 4. Quota Cost Management & Optimization

The YouTube Data API v3 enforces a default project quota of **10,000 units per day** (resetting daily at 00:00 PST / 13:30 IST).

### API Operation Cost Breakdown
- `videos.insert` (Video Upload): **1,600 units**
- `videos.update` (Edit Metadata / Thumbnail): **50 units**
- `videos.list` (Confirm Video Status): **1 unit**
- `channels.list` (Channel Verification): **1 unit**
- `youtubeAnalytics.reports.query`: **0 units** (Separately metered on Google Cloud Console)

### Quota Preservation Strategies:
1. **Zero Redundant Status Polling:** Rather than polling `videos.list` every minute, Rexora relies on upload HTTP response payloads and schedules verification queries with exponential delays.
2. **Quota Exhaustion Safeguard:** If YouTube returns a `quotaExceeded` error, Rexora sets the post status to `RESCHEDULED` for the next quota window and alerts the workspace admin.

---

## 5. YouTube Analytics Ingestion

Rexora queries the YouTube Analytics API daily using rolling 30-day windows:
```typescript
const response = await youtubeAnalytics.reports.query({
  ids: `channel==${channelId}`,
  startDate: dateRange.startDate,
  endDate: dateRange.endDate,
  metrics: 'views,estimatedMinutesWatched,averageViewDuration,likes,comments,shares,subscribersGained',
  dimensions: 'day',
  sort: 'day',
});
```

These metrics are normalized into Rexora's standardized schema:
- `views` $\rightarrow$ `videoViews`
- `estimatedMinutesWatched / 60` $\rightarrow$ `watchTimeHours`
- `likes + comments + shares` $\rightarrow$ `engagements`
- `(engagements / views) * 100` $\rightarrow$ `engagementRate`
