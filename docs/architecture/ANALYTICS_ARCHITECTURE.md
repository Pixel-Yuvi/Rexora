# Rexora Unified Analytics Architecture

## 1. System Vision & Data Pipeline

Social media managers often spend hours reconciling disparate metrics across YouTube Studio, Instagram Professional Dashboard, and Meta Business Suite. Each network reports metrics under different naming conventions, aggregation periods, and definitions (e.g. YouTube "Views" vs. Meta "3-Second Video Plays" vs. Instagram "Reel Plays").

Rexora's **Unified Analytics Engine** continuously ingests, normalizes, aggregates, and stores multi-channel metrics into a consolidated time-series repository.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DATA INGESTION PIPELINE                         │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  1. Ingestion Adapters:                                                │
│     ├── YouTubeConnector.fetchMetrics()                                │
│     ├── InstagramConnector.fetchMetrics()                              │
│     └── FacebookConnector.fetchMetrics()                               │
│                                                                        │
│  2. Normalization & Transformation Pipeline (analyticsAggregator.ts): │
│     ├── Cross-network schema alignment (Impressions, Reach, ER)       │
│     ├── Timezone normalization to UTC & Asia/Kolkata                   │
│     └── Ratio calculations (Engagement Rate, Click-Through Rate)       │
│                                                                        │
│  3. Time-Series Persistence Layer (analytics_snapshots table):         │
│     ├── Daily account snapshots                                        │
│     └── Post-level performance records                                 │
│                                                                        │
│  4. Aggregation & Serving Layer:                                       │
│     ├── Rolling window aggregations (7d, 30d, 90d)                     │
│     ├── Top performing post leaderboards                               │
│     └── Cross-channel performance breakdown charts                     │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Daily Snapshot Storage: `analytics_snapshots`

To allow instant dashboard rendering without waiting for external API round-trips, daily normalized metrics are stored in PostgreSQL:

```sql
CREATE TABLE analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  channel_account_id UUID NOT NULL REFERENCES channel_accounts(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  snapshot_date DATE NOT NULL,
  impressions BIGINT NOT NULL DEFAULT 0,
  reach BIGINT NOT NULL DEFAULT 0,
  engagements BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  video_views BIGINT NOT NULL DEFAULT 0,
  watch_time_hours NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shares BIGINT NOT NULL DEFAULT 0,
  comments BIGINT NOT NULL DEFAULT 0,
  saves BIGINT NOT NULL DEFAULT 0,
  engagement_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_channel_date_snapshot UNIQUE (channel_account_id, snapshot_date)
);

CREATE INDEX idx_analytics_workspace_date ON analytics_snapshots(workspace_id, snapshot_date DESC);
CREATE INDEX idx_analytics_platform_date ON analytics_snapshots(platform, snapshot_date DESC);
```

---

## 3. Rolling Window Aggregations (7d, 30d, 90d)

When a dashboard requests metrics for a given date range $[t_{\text{start}}, t_{\text{end}}]$, Rexora computes aggregate sums and weighted averages:

$$\text{Total Engagements} = \sum_{t=t_{\text{start}}}^{t_{\text{end}}} \text{engagements}_t$$

$$\text{Aggregated Engagement Rate} = \frac{\sum_{t} \text{engagements}_t}{\sum_{t} \text{impressions}_t} \times 100$$

If $\sum \text{impressions}_t = 0$, the engine falls back to $\text{reach}$ or sets the rate to $0.00\%$.

### Time-Series Grouping
For trend line rendering in the Overview and Analytics views, data points are bucketed into daily intervals:
```json
{
  "date": "2026-11-09",
  "totalImpressions": 184200,
  "totalReach": 142100,
  "totalEngagements": 12840,
  "byPlatform": {
    "youtube": { "impressions": 94000, "engagements": 7100 },
    "instagram": { "impressions": 61200, "engagements": 4320 },
    "facebook": { "impressions": 29000, "engagements": 1420 }
  }
}
```

---

## 4. Top Performing Post Leaderboard

The leaderboard ranks published posts across all connected networks to highlight top content.
The ranking algorithm balances raw volume and engagement efficiency:

$$\text{Score} = (\text{Engagements} \times 0.6) + (\text{Reach} \times 0.2) + (\text{Shares} \times 10 \times 0.2)$$

### Leaderboard API: `GET /api/v1/analytics/leaderboard`
- **Query Parameters:** `limit` (default: 5), `sortBy` (`engagements` | `reach` | `engagement_rate`).
- **Response:**
```json
[
  {
    "id": "post-789",
    "title": "Rexora Product Reveal Video",
    "platform": "youtube",
    "publishedAt": "2026-11-05T10:00:00Z",
    "impressions": 48200,
    "reach": 39100,
    "engagements": 4120,
    "engagementRate": 8.55,
    "videoViews": 32100,
    "thumbnailUrl": "https://img.youtube.com/vi/abc/hqdefault.jpg"
  }
]
```
