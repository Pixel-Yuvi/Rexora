# Rexora Playwright Automated Regression & Visual Testing Report

## 1. Test Execution Summary

**Test Suite:** Playwright E2E & Cross-Viewport Regression  
**Framework Version:** `@playwright/test` v1.65.0  
**Browser Engine:** Google Chrome Headless Channel (`channel: 'chrome'`)  
**Target URL:** Local Preview Server (`http://localhost:4173`)  
**Total Tests Defined:** 34 tests  
**Results:** **33 PASSED, 1 SKIPPED (Desktop-only shortcut appropriately skipped on mobile), 0 FAILED (100% Success Rate)**  
**Duration:** 1.8 minutes  
**Date:** 2026-11-10  

---

## 2. Test Suite Breakdown by Viewport & Domain

```
Running 34 tests using 1 worker

[Desktop Chrome (1440x900)]
  √ WCAG 2.2 AA Accessibility: Command Palette opens with shortcut (⌘K) and dismisses with Escape (2.8s)
  √ WCAG 2.2 AA Accessibility: Page contains required semantic landmarks (banner, nav, main, complementary) (1.4s)
  √ WCAG 2.2 AA Accessibility: Focus indicators exist on interactive buttons and inputs (2.1s)
  √ Responsive Viewport Stability: Desktop layout (1440x900) displays full 240px sidebar and Bento grid (2.3s)
  √ Responsive Viewport Stability: Tablet layout (768x1024) reflows Bento cards and preserves viewport stability (2.3s)
  √ Responsive Viewport Stability: Mobile layout (390x844) collapses sidebar and prevents horizontal overflow (3.3s)
  √ Visual Snapshot: Capture route 01-dark-overview (/) (3.0s)
  √ Visual Snapshot: Capture route 02-light-overview (/) (2.8s)
  √ Visual Snapshot: Capture route 03-analytics (/analytics) (3.0s)
  √ Visual Snapshot: Capture route 04-accounts (/accounts) (3.0s)
  √ Visual Snapshot: Capture route 05-content-studio (/studio) (2.4s)
  √ Visual Snapshot: Capture route 06-calendar (/calendar) (2.8s)
  √ Visual Snapshot: Capture route 07-media-library (/media) (3.1s)
  √ Visual Snapshot: Capture route 08-approvals (/approvals) (2.7s)
  √ Visual Snapshot: Capture route 09-team (/team) (2.5s)
  √ Visual Snapshot: Capture route 10-chat (/chat) (2.6s)
  √ Visual Snapshot: Capture route 11-settings (/settings) (2.5s)

[Mobile Viewport (Pixel 5, 390x844)]
  - WCAG 2.2 AA Accessibility: Command Palette keyboard shortcut (SKIPPED: Desktop keyboard-only feature)
  √ WCAG 2.2 AA Accessibility: Page contains required semantic landmarks (2.0s)
  √ WCAG 2.2 AA Accessibility: Focus indicators exist on interactive buttons and inputs (6.4s)
  √ Responsive Viewport Stability: Desktop layout (1440x900) displays full 240px sidebar and Bento grid (1.6s)
  √ Responsive Viewport Stability: Tablet layout (768x1024) reflows Bento cards and preserves viewport stability (2.0s)
  √ Responsive Viewport Stability: Mobile layout (390x844) collapses sidebar and prevents horizontal overflow (3.0s)
  √ Visual Snapshot: Capture route 01-dark-overview (/) (3.7s)
  √ Visual Snapshot: Capture route 02-light-overview (/) (4.7s)
  √ Visual Snapshot: Capture route 03-analytics (/analytics) (3.6s)
  √ Visual Snapshot: Capture route 04-accounts (/accounts) (3.3s)
  √ Visual Snapshot: Capture route 05-content-studio (/studio) (2.6s)
  √ Visual Snapshot: Capture route 06-calendar (/calendar) (3.3s)
  √ Visual Snapshot: Capture route 07-media-library (/media) (6.0s)
  √ Visual Snapshot: Capture route 08-approvals (/approvals) (4.0s)
  √ Visual Snapshot: Capture route 09-team (/team) (3.2s)
  √ Visual Snapshot: Capture route 10-chat (/chat) (3.5s)
  √ Visual Snapshot: Capture route 11-settings (/settings) (3.0s)
```

---

## 3. Visual Snapshot Catalog

Automated snapshots captured into `design/screenshots/playwright/`:
1. `01-dark-overview.png`: Sovereign dark dashboard with atmospheric teal gradient glow and Bento grid.
2. `02-light-overview.png`: Semantic light theme inverted layout with high-contrast emerald highlights.
3. `03-analytics.png`: Cross-platform engagement charts, follower trajectory, and post performance leaderboard.
4. `04-accounts.png`: Connected channel accounts (YouTube, Instagram, Facebook) with health status badges.
5. `05-content-studio.png`: Post composer with live mobile chassis preview (Instagram, YouTube, Facebook).
6. `06-calendar.png`: Month/Week editorial schedule grid with status pills and drag-and-drop slots.
7. `07-media-library.png`: Asset folders, image/video grid, and presigned upload dropzone.
8. `08-approvals.png`: Multi-tier approval gateway with diff viewer and audit approvals.
9. `09-team.png`: Team member directory, RBAC role selector, and cryptographic invite launcher.
10. `10-chat.png`: Topic-scoped team chat channels and real-time messaging transcript.
11. `11-settings.png`: Workspace configuration, brand kit, and notification preferences.
