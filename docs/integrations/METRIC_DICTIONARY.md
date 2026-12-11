# Rexora Metric Dictionary & Cross-Platform Normalization Standards

## 1. Overview

Rexora standardizes social media metrics across YouTube, Instagram, and Facebook into a single source of truth. This dictionary defines each core metric, its calculation formula, underlying platform fields, and aggregation rules.

---

## 2. Core Metrics Definition & Formula Matrix

### 1. Impressions
- **Definition:** The total number of times content entered a user's screen or feed, including multiple views by the same person.
- **YouTube Source:** Video impressions (Analytics API `views` used when impression data is unmetered).
- **Instagram Source:** `insights.impressions`.
- **Facebook Source:** `page_impressions` or post-level `post_impressions`.
- **Formula:** $\sum \text{Impressions}$

### 2. Reach
- **Definition:** The unique number of distinct user accounts who saw the content at least once.
- **YouTube Source:** Unique Viewers.
- **Instagram Source:** `insights.reach`.
- **Facebook Source:** `page_impressions_unique` or post-level `post_impressions_unique`.
- **Formula:** $\text{Unique Accounts}$ (deduplicated across platforms per account).

### 3. Engagements
- **Definition:** Total interactions indicating user participation, including likes, reactions, comments, shares, saves, and link clicks.
- **Formula:**
$$\text{Engagements} = \text{Likes} + \text{Comments} + \text{Shares} + \text{Saves} + \text{Clicks}$$

### 4. Engagement Rate (ER)
- **Definition:** Percentage of the audience that engaged with the published content.
- **Standard Formula (Impression-based):**
$$\text{ER}_{\text{imp}} = \left(\frac{\text{Engagements}}{\text{Impressions}}\right) \times 100$$
- **Reach-based Formula (Used for Instagram when Impressions unavailable):**
$$\text{ER}_{\text{reach}} = \left(\frac{\text{Engagements}}{\text{Reach}}\right) \times 100$$

### 5. Clicks
- **Definition:** Number of times users clicked on embedded links, bio links, or calls-to-action.
- **YouTube Source:** Card clicks, end-screen clicks, description link clicks.
- **Instagram Source:** Website clicks, profile CTA clicks (`website_clicks`).
- **Facebook Source:** `post_clicks`.

### 6. Video Views
- **Definition:** The number of times videos were played according to each platform's standard threshold.
- **YouTube Threshold:** User-initiated playback ($\ge$ 30 seconds or full video).
- **Instagram Threshold:** $\ge$ 3 seconds playback (Reel plays or Feed video plays).
- **Facebook Threshold:** $\ge$ 3 seconds continuous video playback (`post_video_views`).

### 7. Watch Time (Hours)
- **Definition:** Cumulative duration of video viewed by the audience across all sessions.
- **YouTube Source:** `estimatedMinutesWatched / 60`.
- **Instagram Source:** `video_view_time` (converted from milliseconds).
- **Facebook Source:** `total_video_view_time` (converted from milliseconds).
- **Formula:** $\frac{\text{Total Milliseconds or Minutes}}{3,600 \text{ or } 60}$

### 8. Shares / Reposts
- **Definition:** Number of times content was distributed by users to their own feed, stories, or external messaging apps.
- **YouTube Source:** `shares`.
- **Instagram Source:** `shares` (Reel reshares & Direct message shares).
- **Facebook Source:** `shares` or post-level `post_reactions_share`.

### 9. Comments
- **Definition:** Direct textual feedback left on the post or video.
- **YouTube Source:** `comments`.
- **Instagram Source:** `comments`.
- **Facebook Source:** `comments`.

### 10. Saves / Bookmarks
- **Definition:** High-intent bookmarking where users save content to private collections for later viewing.
- **YouTube Source:** "Add to Playlist" / "Watch Later".
- **Instagram Source:** `saved`.
- **Facebook Source:** Page/post saves (`post_activity_save`).

---

## 3. Cross-Platform Schema Normalization Table

| Canonical Rexora Metric | DataType | YouTube Data API v3 / Analytics | Instagram Graph API v21 | Facebook Graph API v21 |
| :--- | :--- | :--- | :--- | :--- |
| `impressions` | `BIGINT` | `views` (or `impressions`) | `insights.impressions` | `page_impressions` |
| `reach` | `BIGINT` | `uniqueViewers` | `insights.reach` | `page_impressions_unique` |
| `engagements` | `BIGINT` | `likes + comments + shares` | `likes + comments + shares + saved` | `page_engaged_users` |
| `engagementRate` | `NUMERIC(5,2)` | `(engagements / views) * 100` | `(engagements / reach) * 100` | `(engagements / impressions) * 100`|
| `clicks` | `BIGINT` | `cardClicks + annotationClicks` | `website_clicks` | `post_clicks` |
| `videoViews` | `BIGINT` | `views` | `video_views` / `plays` | `page_video_views` |
| `watchTimeHours` | `NUMERIC(10,2)`| `estimatedMinutesWatched / 60` | `total_time_watched / 3600` | `total_video_view_time / 3600` |
| `shares` | `BIGINT` | `shares` | `shares` | `shares.count` |
| `comments` | `BIGINT` | `comments` | `comments` | `comments.summary.total_count` |
| `saves` | `BIGINT` | `playlistAdds` | `saved` | `post_activity_save` |
