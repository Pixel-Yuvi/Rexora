# Rexora Visual Identity v2 — Night Grove & Unslop Audit

**Updated:** 2026-12-27  
**Status:** Active design specification (dark-default)  
**Credits:** Audit methodology adapted from [`heydamir/unslop`](https://github.com/heydamir/unslop) by Damir Sokolovsky (`@heydamir`), licensed under **CC BY 4.0**. Reference craft principles informed by `website-cloner` (`C:\Users\Yuvraj\Desktop\Project\website-cloner`), Stripe Dashboard, Vercel Dashboard, Buffer Publish, Linear, Notion, Dropbox Brand, Exat Typeface, and Chargeflow. No third-party logos, assets, copy, or page structures were copied.

---

## 1. Unslop Direction

- **Product:** Rexora is a social media workspace where creators and small teams plan, approve, clip vertical video locally, and schedule posts across connected channels.
- **Character:** Calm, grounded, deliberate, quiet under pressure.
- **World:** An evening edit suite — cool matte graphite desks, brushed mineral glass, and a warm copper desk lamp.
- **Moments:** One clean performance trajectory chart on Overview and Analytics where Mineral Jade leads and sibling series step down into neutral graphite; framed real product captures and geometric workflow schematics on the marketing site.
- **Signature:** A single quiet hairline frame (`rgba(238,241,240,0.08)` on dark, `#D5DBD8` on light) with Mineral Jade marking the active route, selection, and primary action — nothing glows, pulses, or competes.

---

## 2. Unslop Audit of Previous Implementation (Before Night Grove)

| Surface | Slop / Clutter Tells Found | Remediation |
| :--- | :--- | :--- |
| **Sidebar** (`Sidebar.tsx`) | 16 items across 5 groups; `opacity: 0` mount stagger flash; permanent hardcoded `"Live"` badge on Team Chat; ALL-CAPS source titles; `9px` footer label | Group cleanly into **Overview / Publishing / Content / Analytics / Creative Studio / Workspace** (14–15 routes preserved, compact 34px rows, zero mount flash, no fake `"Live"` badge, sentence-case headers) |
| **Top Header** (`TopHeader.tsx`) | Wordy `Search everything...` placeholder; `animate-ping` dot on notifications bell; ALL-CAPS `SANDBOX MODE` pill; `rounded-full` search next to `rounded-md` buttons; duplicate primary `Create Post` CTA competing with Overview header | Concise `Search` placeholder; static Mineral Jade indicator dot; quiet sentence-case `Demo workspace` text; unified `8px` control radius; crisp single hierarchy |
| **Overview** (`OverviewPage.tsx`) | 33px serif heading inside dashboard; 3 duplicate header buttons; `backdrop-blur-md` + heavy `0 18px 50px` black shadow; broken 2×2 mobile divider grid; 3 competing gradient-filled area series; ALL-CAPS `LIVE`/`SYNCED`/`YT`/`IG`/`FB` pills | `24–26px` `Plus Jakarta Sans` heading; **one** primary action (`Create post`) + quiet secondary link; flat tonal Graphite cards with hairline dividers; 4 compact KPI numbers (no decorative icons/sparklines); single Mineral Jade lead series + muted neutral peers; plain-text provenance (`Sample data`, `Not connected`, `Synced`) |
| **Analytics** (`AnalyticsPage.tsx`) | Dense `font-mono` ALL-CAPS `LIVE SYNCED POSTGRES` / `SANDBOX TELEMETRY` pills; noisy multi-color charts; oversized header | Simplified `Plus Jakarta Sans` hierarchy, clean single-row network tabs, restrained Night Grove palette (Mineral Jade lead, Warm Copper secondary, Graphite neutrals), tabular numerals |
| **Shared UI** (`badge.tsx`, `table.tsx`, `button.tsx`, `ErrorPage.tsx`, `MobileNav.tsx`) | `badge.tsx` used `sky-500/sky-400` (4th random hue) + ALL-CAPS mono; `table.tsx` used ALL-CAPS mono headers; `button.tsx` used `transition-all` + `shadow-specular-teal`; `ErrorPage.tsx` hardcoded `#0C0E13` + infinite looping radar & wave graphics | Removed `sky-*` 4th accent; sentence-case table headers & badges; explicit `transition-[color,background-color,border-color,opacity,transform]`; `ErrorPage` uses semantic Night Grove tokens with calm static status mark |
| **Theme & Motion** (`ThemeProvider.tsx`, `layout.tsx`, `motion.tsx`) | Defaulted to light Studio Linen; `globals.css` carried unused `.luxury-gold-text`, neon aurora washes; `motion.tsx` ran infinite `OrbitalPulseBadge`/`AudioWaveBadge`/`AnimeSignalGraphics` loops and dimmed `<main>` from `0.4` opacity on route switch | **Dark (`Night Grove`) default**; clean `Day Grove` light companion; upgraded **`animejs` `4.0.0 → 5.1.0`**; snappy `0.85 → 1` / `translateY(6→0)` route entrance; zero idle infinite loops in workspace chrome |

---

## 3. Three-Family Colour System — Rexora Night Grove

All contrast ratios were verified programmatically against WCAG 2.2 AA (`≥ 4.5:1` normal text, `≥ 3:1` UI/graphics). Pure `#000000` is never used as the default background.

### Dark Default — Night Grove (`:root` / `.dark`)

| Role | Token | Hex | Verified Contrast |
| :--- | :--- | :--- | :--- |
| Deepest surface (sidebar) | `--color-sidebar` | `#151A1E` | — |
| App background (Graphite 1) | `--color-background` | `#191E23` | Base canvas |
| Card surface (Graphite 2) | `--color-surface` | `#20272D` | Step +1 from canvas |
| Elevated / active row (Graphite 3) | `--color-surface-elevated` | `#29323A` | Step +2 from canvas |
| Active press / input hover (Graphite 4) | `--color-surface-active` | `#35414A` | Structural step |
| Hairline border | `--color-border` | `#2F3A43` | Subtle 1px divider |
| Primary text | `--color-foreground` | `#EEF1F0` | **14.77:1** on `#191E23`, **13.30:1** on `#20272D` (AAA) |
| Secondary text | `--color-secondary` | `#C6CDD2` | **10.44:1** on `#191E23`, **9.40:1** on `#20272D` (AAA) |
| Muted text / icons | `--color-muted` | `#98A4AD` | **6.59:1** on `#191E23`, **5.94:1** on `#20272D`, **5.12:1** on `#29323A` (AA+) |
| Primary accent (Mineral Jade) | `--color-primary` | `#69B6A2` | **7.04:1** on `#191E23`, **6.34:1** on `#20272D` (AA+) |
| Primary hover (Light Jade) | `--color-primary-strong` | `#8BCDBB` | **8.31:1** on `#20272D` |
| Text on Mineral Jade button | `--color-primary-foreground` | `#13171B` | **7.56:1** on `#69B6A2` (AAA) |
| Jade soft highlight / chart fill | Jade ramp | `#438C7B` / `#B5E0D3` | `#438C7B` reserved for **fills/bars/tracks only** (`3.80:1` on `#20272D` — never normal text) |
| Secondary accent (Warm Copper) | `--color-accent-warm` | `#C18A59` | **5.63:1** on `#191E23`, **5.07:1** on `#20272D`; `#191E23` text on `#C18A59` = **5.63:1** |
| Copper tint / highlight | Copper ramp | `#D7A77C` / `#E5C6A3` | **6.99:1** / **9.31:1** on `#20272D` |
| Success | `--color-success` | `#69B6A2` | Mineral Jade family (**6.34:1**) |
| Warning | `--color-warning` | `#D7A77C` | Warm Copper family (**6.99:1**) |
| Danger | `--color-danger` | `#D97E7E` | **5.21:1** on `#20272D`, **5.78:1** on `#191E23` |

### Light Companion — Day Grove (`.light` — NOT an inversion)

| Role | Hex | Verified Contrast |
| :--- | :--- | :--- |
| App background | `#F4F5F3` | Soft cool-mineral paper |
| Sidebar | `#ECEDEA` | Quiet step below canvas |
| Card surface | `#FFFFFF` | Clean raised sheet |
| Elevated / active row | `#ECEFEA` / `#E2E6E2` | Subtle graphite-mineral tint |
| Border | `#D5DBD8` | 1px hairline |
| Primary text | `#191E23` | **15.35:1** on `#F4F5F3` |
| Secondary text | `#4F5B63` | **6.38:1** on `#F4F5F3` |
| Muted text | `#637079` | **5.09:1** on `#FFFFFF`, **4.66:1** on `#F4F5F3` |
| Primary accent (Deep Mineral Jade) | `#2A6557` | **6.20:1** on `#F4F5F3`, **`#FFFFFF` text = 6.78:1** |
| Secondary accent (Burnished Copper) | `#8C582F` | **5.41:1** on `#F4F5F3`, **`#FFFFFF` text = 5.91:1** |
| Danger | `#A13D3D` | **5.91:1** on `#F4F5F3`, **6.46:1** on `#FFFFFF` |

---

## 4. Simplified Typography System

- **Primary UI typeface (entire authenticated workspace + marketing body):** `Plus Jakarta Sans` (`--font-sans`), weights `400`, `500`, `600`.
- **Display companion (marketing hero & editorial section headings only):** `Newsreader` (`--font-display`), never inside dashboard cards, nav labels, or tables.
- **Technical monospace (numbers/slugs/shortcuts/timestamps/codes only):** `JetBrains Mono` (`--font-mono`) with `tabular-nums`.
- **Dashboard scale:**
  - Page heading: `24–26px` (`text-[24px] leading-tight font-semibold tracking-[-0.02em]`)
  - Section title: `16px` (`text-base font-medium`)
  - Body / nav: `14px` (`text-sm`) / `13px` (`text-[13px]`)
  - Supporting meta / counts: `12px` (`text-xs text-muted`)
- Sentence case everywhere; no wide-tracked uppercase micro-labels on chrome, badges, or table headers.

---

## 5. Reverse-Engineering & Tooling Evaluation

| Tool / Reference | Decision | Rationale |
| :--- | :--- | :--- |
| **`website-cloner`** (local Linear study) | **Used (read-only)** | Already provides multi-viewport Playwright captures, computed CSS/DOM inspection, and interactive state verification |
| **`keiailab/webEmbedding`** | **Deferred** | Strong source-first MCP/Playwright+HAR workflow, but duplicates `agent-browser` + `website-cloner` already on disk; no need to add another MCP server (owner rule: keep MCPs disabled) |
| **`Atharvsinh-codez/REA-Web`** | **Deferred** | Designed for 1:1 site cloning; Rexora requires original product design inspired by craft principles, not pixel replicas |
| **Marketing refs** (SpaceX, GoDaddy, Dropbox Brand, Chargeflow, Exat Typeface) | **Principles extracted** | Full-bleed dark-ground hero confidence (SpaceX/Chargeflow), clear conversion path & uncluttered pricing (GoDaddy), warm editorial restraint (Dropbox Brand), crisp typographic rhythm (Exat Typeface) |
| **Dashboard refs** (Stripe Dashboard, Vercel Dashboard, Buffer Publish, Linear, Notion) | **Principles extracted** | 3-question Overview (performance / upcoming queue / needs attention), 4 compact KPIs above one dominant chart, quiet hairline sidebar with logical groups, scannable calendar & post table density |
| **`animejs@5.1.0`** | **Installed & integrated** | MIT license, native `.d.ts` types, optional-only `three` peer dep (`0` extra deps installed). Unified ease `outCubic` / `cubic-bezier(0.22, 1, 0.36, 1)`, transforms & opacity only, zero idle loops |
