# Rexora — Google Stitch V2 Design Report

**Date:** 2026-12-27  
**Author:** `product-design`  
**Stitch Project:** `projects/4469108030014710356` ([Open in Google Stitch](https://stitch.google.com/projects/4469108030014710356))  
**Conversation ID:** `6211778893712490500`  
**Export Timestamp (`MANIFEST.json`):** `2026-12-27T16:10:44Z`  
**Export Root:** [`docs/design/stitch-exports/`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/MANIFEST.json)

---

## 1. Executive Summary

All **17 Night Grove / Day Grove screens** (Wave 1: 7 screens; Wave 2: 10 screens), plus the Stitch design system spec (`node_8442931228208058572`), shared `tailwind.config.js`, and **5 component sheets**, were generated in Google Stitch project `4469108030014710356` and exported cleanly under `docs/design/stitch-exports/`.

Direct inspection of every exported HTML file, `MANIFEST.json`, `DESIGN.md`, `src/styles/globals.css`, and `public/assets/branding/` confirms:
- **Strict Night Grove / Day Grove adherence:** Graphite dark default (`#191E23` / `#151A1E` / `#20272D`), Mineral Jade primary (`#69B6A2` dark / `#2A6557` light), Warm Copper pending/secondary (`#C18A59` dark / `#8C582F` light), `Newsreader` marketing display only, `Plus Jakarta Sans` UI, `JetBrains Mono` tabular figures.
- **Single-primary-CTA discipline:** Automated HTML verification confirmed `1` filled Mineral Jade CTA button on 16 of 17 screens and `0` on `WorkspaceOverviewMobile.html` (which routes primary creation through the bottom dock `Create` tab).
- **Zero banned slop/jargon across all 17 screens:** Zero occurrences of `HTTP 501`, `WebCodecs`, `Canvas2D`, `mp4-muxer`, `unlimited storage`, `scalebranding`, `Command Deck`, `94%`, `50,000 companies`, or `uppercase` classes.

---

## 2. Exported Design System & Component Sheets (`VERIFIED FACT`)

| Artifact | Node ID | Relative Path (`docs/design/stitch-exports/`) | Notes |
| --- | --- | --- | --- |
| Design System Spec | `node_8442931228208058572` | [`DESIGN.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/DESIGN.md) | `960×540` Night Grove + Day Grove token spec |
| Tailwind Token Config | — | [`tailwind.config.js`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/tailwind.config.js) | `darkMode: 'class'`, semantic light/dark colors, type scale, radii |
| Button Sheet | — | [`components/button.html`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/components/button.html) | `button-primary`, `button-primary-disabled`, `button-secondary`, `button-tertiary`, `button-icon`, `button-with-icon` |
| Input Field Sheet | — | [`components/input-field.html`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/components/input-field.html) | `input-field-text` (channel ID mono), `input-field-icon` (top search `⌘K`) |
| Tabs Sheet | — | [`components/tabs.html`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/components/tabs.html) | `tabs-horizontal` (Composer channel underline), `tabs-with-icon` (Calendar Month/Week/Day) |
| Toggle Sheet | — | [`components/toggle.html`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/components/toggle.html) | `toggle-standard`, `toggle-standard-on`, `toggle-label`, `toggle-description` |
| Typography Sheet | — | [`components/typography.html`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/components/typography.html) | `typography-display`, `typography-body`, `typography-label`, `typography-mono` |

---

## 3. Complete 17-Screen Canvas Inventory (`VERIFIED FACT`)

### Wave 1 — Core Marketing, Overview, Storage Hub, Calendar & Composer (7 Screens)

| # | Screen Title | Node ID | Device & Size | Relative Path (`docs/design/stitch-exports/`) |
| --- | --- | --- | --- | --- |
| 1 | Marketing Homepage — Desktop | `node_3108484424905942917` | `DESKTOP` `1440×900` | `screens/marketing-homepage-desktop/MarketingHomepageDesktop.html` |
| 2 | Marketing Homepage — Mobile | `node_14703562006013881968` | `MOBILE` `390×884` | `screens/marketing-homepage-mobile/MarketingHomepageMobile.html` |
| 3 | Workspace Overview Dashboard — Desktop | `node_13230914862840610191` | `DESKTOP` `1440×900` | `screens/workspace-overview-desktop/WorkspaceOverviewDesktop.html` |
| 4 | Workspace Overview Dashboard — Mobile | `node_11406392732346881736` | `MOBILE` `390×884` | `screens/workspace-overview-mobile/WorkspaceOverviewMobile.html` |
| 5 | Storage Hub (Connected Devices) — Desktop | `node_1703920420080320938` | `DESKTOP` `1440×900` | `screens/storage-hub-desktop/StorageHubDesktop.html` |
| 6 | Content Calendar — Desktop | `node_1697466958544976987` | `DESKTOP` `1440×900` | `screens/content-calendar-desktop/ContentCalendarDesktop.html` |
| 7 | Post Composer — Desktop | `node_4564356784873207783` | `DESKTOP` `1440×900` | `screens/post-composer-desktop/PostComposerDesktop.html` |

### Wave 2 — Product Surface Expansion & Honest Editions (10 Screens)

| # | Screen Title | Node ID | Device & Size | Relative Path (`docs/design/stitch-exports/`) |
| --- | --- | --- | --- | --- |
| 8 | Features & Integrations — Desktop | `node_13084888661243431379` | `DESKTOP` `1440×900` | `screens/features-integrations-desktop/FeaturesIntegrationsDesktop.html` |
| 9 | Pricing & Free Self-Hosted Edition — Desktop | `node_7474978394224454255` | `DESKTOP` `1440×900` | `screens/pricing-self-hosted-desktop/PricingSelfHostedDesktop.html` |
| 10 | Authentication & Onboarding — Desktop | `node_12322067005882426373` | `DESKTOP` `1440×900` | `screens/auth-onboarding-desktop/AuthOnboardingDesktop.html` |
| 11 | Social Accounts — Desktop | `node_10703059440150171182` | `DESKTOP` `1440×900` | `screens/social-accounts-desktop/SocialAccountsDesktop.html` |
| 12 | Analytics — Desktop | `node_5659066865786303249` | `DESKTOP` `1440×900` | `screens/analytics-desktop/AnalyticsDesktop.html` |
| 13 | Media Library — Desktop | `node_7856782373334556143` | `DESKTOP` `1440×900` | `screens/media-library-desktop/MediaLibraryDesktop.html` |
| 14 | Storage Hub — Mobile | `node_12421590039093349039` | `MOBILE` `390×884` | `screens/storage-hub-mobile/StorageHubMobile.html` |
| 15 | Creative Studio & Video Clipping — Desktop | `node_41327757942083898` | `DESKTOP` `1440×900` | `screens/creative-studio-desktop/CreativeStudioDesktop.html` |
| 16 | Team & Approvals — Desktop | `node_1846501295882538026` | `DESKTOP` `1440×900` | `screens/team-approvals-desktop/TeamApprovalsDesktop.html` |
| 17 | Settings & Profiles — Desktop | `node_2978349894173213823` | `DESKTOP` `1440×900` | `screens/settings-profiles-desktop/SettingsProfilesDesktop.html` |

**Viewport coverage summary:** `14` Desktop (`1440×900`) screens + `3` Mobile (`390×884`) screens (`Marketing Homepage`, `Workspace Overview`, `Storage Hub`). Dedicated `1024px` tablet frames were not separately generated in Stitch (handled via responsive CSS/Tailwind breakpoints in `Sidebar.tsx` and `DESIGN.md` §4).

---

## 4. Extracted Design Tokens & Verified Contrast Audit (`VERIFIED FACT`)

WCAG 2.2 AA/AAA contrast ratios computed via Node against `src/styles/globals.css` and `docs/design/stitch-exports/DESIGN.md`:

| Pair | Hex Values | Contrast Ratio | WCAG Result |
| --- | --- | --- | --- |
| Dark primary text on background | `#EEF1F0` on `#191E23` | `14.77:1` | PASS (AAA) |
| Dark primary text on surface | `#EEF1F0` on `#20272D` | `13.30:1` | PASS (AAA) |
| Dark secondary text on surface | `#C6CDD2` on `#20272D` | `9.40:1` | PASS (AAA) |
| Dark muted text on bg / surface / elevated / sidebar | `#98A4AD` on `#191E23` / `#20272D` / `#29323A` / `#151A1E` | `6.59:1` / `5.94:1` / `5.12:1` / `6.88:1` | PASS (AA) |
| Dark primary button (`on-primary` on jade) | `#13171B` on `#69B6A2` | `7.56:1` | PASS (AAA) |
| Dark jade & copper on surface | `#69B6A2` / `#C18A59` on `#20272D` | `6.34:1` / `5.07:1` | PASS (AA) |
| Dark danger on surface (`globals.css`) | `#D97E7E` on `#20272D` | `5.21:1` | PASS (AA) |
| Light primary text on bg / surface | `#191E23` on `#F4F5F3` / `#FFFFFF` | `15.35:1` / `16.78:1` | PASS (AAA) |
| Light secondary text on surface (`globals.css`) | `#3F4B53` on `#FFFFFF` | `8.96:1` | PASS (AAA) |
| Light muted text on bg / surface / sidebar / elevated | `#4F5B63` on `#F4F5F3` / `#FFFFFF` / `#ECEDEA` / `#ECEFEA` | `6.38:1` / `6.98:1` / `5.94:1` / `6.02:1` | PASS (AA) |
| Light primary button (`on-primary` on deep jade) | `#FFFFFF` on `#2A6557` | `6.78:1` | PASS (AA+) |
| Light copper & danger on surface (`globals.css`) | `#8C582F` / `#A13D3D` on `#FFFFFF` | `5.91:1` / `6.46:1` | PASS (AA) |
| **Legacy trap (`globals.css` `[data-gradient='emerald-crimson']`)** | `#FFFFFF` on `#22C55E` | **`2.28:1`** | **FAIL (deprecated)** |

**Minor token deltas between Stitch `DESIGN.md` and `src/styles/globals.css`:**
- `danger`: Stitch `DESIGN.md` records `#C95B5B` (`on-danger: #141414`), whereas `globals.css` uses `#D97E7E` (dark) and `#A13D3D` (light) for higher AA text legibility.
- `light.active` & `light.on-surface-secondary`: Stitch `DESIGN.md` uses `#E1E6E2` and `#374147`, whereas `globals.css` uses `#E2E6E2` and `#3F4B53`. Both pass WCAG contrast comfortably; `globals.css` remains canonical for React code.

---

## 5. Unslop Review, Honesty Alignment & Honest Gaps

### Verified Strengths Across Stitch Exports
1. **Mobile `44px` Touch Targets (`VERIFIED FACT`):** All 3 mobile HTMLs (`MarketingHomepageMobile.html`, `WorkspaceOverviewMobile.html`, `StorageHubMobile.html`) enforce `min-h-[44px]` across nav links, bottom dock items, toggles, and buttons.
2. **Storage Hub Honesty (`StorageHubDesktop.html`, `StorageHubMobile.html`):** Hairline-divided rows (`divide-y`), zero nested cards, explicit Telegram Bot API disclosure (`"50 MB max upload · 20 MB max download · Quota unavailable from API"`), and explicit TeraBox state (`"Official API pending"` + `"Awaiting official enterprise API access — no password or cookie sign-in"` + disabled connect button).
3. **Pricing & Edition Honesty (`PricingSelfHostedDesktop.html`):** Hairline 3-column ledger matching `server/src/services/entitlementsService.ts` — `Free Self-Hosted` (`Active`), `Basic Hosted Trial` (`Planned — not yet offered`, zero countdown timer), `Paid Hosted Plans` (`Planned — not yet offered`, `TBD`, disabled checkout).
4. **Creative Studio Cleanliness (`CreativeStudioDesktop.html`):** Uses creator-facing copy (`Import video`, `Aspect ratio`, `Caption style`), zero technical leakages (`WebCodecs`/`Canvas2D`/`mp4-muxer`), full readable caption style names, and a single Mineral Jade `Export MP4` CTA.

### Honest Gaps & Minor Artifacts Found During Inspection
1. **Mobile export height (`390×884` vs `390×844`):** All 3 mobile frames exported at `390×884` (`MANIFEST.json`) instead of `390×844` iPhone 14 viewport height; layout still stacks cleanly with `pb-[76px]` bottom dock clearance.
2. **Illustrative local path in `StorageHubDesktop.html:161`:** Stitch displays `/Users/aarav/Northlight/media` and `64.0 GB allocated` as visual sample data. Per security review (`storageRoutes.ts`), the live Next.js + Express app binds `REXORA_LOCAL_STORAGE_DIR` operator-side with **no** editable host `rootDir` input over HTTP, and renders `null` when `fs.statfs` is unavailable.
3. **Minor class duplication in `StorageHubMobile.html:80`:** The outer switch `<button>` carries both `bg-light-primary dark:bg-dark-primary` and `bg-transparent` (the inner `<span>` draws the visual track). React implementation should keep a clean single switch wrapper.
4. **Timezone `<select>` options in `SettingsProfilesDesktop.html:216-218`:** Defaults to `IST (Asia/Kolkata · UTC+05:30)` and lists `UTC (Etc/UTC · UTC+00:00)` and `PST (America/Los_Angeles · UTC-08:00)` only as selectable timezone options (no hardcoded `UTC` timestamps in feeds/tables).
5. **Remaining `src/` implementation wave:** Application screens outside `/pricing` and the Storage Hub settings slice remain queued for alignment against these 17 Stitch exports (e.g., `Sidebar.tsx` currently has 16 items across 4 groups vs Stitch's 3-group `≤ 12` target; `globals.css` still retains deprecated `.luxury` / `.amoled` / `[data-gradient]` rules).
6. **External visual rendering:** Browser screenshots of the Stitch HTML exports inside `docs/design/stitch-exports/` were not separately captured in this doc-verification pass (`MANIFEST.json` + direct HTML/DOM inspection verified on disk).

---

## 6. Verified Logo Asset Audit

- **Active canonical mark (`VERIFIED FACT`):** `public/assets/branding/rexora-mark.svg` (587 B), `rexora-icon.svg` (629 B), and `rexora-logo-horizontal.svg` (717 B) implement Rexora's original geometric aperture `R` mark in Mineral Jade (`#69B6A2`) and Warm Copper (`#C18A59`) on Graphite (`#191E23`).
- **Active `src/` call sites (`VERIFIED FACT` — 10 files, 12 lines):**
  - `src/app/layout.tsx:84-85`
  - `src/components/layout/Sidebar.tsx:245`
  - `src/components/marketing/MarketingNavbar.tsx:123`
  - `src/components/marketing/MarketingFooter.tsx:54`
  - `src/components/ui/ErrorPage.tsx:115`
  - `src/features/auth/LoginPage.tsx:538`
  - `src/features/settings/SettingsPage.tsx:603,611,620`
  - `src/mocks/media.ts:142-143`
  - `src/mocks/workspaces.ts:8`
- **Legacy watermarked PNG (`VERIFIED FACT`):** `public/assets/branding/rexora-logo-universal.png` (91,879 B, from commit `0507fae8`, `scalebranding` red bull-horns logo) has **zero** references in `src/` and is only cited historically in `docs/architecture/DESIGN_DIRECTION.md` and `DESIGN_SYSTEM.md`. Flagged for optional deletion in a cleanup pass.
- **No `"pixelated water"` file exists (`VERIFIED FACT`):** `PixelRexoraLogo.tsx` is absent from `src/` and git history (`git log -n 5 --all -- "*PixelRexoraLogo*"` returned empty). No unverified file was fabricated.
