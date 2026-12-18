# Phase 18 Context — Competitive Feature Integration (NEW)

## Slice 1: Scheduler Core (P0) — Locked Decisions

### 1. Queue Assignment Strategy
**Decision:** Common slot pool with per-channel filters
- Single unified queue; each post carries `channelIds[]` + `slotConstraints`
- Drag-drop from queue → calendar assigns to nearest matching slot across all selected channels
- Per-channel "best-time" heatmap overlays on calendar cells

### 2. Best-Time Data Source (v1)
**Decision:** Static benchmarks first → historical overlay in Slice 2
- v1: Hardcoded industry benchmarks (IG: 11am/7pm, LI: 8am/5pm, TW: 12pm/3pm, YT: 2pm/8pm) + timezone awareness
- Heatmap renders as subtle opacity overlay on calendar cells
- Slice 2 swaps in per-account engagement analytics (requires Supabase events table + nightly aggregation)

### 3. First Comment Platforms (v1)
**Decision:** IG + FB only
- Native Graph API support for first-comment
- LinkedIn/Twitter/X deferred to Slice 3 (requires separate API call + rate-limit handling)

### 4. Bulk CSV Timing
**Decision:** Defer to Slice 5
- Slice 1: Manual drag-drop + single-post "schedule at best time" button
- Slice 5: CSV import → auto-slot across queue + per-channel best-time

### 5. Default Calendar View
**Decision:** Week view
- Week shows 7-day density + drag targets visible
- Month as secondary toggle via AnimatedTabs (zero layout shift from `MotionPrimitives.tsx`)

---

## Luxury Motion Spec (Locked)
- **Entrance:** 900ms cubic-bezier(0.16, 1, 0.3, 1) stagger max 5 items @ 140ms
- **Drawer:** 260ms cubic-bezier(0.2, 0, 0, 1)
- **Magnetic:** 200ms spring(1, 80, 10) on hover
- **Tokens source:** `src/lib/motion-tokens.ts` + `design-system/tokens/motion.json` v2.0.0
- **Stack:** Anime.js v4 WAAPI (Framer Motion removed)

---

## Theme Default
- **Default:** `'luxury'` with `'champagne'` gradient
- **Cycle:** dark → luxury → amoled → light
- **CSS vars:** `src/styles/globals.css` `.luxury` block

---

## Existing Assets to Extend
- `src/features/calendar/CalendarPage.tsx` — month/week/day views, filters, basic drawer
- `src/features/content/ContentStudioPage.tsx` — per-channel overrides, device simulator
- `src/components/ui/MotionPrimitives.tsx` — Anime.js v4 AnimatedTabs (calendar view switcher)
- `src/components/ui/button.tsx` — magnetic hover variant