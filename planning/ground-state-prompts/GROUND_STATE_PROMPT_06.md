# REXORA — GROUND STATE PROMPT 06
## Complete Interactive Frontend Implementation, Bento Analytics, Multi-Network Composer and Views

---

### 1. Objective
Implement the complete suite of interactive application views inside `client/src/pages/` and `client/src/components/`. Build the Bento Analytics Dashboard, the Multi-Network Post Composer with live previews (YouTube, Instagram, Facebook), the Visual Publishing Calendar, the High-Density Posts Table with filtering and bulk actions, the Media Vault asset gallery, and the Workspace Team & Settings interfaces. Integrate a realistic mock data service to enable 100% interactive testing before backend integration.

---

### 2. Context
A world-class dashboard cannot feel like a static wireframe. Every button, tab, drawer, filter, and modal must respond with immediate interactive feedback. By implementing the complete UI state layer with comprehensive mock data, frontend interactions, responsive behaviors, and state edge cases can be thoroughly evaluated and tested prior to connecting Express and Supabase backends.

---

### 3. Relevant Skills
- `react-best-practices` (Optimizing component rerenders, form state, and memoization)
- `ui-ux-pro-max` (Bento card layouts, data visualization standards, and micro-interactions)
- `web-design-guidelines` (Interactive states, form validation feedback, and empty states)

---

### 4. Implementation Instructions
1. **Executive Bento Analytics Dashboard (`DashboardPage.tsx`):**
   - 4-card KPI metric row: Total Reach, Engagement Rate, Follower Growth, Scheduled Queue (with delta badges, e.g. `+14.2%`).
   - Cross-network performance area chart using Recharts (smooth curves, custom dark tooltip, gradient fill with cyan/emerald).
   - Platform distribution donut chart (YouTube vs IG vs FB split).
   - "Upcoming Next" scheduled post cards with quick-publish/edit triggers.
   - Recent activity feed widget with user avatars and timestamp tags.
2. **Multi-Network Post Composer (`ComposeModal.tsx` / `ComposePage.tsx`):**
   - Platform selector chips (toggle YouTube, Instagram, Facebook simultaneously or independently).
   - Dynamic character counter with network-specific limits (YouTube description 5000, IG caption 2200, FB post 63206).
   - Live Device Preview pane: Accurate mock rendering of an Instagram Feed post, YouTube Short, or Facebook Feed update as the user types.
   - Media attachment uploader with image/video preview and aspect ratio tagging (16:9 landscape, 9:16 vertical, 1:1 square).
   - Date & time picker for scheduling, with instant time-zone indicator.
   - Save Draft, Schedule Post, and Post Now action buttons with loading states.
3. **Visual Publishing Calendar (`CalendarPage.tsx`):**
   - Month, Week, and Day toggle views.
   - Render post cards inside calendar cells with platform icon, status pill, thumbnail preview, and scheduled time.
   - Quick-click on empty time slot to open composer pre-filled with that date.
   - Filter by social network and post status.
4. **High-Density Posts Table (`PostsPage.tsx`):**
   - Status tabs: All, Scheduled, Drafts, In Review, Published, Failed.
   - Full search bar with instant client-side debounced text filtering.
   - Column sorting (Date, Network, Status, Engagement).
   - Bulk selection checkbox header with batch delete/reschedule actions.
   - Row action menu (Edit, Reschedule, Duplicate, Delete, View on Platform).
5. **Media Vault Gallery (`MediaPage.tsx`):**
   - Grid layout of uploaded images and videos with hover actions.
   - File details drawer (file size, resolution, upload date, usage in posts).
   - Filter by media type (Video, Image) and search by filename/tag.
6. **Workspace Management (`TeamPage.tsx`, `SettingsPage.tsx`):**
   - Member list with role dropdowns (`Owner`, `Admin`, `Creator`, `Viewer`).
   - "Invite Member" modal with email input and role selector.
   - Connected accounts panel showing active/expired tokens for YouTube, IG, FB.
7. **Mock Data Layer (`client/src/mocks/`):**
   - Complete, realistic mock data generation covering 50+ posts, 4 workspaces, 6 team members, and 90 days of analytics metrics.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 05.
- Client scaffolding and Tailwind dark mode theme verified.
- Recharts and Lucide icons installed in `client/`.

---

### 6. Deliverables
1. Complete, functional page components in `client/src/pages/`.
2. Interactive component library in `client/src/components/` (Composer, Calendar, Tables, Bento).
3. Live platform preview components for YouTube, Instagram, and Facebook.
4. Comprehensive mock data fixtures in `client/src/mocks/`.
5. Error boundary and empty state components for all views.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] Dashboard renders all Bento cards and Recharts visualizations cleanly without layout shifts.
- [ ] Post composer dynamically updates character counts and device preview in real time.
- [ ] Calendar view accurately maps posts to days and allows view switching (Month/Week/Day).
- [ ] Posts table supports filtering, sorting, tab switching, and bulk selection.
- [ ] Zero console errors or unhandled exceptions when navigating between all application screens.
- [ ] `npm run build` succeeds with zero errors.

---

### 8. Verification Commands
```bash
# 1. Verify build passes with all interactive pages
cd client
npm run build

# 2. Verify all page files exist and are non-empty
Test-Path src\pages\DashboardPage.tsx
Test-Path src\pages\CalendarPage.tsx
Test-Path src\pages\PostsPage.tsx
Test-Path src\pages\ComposePage.tsx
Test-Path src\pages\AnalyticsPage.tsx
Test-Path src\pages\MediaPage.tsx
Test-Path src\pages\TeamPage.tsx
Test-Path src\pages\SettingsPage.tsx
```

---

### 9. Expected Test Evidence
- Successful `npm run build` output producing bundle chunks for all routes.
- Component test or visual verification showing working state changes across all views.

---

### 10. Failure Conditions
- Incomplete placeholder pages or stubbed "Coming Soon" components.
- Broken responsive behavior on mobile or tablet screen sizes.
- Unhandled empty states when data arrays are empty.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(client): implement interactive dashboard, composer, calendar, posts table and media vault`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 07.
