# REXORA — Design Reference Audit

**Audit Date:** 2026-11-29  
**Brand Baseline:** Sovereign Dark Bento Grid (`#05090B` OLED base, `#23C7AD` Radiant Teal, `#14B88A` Growth Emerald, `#55A9DE` Telemetry Cyan, `#DC2626` Bull Mark Crimson)  
**Benchmarks Audited:** Existing `design-system/MASTER.md` + `PREVIEW.html`, **Buffer**, **FeedHive v2.0**, **Sprout Social**, **Ocoya**, **Metricool**, **Later**, **Mixpost** (MIT), **Jitter**, **Creatomate**, **Rive**.

---

## 1. Visual Benchmark Synthesis

1. **Identity Preservation:** Preserve Rexora's handcrafted Bull Horns R (`assets/branding/rexora-icon.svg`, `rexora-logo-horizontal.svg`), near-black canvas `#05090B`, deep teal surfaces (`#0A1415`, `#101E1F`), subtle `1px solid #1B3231` perimeter borders, and crisp Light Mode studio polarity (`#F4F8F7` / `#FFFFFF`) — consistent with Ocoya's OLED darkness and HyperFrames' border-over-shadow discipline (`DESIGN.md` §Shadows).
2. **Typography Precision:** Standardize `Plus Jakarta Sans` / `Inter` (`font-sans`) for crisp display hierarchy and `JetBrains Mono` (`font-mono`) with `tabular-nums` for telemetry numbers, schedules (`Asia/Kolkata`), and status tokens.
3. **Buffer Simplicity -> Composer & Queue:** Replace cluttered forms with a split-pane Composer (`Master Draft + Platform Override Tabs` inspired by Buffer & Mixpost `PostVersionsTab.vue`) paired with live `DevicePreviewSimulator` and explicit **Platform Capability Warnings** (e.g., YouTube requires video, Instagram max 2200 chars).
4. **Sprout Social Workflow -> Sticky Contextual Drawer & Approval Traceability:** Keep Rexora's `ContextualDrawer` right-side inspection pattern while upgrading status badges (`DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `SCHEDULED`, `PUBLISHING`, `PUBLISHED`, `FAILED`) and inline audit timestamps.
5. **Later Visual Planning -> Interactive Multi-Month Calendar & Media Bridge:** Replace the static hardcoded `November 2026` grid in `CalendarPage.tsx` with dynamic real-month/week/list date math (modeled cleanly after MIT `CalendarMonth.vue`), working month steppers (`<`, `Today`, `>`), channel/status filters, click-to-schedule, and drag-and-drop date rescheduling.
6. **Metricool Analytics -> Truthful Data Provenance:** Preserve clean Recharts area/bar visualizations and network deep-dive tabs, while adding an explicit **Data Source Banner** (`Demo Store` vs `Live Workspace Data` vs `Provider Sync Unavailable`) so simulated numbers are never disguised as live provider telemetry.
7. **Rive + Creatomate + Bang Motion -> Modular Creative Studio:** Add `Creative Studio` under Assets navigation (`Studio -> Brand Templates -> Live Preview -> Send to Media Library / Schedule Post`) in Sovereign Dark Bento chrome.
