# REXORA — UX STATE MATRIX & COMPONENT STATE CONTRACT
## Standardized State Definitions, Skeleton Shimmer Patterns, Empty State Fallbacks, and Error Recovery Across All 30 Screens

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Ten Universal UI State Definitions

Rexora defines 10 deterministic states that govern every view, card, table, and interactive widget:

| State | Definition | Visual Presentation | Interaction Contract |
| :--- | :--- | :--- | :--- |
| **1. Idle** | Default quiescent state with hydrated data. | Normal surface opacity, sharp text, crisp badges. | Fully interactive; hover and click states active. |
| **2. Loading** | Initial asynchronous data fetching in flight. | Geometry-matched skeleton placeholders with linear shimmer wave (`#101E1F` $\leftrightarrow$ `#1B3231`). | Interactive controls locked; prevent layout shifts. |
| **3. Success** | Completion of user action or API mutation. | Green accent confirmation `#14B88A`, checkmark icon, or toast confirmation. | Visual feedback persists 3000ms before returning to Idle. |
| **4. Empty** | Zero data records returned for query. | Contextual illustration/icon, clear explanation, prominent primary call-to-action button. | Directs user toward creating first entity; no dead ends. |
| **5. Error** | Network failure, API rejection, or validation error. | RFC 7807 alert banner with red accent `#DC2626`, actionable message, "Retry" button. | Preserves user input; allows rapid recovery without page reload. |
| **6. Disabled** | Action forbidden by RBAC or form incompleteness. | 50% opacity, `cursor: not-allowed`, no hover highlight. | Hovering displays tooltip explaining why action is locked. |
| **7. Pending** | In-flight background mutation or async job. | Pulsing button state, inline spinner, progress bar. | Prevents double-submission; idempotent locking. |
| **8. Unauthorized** | User role lacks permission to view resource. | Centered lock graphic, 403 Forbidden title, "Return to Dashboard" button. | Blocks restricted view without exposing private metadata. |
| **9. Offline** | Browser loses network connectivity. | Top banner: *"Offline mode. Showing cached data. Writes queued."* with amber background. | Enables read-only cache; queues optimistic updates. |
| **10. Reconnecting** | Realtime WebSocket dropped and attempting reconnect. | Subtle pulsing yellow badge in header status area: *"Reconnecting to live feed..."*. | Automatically recovers when network restores; re-fetches deltas. |

---

## 2. Complete State Matrix: All 30 Application Screens

| # | Screen Name | Empty State Trigger & Presentation | Skeleton Loading Pattern | Error Recovery Strategy |
| :-: | :--- | :--- | :--- | :--- |
| **01** | **Login** | Form inputs blank with formatting placeholders | Shimmer over OAuth buttons and submit button | Red alert banner; preserves entered email; focuses password |
| **02** | **Registration** | Form inputs blank with complexity indicators | Shimmer over registration form card | Inline input errors; highlights failing fields |
| **03** | **Password Recovery** | Blank email input field | Shimmer button and card header | Generic confirmation prevents email enumeration; retry button |
| **04** | **Email Verification** | 6 blank digit boxes awaiting user input | Pulsing badge while verifying token | *"Code expired"* banner with 1-click "Resend Email" button |
| **05** | **Workspace Onboarding** | Default suggested workspace name | Stepper bar shimmer during creation | Inline slug collision alert; suggests alternative slugs |
| **06** | **Overview** | "Getting Started Checklist" with progress bar | 4 Bento skeleton cards + table skeleton | Top dashboard alert banner with "Retry Sync" action |
| **07** | **Analytics** | *"No analytics data available for selected range"* | Shimmering area graph & donut container | Inline chart error box with "Retry Loading Telemetry" |
| **08** | **Connected Accounts** | Empty channel card with "+ Connect First Channel" | 3 skeleton channel cards with avatar rings | Red badge on failing card with "Reconnect OAuth" trigger |
| **09** | **Account Details** | N/A (valid ID required) | Banner skeleton + scope list placeholders | Alert banner showing platform error code (e.g. Meta 401) |
| **10** | **Content Studio** | Blank editor with prompt: *"What's on your mind?"* | Studio shell with shimmer caption field | Draft auto-saved locally in IndexedDB if API fails |
| **11** | **Post Editor** | N/A (valid post ID required) | Full-width multi-tab editor skeleton | Modal alert if post was locked by publishing worker |
| **12** | **Content Preview** | Smartphone mockup with placeholder card | Wireframe smartphone silhouette with spinner | Fallback generic card if native platform preview fails |
| **13** | **Content Calendar** | Empty calendar date cells with "+ Add Post" prompt | 7x5 calendar grid skeleton with date blocks | Spring-back animation if drag-and-drop reschedule fails |
| **14** | **Scheduled Post Details**| N/A (valid post ID required) | Slide-over drawer skeleton with content blocks | Warning badge if post failed scheduled dispatch |
| **15** | **Draft Management** | *"No drafts found. Click + to create a draft"* | 5 table skeleton rows with thumbnail boxes | Red toast notification on failed deletion; row restored |
| **16** | **Approval Queue** | Celebration graphic: *"All caught up! Zero pending"* | Shimmering approval card list | Rejection requires non-empty feedback string |
| **17** | **Media Library** | Upload dropzone: *"Your media vault is empty"* | 4x3 thumbnail grid with pulsing gray blocks | Toast warning if file upload exceeds quota or size limit |
| **18** | **Media Details** | N/A (valid media ID required) | High-res player placeholder with spinner | Error message if cloud storage asset missing/deleted |
| **19** | **Team Management** | N/A (Owner always present) | Table rows skeleton with circular avatar rings | Role change confirmation error if demoting sole owner |
| **20** | **Invitation Management** | *"No pending invitations. All members joined"* | 3 skeleton invite rows | Re-invite button resets 7-day token expiration |
| **21** | **Team Chat** | Greeting: *"Welcome to #channel! Start chatting"* | Alternating left/right skeleton message bubbles | Red exclamation on failed message with "Click to Retry" |
| **22** | **Channel Details** | *"No files shared in this channel yet"* | Drawer skeleton with member avatars list | Prevent archiving default `#general` channel |
| **23** | **Tasks** | Column dashed box: *"No tasks in this column"* | 4 Kanban column skeletons with cards | Drag-and-drop re-verifies column state on drop failure |
| **24** | **Notifications** | *"You're all caught up! No notifications"* | Notification list skeleton with icon dots | Toast error if "Mark All as Read" API request fails |
| **25** | **Activity Log** | *"No activity recorded for the selected filter"* | Timeline skeleton with vertical guide line | Inline error banner if audit log query times out |
| **26** | **Reports** | *"No reports generated yet. Click Generate Report"* | 2 report card skeletons with download bars | Toast alert if report generation job fails in background |
| **27** | **Workspace Settings** | Prefilled with active database configuration | Settings form skeleton with tab navigation | Destructive modal requires typing confirmation word |
| **28** | **User Profile** | Prefilled with active user session details | Centered profile form skeleton with avatar | Red alert if avatar image upload exceeds 5MB |
| **29** | **Security Settings** | 2FA status shows "Disabled" with setup button | Shimmering security card rows | Inline error: *"Current password incorrect"* |
| **30** | **Integration Settings** | Integrations list shows "Not Connected" badges | Integration card skeletons with toggle pills | Error log popup on webhook test payload delivery failure |
