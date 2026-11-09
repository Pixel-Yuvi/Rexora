# REXORA — MASTER ACCEPTANCE CRITERIA SPECIFICATION
## Deterministic, Verifiable Quality Gates for Production Release

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Quality Standard  
**Governing Prompt:** Ground State Prompt 01  

---

## 1. Multi-Tenant Workspace & Role-Based Access Control (AC-WS)

- [ ] **AC-WS-01**: A user can create a workspace with a unique slug, name, timezone, and brand logo.
- [ ] **AC-WS-02**: Organization context switching occurs client-side in under **150 milliseconds** without requiring a full page refresh.
- [ ] **AC-WS-03**: 100% of public database tables implement PostgreSQL Row-Level Security (RLS) policies enforcing `workspace_id = current_setting('app.current_workspace_id')`.
- [ ] **AC-WS-04**: An authenticated user attempting to query data from a workspace they do not belong to receives an empty set or a `403 Forbidden` RFC 7807 problem details response.
- [ ] **AC-WS-05**: Role matrix enforces:
  - `Owner`: Full access + billing + workspace deletion.
  - `Admin`: Channel connect + team invite + direct publish + approval bypass.
  - `Editor`: Draft creation + calendar scheduling (requires approval if enforced) + asset upload.
  - `Client Viewer`: Read-only access to calendar, posts, and analytics; zero access to composer or workspace settings.

---

## 2. Channel Accounts & OAuth Credentials Security (AC-CH)

- [ ] **AC-CH-01**: OAuth 2.0 flow securely connects YouTube Channel, Instagram Professional Account, and Facebook Page.
- [ ] **AC-CH-02**: All sensitive access tokens and refresh tokens are encrypted at rest in PostgreSQL using `pgcrypto` AES-256 before disk writes.
- [ ] **AC-CH-03**: If an upstream social platform revokes access or a token expires, the account card immediately reflects an amber `Token Expired` status pill with a "Reconnect" action.
- [ ] **AC-CH-04**: Workspace owners can disconnect a channel, purging cached credentials while preserving historical post records for audit traceability.

---

## 3. Omnichannel Content Studio & Preview Engine (AC-ST)

- [ ] **AC-ST-01**: Users can select one, two, or all three supported networks (YouTube, Instagram, Facebook) for simultaneous creation.
- [ ] **AC-ST-02**: Pre-flight validation enforces platform constraints before enabling "Schedule":
  - YouTube: Title max 100 chars, description max 5,000 chars.
  - Instagram: Caption max 2,200 chars, max 30 hashtags.
  - Facebook: Post text max 63,206 chars.
- [ ] **AC-ST-03**: Live Device Simulator renders side-by-side mobile shell matching native platform typography, layout, icons, and action buttons for 9:16 vertical video and 1:1 / 4:5 image formats.
- [ ] **AC-ST-04**: AI Hook Copilot returns at least 3 distinct hook variations with tone configuration options.
- [ ] **AC-ST-05**: Media drag-and-drop initiates direct multipart upload to Supabase Storage with an animated progress bar and file validation.

---

## 4. Interactive Content Calendar & Drag-and-Drop (AC-CAL)

- [ ] **AC-CAL-01**: Calendar renders responsive Month, Week, and Day views with fluid transitions.
- [ ] **AC-CAL-02**: Dragging a post chip between calendar day cells updates the `scheduled_at` timestamp with optimistic UI updates.
- [ ] **AC-CAL-03**: If the background reschedule API fails, the post chip smoothly snaps back to its original cell with an error toast notification.
- [ ] **AC-CAL-04**: Calendar displays visual recommendation badges for peak audience activity slots ("★ Best Time: 18:30").
- [ ] **AC-CAL-05**: Post chips are color-coded by destination platform (Red dot YouTube, Magenta dot Instagram, Blue dot Facebook).

---

## 5. Publishing Queue & Contextual Detail Drawer (AC-QU)

- [ ] **AC-QU-01**: Tabular post list matches Reference 01 layout density (52px rows, checkboxes, thumbnails, channel badges, status pills).
- [ ] **AC-QU-02**: Clicking any row slides out the persistent **32% Contextual Detail Drawer** without unmounting or shifting the underlying table.
- [ ] **AC-QU-03**: Drawer displays post status, creator attribution, full caption copy, channel badges, scheduled time, and live performance metrics if published.
- [ ] **AC-QU-04**: Drawer contains full chronological audit trail of state changes and user edits.
- [ ] **AC-QU-05**: Drawer can be dismissed via `✕` button, `Escape` key, or backdrop click on mobile.

---

## 6. Unified Analytics Bento & Reporting (AC-AN)

- [ ] **AC-AN-01**: Bento KPI cards display Total Reach, Publishing Velocity, and Engagement Rate with 14-day sparklines.
- [ ] **AC-AN-02**: Interactive Recharts area chart visualizes audience growth across toggleable channel curves.
- [ ] **AC-AN-03**: Post performance leaderboard allows multi-column sorting by impressions, clicks, or engagement rate.
- [ ] **AC-AN-04**: "Export Report" produces a downloadable raw CSV dataset and a styled executive PDF presentation.

---

## 7. Media Vault & Cloud Storage (AC-MV)

- [ ] **AC-MV-01**: Backed by Supabase Storage S3-compatible buckets supporting images (up to 25MB) and videos (up to 500MB).
- [ ] **AC-MV-02**: Asset cards display thumbnail, file size, duration, and aspect ratio badge (`9:16`, `16:9`, `1:1`, `4:5`).
- [ ] **AC-MV-03**: "Insert into Composer" button transfers selected assets directly into the Content Studio without re-uploading.

---

## 8. Real-Time Pub/Sub & WebSockets (AC-RT)

- [ ] **AC-RT-01**: Status changes (`Scheduled` $\rightarrow$ `Publishing` $\rightarrow$ `Published`) propagate to all active workspace sessions in **under 250 milliseconds** via Supabase Realtime WebSocket channels.
- [ ] **AC-RT-02**: Top bar notification bell increments unread count in real time when new comments or approval requests arrive.

---

## 9. Non-Functional & Operational Standards (AC-NF)

- [ ] **AC-NF-01 (Performance)**: First Contentful Paint (FCP) < 600ms; client-side route transitions < **150ms**; p95 backend API response < **300ms**.
- [ ] **AC-NF-02 (Accessibility)**: Full compliance with **WCAG 2.2 Level AA** standards. All text/surface color pairings exceed 4.5:1 contrast. Full keyboard navigability with visible focus rings.
- [ ] **AC-NF-03 (Code Quality)**: TypeScript compilation succeeds with zero errors (`tsc --noEmit`). Zero console errors or unhandled promise rejections.
- [ ] **AC-NF-04 (Deployment)**: Production SPA builds cleanly with Vite and deploys to Netlify with single-page routing rewrites (`/* /index.html 200`).
