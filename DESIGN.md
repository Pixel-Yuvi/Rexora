# Rexora Design System — “Night Grove”

Rexora is a calm, studio-grade social-media workspace built for long daily sessions:
graphite surfaces, one interactive accent, and tabular data precision.

This document is the **single canonical design specification** for Rexora, unifying the
implemented tokens in `src/styles/globals.css` and `tailwind.config.ts` with the
verified Google Stitch V2 design system (`projects/4469108030014710356`, exported in
`docs/design/stitch-exports/`). Older specs in `docs/architecture/DESIGN.md` and
`docs/architecture/REXORA_DESIGN_REFERENCES.md` are superseded by this document.

---

## 1. Design Position

- **Calm over dense.** Fewer containers, more spacing, `1px` hairline rules (`divide-y`,
  `divide-x`). Sections separate by a hairline rule and `20–24px` of air, not floating
  cards.
- **One question per screen.** Overview answers performance → next shipment → attention.
  Analytics answers comparison. Calendar answers what lands when. Storage Hub answers
  where media lives and what each provider honestly supports.
- **Numbers are data.** Metrics, timestamps (`IST`), counts, character limits, and
  prices use `JetBrains Mono` with `tabular-nums`. Prose never uses the mono face.
- **Colour carries meaning.** **Mineral Jade** marks the single primary action per view
  and healthy/active/scheduled states. **Warm Copper** marks pending approval,
  time-sensitive notices, stale/reconnect states, and secondary comparison series.
  Nothing else is allowed to be an accent.

**Prohibited patterns:** beige/cream grounds, purple/cyan neon glows, gradient text on
headings, uppercase tracked eyebrow kickers in app chrome, nested bordered cards
(cards inside cards), decorative icons beside every heading, bare coloured status pills
without text, floating chatbot FABs obscuring content, raw engineering jargon (`HTTP 501`,
`WebCodecs`, `Canvas2D`, `mp4-muxer`), fake testimonials, and invented metrics.

---

## 2. Colour Tokens (Night Grove & Day Grove)

**Night Grove (dark)** is the default polarity. **Day Grove (light)** is a coherent
mineral-paper companion, not an automatic CSS inversion. Tokens live in
`src/styles/globals.css` and map into Tailwind via `--rgb-*` channels in
`tailwind.config.ts`.

### Structure & Surfaces

| Token | Night Grove (Dark Default) | Day Grove (Light Companion) | Role |
| --- | --- | --- | --- |
| `--color-background` | `#191E23` | `#F4F5F3` | Page ground (never pure `#000`) |
| `--color-sidebar` | `#151A1E` | `#ECEDEA` | Persistent navigation plane |
| `--color-surface` | `#20272D` | `#FFFFFF` | Panels, tables, inputs, sheets |
| `--color-surface-elevated` | `#29323A` | `#ECEFEA` | Hover / raised rows |
| `--color-surface-active` | `#35414A` | `#E2E6E2` *(Stitch `#E1E6E2`)* | Pressed, selected nav row |
| `--color-surface-drawer` | `#1C2228` | `#F9FAF8` | Contextual slide-over drawers |
| `--color-border` | `#35424C` | `#CAD2CE` | `1px` structural hairline rules |

### Mineral Jade — Interaction & Healthy State

- **Dark ramp:** `#438C7B` (`jade-deep`) · `#69B6A2` (`--color-primary` / `jade-base`) · `#8BCDBB` (`--color-primary-strong` / `jade-soft`) · `#13171B` (`--color-primary-foreground`)
- **Light ramp:** `#2A6557` (`--color-primary` / `day-jade`) · `#204F44` (`--color-primary-strong`) · `#FFFFFF` (`--color-primary-foreground`)

Used for: primary buttons, active tabs/nav indicator, focus rings, scheduled/connected
states, and the primary chart series. **Maximum one jade-filled primary button per view.**

### Warm Copper — Time, Approval & Pending State

- **Dark ramp:** `#A66E43` (`copper-deep`) · `#C18A59` (`--color-accent-warm` / `copper-base`) · `#D7A77C` (`--color-warning` / `copper-soft`)
- **Light ramp:** `#8C582F` (`--color-accent-warm` / `--color-warning` / `day-copper`)

Used for: pending approval, planned/not-yet-offered tiers, pending API verification
(`Official API pending`), stale/reconnect prompts, and the secondary comparison chart
series. Never used for primary actions.

### Text & Semantic States

| Role | Night Grove (Dark) | Day Grove (Light) | Contrast (on Surface / Bg) |
| --- | --- | --- | --- |
| Primary text (`--color-foreground`) | `#EEF1F0` | `#191E23` | `13.30:1`–`14.77:1` dark · `15.35:1`–`16.78:1` light |
| Secondary text (`--color-secondary`) | `#C6CDD2` | `#3F4B53` *(Stitch `#374147`)* | `9.40:1` dark · `8.96:1` light |
| Muted text (`--color-muted`) | `#98A4AD` | `#4F5B63` | `5.12:1`–`6.88:1` dark · `5.94:1`–`6.98:1` light |
| Disabled text (`--color-disabled`) | `#64727D` | `#7D8992` | Disabled states only |
| Primary CTA contrast | `#13171B` on `#69B6A2` | `#FFFFFF` on `#2A6557` | `7.56:1` dark · `6.78:1` light (WCAG AAA / AA+) |
| Copper on surface | `#C18A59` on `#20272D` | `#8C582F` on `#FFFFFF` | `5.07:1` dark · `5.91:1` light (WCAG AA) |
| Danger (`--color-danger`) | `#D97E7E` | `#A13D3D` | `5.21:1` dark · `6.46:1` light *(Stitch generic token `#C95B5B`)* |

> **Deprecated legacy themes:** `.luxury`, `.amoled`, and `[data-gradient='emerald-crimson' | 'emerald' | 'crimson' | 'champagne']` remain in `src/styles/globals.css` only for legacy cleanup and are **excluded** from the Night Grove / Day Grove system (`emerald-crimson` fails light-mode WCAG contrast at `2.28:1`).

---

## 3. Typography

Three faces loaded through `next/font/google` in `src/app/layout.tsx`:

| Face | CSS Variable | Scope |
| --- | --- | --- |
| **Newsreader** (serif) | `--font-display` | Marketing display headlines only (`300–400`, `-0.028em`) |
| **Plus Jakarta Sans** | `--font-sans` | All product UI, navigation, modals, drawers, buttons, body |
| **JetBrains Mono** | `--font-mono` | Metrics, timestamps (`IST`), IDs, character counts, prices (`tabular-nums`) |

> Product UI never renders `Newsreader` (`font-heading` is reserved strictly for
> marketing headlines and brand lockup wordmarks). Product UI never uses uppercase
> tracked eyebrow kickers.

### Unified Type Scale (Aligned with Stitch `DESIGN.md`)

| Token | Face | Desktop Size / Line / Weight | Mobile / Notes |
| --- | --- | --- | --- |
| `display-lg` | Newsreader | `56px / 62px / 300` (`-0.028em`) | `32px / 38px` (`-0.028em`) on `390px` |
| `display-md` | Newsreader | `40px / 46px / 400` (`-0.028em`) | `28px / 34px` (`-0.025em`) on `390px` |
| `headline-lg` | Plus Jakarta Sans | `24px / 32px / 600` (`-0.015em`) | One page title per app screen |
| `headline-md` | Plus Jakarta Sans | `18px / 26px / 600` (`-0.01em`) | Panel & section headings |
| `title-md` | Plus Jakarta Sans | `15px / 22px / 600` | Row titles, brand wordmark in app |
| `body-lg` | Plus Jakarta Sans | `16px / 26px / 400` | Marketing hero lead copy |
| `body-md` | Plus Jakarta Sans | `14px / 22px / 400` | Standard UI & description (`≤ 75ch`) |
| `body-sm` | Plus Jakarta Sans | `12px / 18px / 400` | Captions, helper text, row meta |
| `label-lg` | Plus Jakarta Sans | `14px / 20px / 500` | Primary nav, buttons, tabs |
| `label-sm` | Plus Jakarta Sans | `12px / 16px / 500` | Sentence-case metadata, status labels |
| `mono-lg` | JetBrains Mono | `24px / 30px / 500` (`-0.02em`, `tnum`) | Primary KPI figures & edition prices |
| `mono-md` | JetBrains Mono | `13px / 20px / 400` (`tnum`) | Channel IDs, file paths, table stats |
| `mono-sm` | JetBrains Mono | `12px / 16px / 400` (`tnum`) | Timestamps (`IST`), `⌘K`, badge counts |

---

## 4. Layout, Spacing & Elevation

- **Spacing scale:** `4px` (`xs`), `8px` (`sm`), `16px` (`md`), `24px` (`lg` / page margin), `32px` (`xl`), `48px` (`section`).
- **Marketing shell (`1440×900`):** Sticky `64px` top header, centered `1200px` max-width content column, hairline-divided workflow/pricing ledgers, calm 4-column footer.
- **Product shell (`1440×900`):** Persistent `236px` left sidebar (`--color-sidebar`) grouped into **Workspace / Create / Team** with **Settings** and **Help** pinned to the bottom (target `≤ 12` nav items; current `src/components/layout/Sidebar.tsx` renders `w-[216px] xl:w-[244px]` across 4 groups pending the Wave V2 IA trim). Top bar is `56px` high with workspace switcher, truncating breadcrumb, compact `Search ⌘K`, single jade `+ Create` (omitted when the page owns a primary creation action like Composer, Calendar, or Creative Studio), and avatar.
- **Radii:** `4px` (`sm`), `6px` (`DEFAULT` buttons/inputs), `8px` (`md` panels/frames), `12px` (`lg` large showcase shells), `9999px` (`full` status dots & avatars).
- **Elevation:** Tonal surface stepping (`background` → `surface` → `elevated` → `active`) and `1px` hairline borders. **Nested bordered cards are prohibited.**

### Responsive Breakpoints

| Viewport | Behaviour |
| --- | --- |
| `≥ 1280px` | Full sidebar (`236–244px`), `8/4` + `5/7` overview splits, `1200px` marketing container |
| `1024–1279px` | Compact sidebar (`200–216px`), search compact enough to never collide with switcher |
| `768–1023px` | Sidebar collapses into drawer; top bar keeps search + Create |
| `390px` mobile | Single-column stacks, `2×2` hairline KPI ledger, Queue prioritized above Activity, 4-item bottom dock (`Overview`, `Calendar`, `Create`, `More`), `≥ 44px` touch targets |

---

## 5. Motion

- **Stitch & CSS micro-budgets:** `120ms ease-out` for hover/focus/toggle state changes (`--duration-instant`), `150ms` micro (`--duration-fast`), `200ms cubic-bezier(0.2, 0, 0, 1)` surface/drawer enter, `240–320ms cubic-bezier(0.22, 1, 0.36, 1)` shell transitions (`--ease-luxury-entrance`).
- **Product orchestration (`src/lib/motion.tsx`):** `useAnimeStagger` (`210ms`, `36ms` stagger, max 6 items), `useAnimeRouteFlow` (`180ms`), `AnimeCounter` (`280ms` `outCubic`), `SparklineSvg`. Charts render without entrance delay (`isAnimationActive={false}`).
- **`prefers-reduced-motion: reduce`:** Removes transforms, staggers, and ambient transitions immediately. No idle looping animations.

---

## 6. Brand Identity & Assets

- **Canonical mark:** Original geometric aperture `R` mark in Mineral Jade (`#69B6A2`) with Warm Copper accent dot (`#C18A59`) on Graphite (`#191E23`).
- **Active files (`public/assets/branding/`):**
  - `rexora-mark.svg` — primary icon mark referenced across `src/app/layout.tsx`, `Sidebar.tsx`, `MarketingNavbar.tsx`, `MarketingFooter.tsx`, `LoginPage.tsx`, `ErrorPage.tsx`, `SettingsPage.tsx`, `src/mocks/{media,workspaces}.ts`.
  - `rexora-icon.svg` — `512×512` rounded square app icon.
  - `rexora-logo-horizontal.svg` — horizontal lockup (`Newsreader` wordmark for marketing/brand usage only).
- **Deprecated legacy asset:** `public/assets/branding/rexora-logo-universal.png` (watermarked `scalebranding` red bull-horns stock asset from commit `0507fae8`) is unreferenced in `src/` and scheduled for removal; no `PixelRexoraLogo` asset exists in the repo.

---

## 7. Honesty, Provenance & Storage / Plan Rules

1. **Data provenance:** Demo workspaces show a quiet inline `Sample data` label (`Overview`, `Analytics`, `Media Library`, `Team`, `Creative Studio`). Authenticated routes query Express + Supabase and render truthful empty/error states.
2. **Timestamps:** All user-facing schedules, activity logs, and check timestamps use `IST` (`Asia/Kolkata`).
3. **Storage Hub honesty:**
   - **Local Filesystem:** Operator-configured `REXORA_LOCAL_STORAGE_DIR` (never user-supplied arbitrary host paths over HTTP), real usage bytes, and `availableBytes` (`null` if unavailable).
   - **Telegram Bot Channel:** Official Bot API only; always discloses **`50 MB max upload · 20 MB max download · Quota unavailable from API`** (never claims unlimited storage).
   - **TeraBox:** Displays **`Official API pending`** in Warm Copper and **`Awaiting official enterprise API access — no password or cookie sign-in`** with disabled connect state.
4. **Plan & Entitlements honesty:**
   - **`Free Self-Hosted`:** Active (`edition: 'self_hosted'`); user brings server, database, media storage, and official platform OAuth/AI keys; zero artificial caps or live billing.
   - **`Basic Hosted Trial` & `Paid Hosted Plans`:** Flagged **`Planned — not yet offered`** (`available: false`); zero fake countdown timers, zero invented prices (`TBD`), and zero live checkout buttons.

---

## 8. Where Things Live

```
DESIGN.md                           Canonical design system (this file)
src/styles/globals.css              CSS tokens, Night/Day Grove themes, motion vars
tailwind.config.ts                  RGB channel mapping, radii, font aliases
src/app/layout.tsx                  next/font setup & theme bootstrap
src/lib/motion.tsx                  Anime.js orchestration helpers
src/components/ui/                  Primitives (button, input, drawer, modal, etc.)
src/components/layout/              Sidebar, TopHeader, mobile nav, command palette
public/assets/branding/             Canonical geometric R SVGs
docs/design/stitch-exports/         Google Stitch V2 exports (17 screens + 5 sheets)
docs/design/REXORA_STITCH_DESIGN_REPORT.md   Stitch V2 inventory, contrast & audit
docs/design/REXORA_REFERENCE_STUDY.md        External & local reference synthesis
```
