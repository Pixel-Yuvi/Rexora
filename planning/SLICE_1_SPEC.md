# Slice 1: Scheduler Core — SPEC.md

**Phase:** 18.1  
**Priority:** P0 (Table Stakes)  
**Status:** Draft — Pending Discuss Phase  
**Generated:** 2026-12-12  

---

## 1. Problem Statement

Rexora currently has a basic visual calendar (`CalendarPage.tsx`) with Month/Week/Day view toggles and a functional multi-platform composer (`ContentStudioPage.tsx`) with per-channel overrides. However, both lack the competitive table-stakes features found in all 10 analyzed competitors:

- **Drag-drop reschedule** — 10/10 competitors have this; Rexora has ❌
- **Queue/auto-slot scheduling** — 8/10 competitors have named queues or auto-schedule; Rexora has ❌
- **AI best-time recommendations** — 8/10 competitors provide heatmap/slot recommendations; Rexora has static hardcoded slots
- **First-comment scheduling** — 6/10 competitors; Rexora has first comment field but no scheduling
- **Bulk CSV scheduling** — 8/10 competitors (100–500 posts); Rexora has ❌

This slice closes the P0 scheduling gap while integrating Rexora's luxury motion system (900ms entrance, 140ms stagger, 260ms drawer, magnetic interactions).

---

## 2. Scope

### In Scope (Must Have)
1. **Visual Calendar with Drag-Drop**
   - Month / Week / List (Agenda) views with smooth view transitions
   - Drag-drop posts between date cells (desktop) and touch-reorder (mobile)
   - Per-channel color coding (YouTube=🔴, Instagram=🟣, Facebook=🔵) with legend
   - Unscheduled draft drawer (32% slide-over) with drag-to-calendar
   - Luxury motion: 900ms staggered entrance, 140ms/item stagger (max 5), 260ms drawer

2. **Multi-Platform Composer with Per-Channel Preview**
   - Single master draft → per-channel override tabs (already exists in ContentStudioPage)
   - Live device simulator synced to active preview tab (already exists)
   - Platform capability validation warnings (already exists)
   - **New:** Queue slot selector (auto-fill next available slot per channel)
   - **New:** Best-time heatmap overlay on calendar cells
   - **New:** First-comment scheduling for Instagram/Facebook/LinkedIn

3. **Queue / Auto-Slot Scheduling**
   - Per-channel posting queues with configurable time slots
   - "Add to Queue" button → auto-assigns next available slot
   - Queue settings modal: default slots per platform, timezone, skip weekends
   - Visual queue indicators on calendar (subtle dots on date cells)

4. **Luxury Motion Integration**
   - Calendar view entrance: 900ms cubic-bezier(0.16,1,0.3,1) with 140ms stagger
   - Drawer transitions: 260ms cubic-bezier(0.32,0.72,0,1)
   - Magnetic hover on calendar pills and queue buttons
   - Reduced-motion compliance via `prefers-reduced-motion`

### Out of Scope (Deferred to Later Slices)
- Recurring/evergreen posts (Slice 5)
- Bulk CSV scheduling (Slice 1 — listed but lower priority; implement if time permits)
- AI content generation (Slice 2)
- Unified inbox (Slice 3)
- Analytics dashboard (Slice 4)
- Approval workflows (Slice 5)

---

## 3. Technical Requirements

### 3.1 Calendar Component Architecture
- **Location:** `src/features/calendar/CalendarPage.tsx` (enhance existing)
- **State Management:** React Query for server state + local UI state for drag operations
- **Drag-Drop:** `@dnd-kit/core` + `@dnd-kit/sortable` (lightweight, accessible, works with Anime.js)
- **Date Handling:** `date-fns` + `date-fns-tz` for Asia/Kolkata timezone
- **Motion:** Anime.js v4 (WAAPI) via existing `useAnimeStagger` hook and `motion-tokens.ts`

### 3.2 Data Contracts

#### Calendar Post Pill (display)
```typescript
interface CalendarPostPill {
  id: string;
  postId: string;
  title: string;           // Truncated caption or "Untitled Post"
  platform: SocialPlatform;
  status: 'scheduled' | 'published' | 'draft' | 'failed';
  scheduledAt: string;     // ISO 8601 UTC
  channelHandle: string;   // @summitgear, @SummitHQ
  mediaType: 'image' | 'video' | 'carousel';
  queuePosition?: number;  // For queued posts
}
```

#### Queue Configuration
```typescript
interface QueueConfig {
  workspaceId: string;
  platform: SocialPlatform;
  channelId: string;
  defaultSlots: string[];  // ["09:00", "12:00", "18:00", "20:30"]
  timezone: string;        // Asia/Kolkata
  skipWeekends: boolean;
  excludeDates: string[];  // Holidays
}
```

#### Best-Time Recommendation
```typescript
interface BestTimeSlot {
  platform: SocialPlatform;
  dayOfWeek: number;       // 0-6
  hour: number;            // 0-23
  minute: number;          // 0-59
  confidence: number;      // 0-1 (based on historical engagement)
  source: 'historical' | 'industry_benchmark' | 'ai_predicted';
}
```

### 3.3 API Endpoints (Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/calendar/posts?workspaceId=&start=&end=&platform=` | Fetch posts for calendar range |
| PATCH | `/api/v1/posts/:id/reschedule` | Drag-drop reschedule (new `scheduledAt`) |
| GET | `/api/v1/calendar/queue-config?workspaceId=` | Get queue configs per channel |
| PATCH | `/api/v1/calendar/queue-config` | Update queue config |
| POST | `/api/v1/posts/:id/add-to-queue` | Auto-assign next queue slot |
| GET | `/api/v1/calendar/best-times?workspaceId=&platform=` | Get best-time recommendations |
| POST | `/api/v1/posts/:id/first-comment` | Schedule first comment |

### 3.4 Database Schema Additions

```sql
-- Queue configurations per channel
CREATE TABLE calendar_queue_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  channel_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  default_slots TIME[] NOT NULL DEFAULT ARRAY['09:00', '12:00', '18:00', '20:30'],
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  skip_weekends BOOLEAN NOT NULL DEFAULT false,
  exclude_dates DATE[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, channel_id)
);

-- Best-time recommendations (cached, refreshed daily)
CREATE TABLE best_time_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  hour INT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  minute INT NOT NULL CHECK (minute BETWEEN 0 AND 59),
  confidence NUMERIC(3,2) NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  source TEXT NOT NULL CHECK (source IN ('historical', 'industry_benchmark', 'ai_predicted')),
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, platform, day_of_week, hour, minute)
);

-- First comment scheduling
ALTER TABLE posts ADD COLUMN first_comment TEXT;
ALTER TABLE posts ADD COLUMN first_comment_scheduled_at TIMESTAMPTZ;
```

---

## 4. UI/UX Specification

### 4.1 Calendar View States

| State | Description | Visual |
|-------|-------------|--------|
| **Default** | Month view, current month, posts as colored pills | 7-col grid, pills with platform color dot |
| **Week View** | 7-day horizontal, hourly slots | Time-axis left, posts as horizontal bars |
| **List/Agenda** | Chronological vertical list | Grouped by date, expandable |
| **Dragging** | Ghost pill follows cursor, target cell highlights | `opacity: 0.6`, `scale: 1.05`, magnetic snap |
| **Drop Target** | Date cell pulses with platform color | `box-shadow: 0 0 0 2px var(--platform-color)` |
| **Empty Cell Hover** | Shows "+" icon, click to create | Subtle background highlight |
| **Queue Indicators** | Small dots below date number | 1-3 dots per configured slot time |

### 4.2 Motion Choreography (Per `motion-tokens.ts`)

| Interaction | Duration | Easing | Stagger |
|-------------|----------|--------|---------|
| Calendar view entrance | 900ms | cubic-bezier(0.16,1,0.3,1) | 140ms/item (max 5) |
| View toggle (Month↔Week) | 210ms | cubic-bezier(0.16,1,0.3,1) | — |
| Drawer open/close | 260ms | cubic-bezier(0.32,0.72,0,1) | — |
| Pill drag start | 120ms | cubic-bezier(0.16,1,0.3,1) | — |
| Pill drop snap | 180ms | cubic-bezier(0.23,1,0.32,1) | — |
| Queue dot pulse | 1620ms | inOutSine | — (loop) |
| Magnetic button hover | 130ms | outCubic | scale 1.03 |

### 4.3 Responsive Behavior

| Viewport | Calendar | Composer | Drawer |
|----------|----------|----------|--------|
| Desktop (≥1024px) | 7-col month grid + 32% drawer | Side-by-side (55/45) | 32% slide-over |
| Tablet (768-1023px) | 3-day view + 50% drawer | Stacked tabs | 50% slide-over |
| Mobile (<768px) | Vertical agenda list | Full-screen tabs | 90vh bottom sheet |

### 4.4 Accessibility (WCAG 2.2 AA)

- **Keyboard:** Arrow keys navigate calendar cells, `Enter`/`Space` to create post, `Escape` to cancel drag
- **Screen Reader:** `role="grid"` with `aria-label="Content calendar"`, date cells have `aria-selected`, pills have `aria-label="Post: {title}, {platform}, {date}"`
- **Drag-Drop:** `@dnd-kit` provides `KeyboardSensor` + `TouchSensor`; announce drop result via live region
- **Reduced Motion:** All animations disabled when `prefers-reduced-motion: reduce` (via `useReducedMotion` hook)
- **Contrast:** Platform color dots meet 3:1 against background; pill text meets 4.5:1

---

## 5. Acceptance Criteria (Falsifiable)

### AC-1: Visual Calendar with Drag-Drop
- [ ] Month/Week/List view toggle works with 210ms transition
- [ ] Click empty date cell → opens composer drawer pre-filled with that date/time
- [ ] Drag scheduled post pill to new date → PATCH `/posts/:id/reschedule` called, UI updates optimistically
- [ ] Drag from unscheduled draft drawer to calendar → creates scheduled post
- [ ] Touch drag works on mobile (agenda list reorder)
- [ ] 900ms staggered entrance on initial load (verified via Playwright trace)
- [ ] 140ms stagger between pills (max 5 visible simultaneously)

### AC-2: Multi-Platform Composer with Per-Channel Preview
- [ ] Master draft tab + per-platform override tabs (existing)
- [ ] Live device simulator updates when switching preview tabs (existing)
- [ ] **New:** "Add to Queue" button appears next to "Schedule Post"
- [ ] **New:** Clicking "Add to Queue" assigns next available slot per selected channels
- [ ] **New:** Best-time heatmap shows as subtle background gradient on calendar cells (0-100% opacity)
- [ ] **New:** First-comment field appears for Instagram/Facebook when selected

### AC-3: Queue / Auto-Slot Scheduling
- [ ] Queue settings modal accessible from calendar header
- [ ] Configure default slots per channel (time picker, multi-select)
- [ ] Queue indicators (dots) visible on calendar date cells
- [ ] "Add to Queue" respects skip-weekends and exclude-dates
- [ ] Queue config persists per workspace/channel

### AC-4: Luxury Motion Integration
- [ ] All motion values sourced from `LUXURY_MOTION` in `motion-tokens.ts`
- [ ] Anime.js v4 used for all animations (no Framer Motion)
- [ ] `prefers-reduced-motion` disables all non-essential motion
- [ ] Magnetic hover on calendar pills and primary buttons
- [ ] Particle field background on calendar (optional, performance budget)

### AC-5: Technical Quality Gates
- [ ] `npm run typecheck` → 0 errors
- [ ] `npm run lint` → 0 warnings
- [ ] `npm run build` → success
- [ ] Playwright tests: calendar drag-drop, view toggle, queue add, responsive
- [ ] Server tests: queue config CRUD, reschedule API, best-time endpoint

---

## 6. Dependencies

### New Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| `@dnd-kit/core` | ^6.1.0 | Accessible drag-drop primitives |
| `@dnd-kit/sortable` | ^8.0.0 | Sortable list/grid utilities |
| `@dnd-kit/utilities` | ^3.2.2 | CSS transform utilities |

### Existing Dependencies (Reused)
- `animejs` v4 (already in `package.json`)
- `date-fns` + `date-fns-tz` (already used)
- `react-query` / `@tanstack/react-query` (already used)
- `lucide-react` (already used)

---

## 7. Implementation Sequence (Waves)

### Wave 1: Calendar Core + Drag-Drop (Parallel)
- [ ] Install `@dnd-kit` packages
- [ ] Enhance `CalendarPage.tsx` with drag-drop grid
- [ ] Implement `useCalendarDragDrop` hook
- [ ] Add PATCH `/posts/:id/reschedule` API endpoint
- [ ] Write Playwright drag-drop test

### Wave 2: Queue System + Composer Integration (Parallel)
- [ ] Create `calendar_queue_configs` table + migration
- [ ] Build queue settings modal component
- [ ] Add "Add to Queue" button + logic in `ContentStudioPage.tsx`
- [ ] Implement GET/POST queue config APIs
- [ ] Add queue dot indicators on calendar cells

### Wave 3: Best-Time + First Comment (Sequential)
- [ ] Create `best_time_recommendations` table + migration
- [ ] Implement best-time heatmap overlay on calendar
- [ ] Add first-comment scheduling field + API
- [ ] Build daily cron to refresh best-time recommendations

### Wave 4: Luxury Motion Polish + Testing (Sequential)
- [ ] Apply motion tokens to all new components
- [ ] Verify reduced-motion compliance
- [ ] Run full Playwright suite + visual regression
- [ ] Run typecheck/lint/build
- [ ] Update documentation

---

## 8. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Drag-drop conflicts with scroll on mobile | High | Medium | Use `@dnd-kit` TouchSensor with `activationConstraint: { distance: 8 }` |
| Queue slot conflicts (double-booking) | Medium | High | Atomic DB claim with `FOR UPDATE SKIP LOCKED` on queue assignment |
| Motion performance on low-end devices | Medium | Medium | Respect `prefers-reduced-motion`; limit particle field to desktop |
| Timezone complexity (Asia/Kolkata + DST) | Low | High | Use `date-fns-tz` consistently; store all times UTC |
| API rate limits during bulk queue adds | Low | Medium | Batch queue assignments; debounce UI |

---

## 9. Verification Checklist (Pre-Ship)

- [ ] All ACs pass in local development
- [ ] Playwright: `e2e/calendar-drag-drop.spec.ts` (5 tests)
- [ ] Playwright: `e2e/calendar-queue.spec.ts` (4 tests)
- [ ] Playwright: `e2e/calendar-responsive.spec.ts` (3 tests)
- [ ] Playwright: `e2e/calendar-motion.spec.ts` (3 tests — entrance, stagger, reduced-motion)
- [ ] Server Jest: `calendar.test.ts` (queue config, reschedule, best-time)
- [ ] `npm run typecheck` → 0
- [ ] `npm run lint` → 0
- [ ] `npm run build` → success
- [ ] Visual regression: calendar month view matches luxury spec reference

---

## 10. Open Questions (To Resolve in Discuss Phase)

1. **Queue Assignment Strategy:** Should "Add to Queue" assign per-channel independently (each channel gets its own next slot) or find a common slot across all selected channels?
   - *Recommendation:* Per-channel independent (matches Buffer/Hootsuite/Publer behavior)

2. **Best-Time Data Source:** Initial implementation uses industry benchmarks (hardcoded). When to switch to historical engagement data?
   - *Recommendation:* Ship benchmarks first; add historical computation in Slice 2 (AI Engine)

3. **First Comment Platform Support:** Instagram + Facebook confirmed. LinkedIn?
   - *Recommendation:* Add LinkedIn if connector supports it; otherwise Instagram/Facebook only for v1

4. **Bulk CSV in Slice 1:** Implement now or defer to Slice 5?
   - *Recommendation:* Defer to Slice 5 (Content Categories/Evergreen) where it fits naturally

5. **Calendar View Default:** Month view or Week view as default?
   - *Recommendation:* Month view (matches Later, Buffer, Metricool defaults)

---

## 11. Definition of Done

Slice 1 is **DONE** when:
1. All Acceptance Criteria (Section 5) verified with evidence
2. All Verification Checklist items (Section 9) pass
3. Zero TypeScript/ESLint/build errors
4. Playwright visual regression matches luxury motion spec
5. SPEC.md → PLAN.md → EXECUTE → VERIFY → SHIP cycle complete
6. Changes committed atomically with conventional commit message

---

**Next Step:** Run `gsd-discuss-phase` to resolve open questions and generate `PLAN.md`.