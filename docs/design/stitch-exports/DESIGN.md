---
name: "Rexora — Night Grove"
description: "Calm, studio-grade social-media workspace design system anchored in Night Grove dark surfaces, Mineral Jade primary actions, and Warm Copper status cues, with a Day Grove light companion."
---

## Overview

Rexora is a calm, studio-grade social-media workspace for creators and small teams. The interface is quiet, tactile, and editorial-technical: dark slate surfaces in **Night Grove** reduce eye strain during long editing and scheduling sessions, while **Day Grove** offers a crisp, paper-like light companion. Hierarchy relies on 1px hairline rules, tonal surface stepping, and disciplined typography rather than heavy drop shadows, neon glows, or nested bordered cards.

## Colors

Night Grove is the default polarity. **Mineral Jade** marks the single primary action per screen and verified/scheduled states. **Warm Copper** signals pending review, time-sensitive notices, and secondary accents. Never use purple, cyan, or neon glows, and never use more than one jade-filled primary button per screen.

```yaml
colors:
  jade-deep: "#438C7B"
  jade-base: "#69B6A2"
  jade-soft: "#8BCDBB"
  jade-dark-ink: "#13171B"
  copper-deep: "#A66E43"
  copper-base: "#C18A59"
  copper-soft: "#D7A77C"
  day-jade: "#2A6557"
  day-copper: "#8C582F"
  danger: "#C95B5B"
  on-danger: "#141414"
  dark:
    bg: "#191E23"
    sidebar: "#151A1E"
    surface: "#20272D"
    elevated: "#29323A"
    active: "#35414A"
    border: "#35424C"
    on-surface: "#EEF1F0"
    on-surface-secondary: "#C6CDD2"
    on-surface-muted: "#98A4AD"
    primary: "#69B6A2"
    on-primary: "#13171B"
    secondary: "#C18A59"
    on-secondary: "#13171B"
  light:
    bg: "#F4F5F3"
    sidebar: "#ECEDEA"
    surface: "#FFFFFF"
    elevated: "#ECEFEA"
    active: "#E1E6E2"
    border: "#CAD2CE"
    on-surface: "#191E23"
    on-surface-secondary: "#374147"
    on-surface-muted: "#4F5B63"
    primary: "#2A6557"
    on-primary: "#FFFFFF"
    secondary: "#8C582F"
    on-secondary: "#FFFFFF"
```

## Typography

Three roles divide editorial storytelling, product chrome, and telemetry:

- **Editorial (`Newsreader`)**: Used strictly on marketing headlines (`300–400` weight, tight `-0.028em` tracking). Never use `Newsreader` inside app chrome, modals, or buttons.
- **Product UI (`Plus Jakarta Sans`)**: Used across all navigation, labels, body copy, and controls. Zero uppercase tracked eyebrow kickers in app chrome.
- **Telemetry (`JetBrains Mono`)**: Used strictly with `tabular-nums` for metrics, timestamps (`IST`), IDs, character counts, and prices.

```yaml
typography:
  display-lg:
    fontFamily: "Newsreader"
    fontSize: 56px
    fontWeight: 300
    lineHeight: 62px
    letterSpacing: -0.028em
  display-lg-mobile:
    fontFamily: "Newsreader"
    fontSize: 32px
    fontWeight: 300
    lineHeight: 38px
    letterSpacing: -0.028em
  display-md:
    fontFamily: "Newsreader"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: -0.028em
  display-md-mobile:
    fontFamily: "Newsreader"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0em
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0em
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0em
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0em
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0em
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.02em
    fontFeature: '"tnum" 1'
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0em
    fontFeature: '"tnum" 1'
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0em
    fontFeature: '"tnum" 1'
```

## Layout & Spacing

Desktop marketing uses a centered `1200px` max-width container inside `1440×900` frames. Desktop workspace screens use a persistent `236px` left sidebar (`#151A1E`) and a `56px` top bar over a fluid main canvas (`#191E23`). Mobile frames (`390×844`) collapse grids to single columns, enforce `44px` minimum touch targets, and use a 4-item bottom dock on app screens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Rexora relies on **tonal surface stepping** (`bg` → `surface` → `elevated` → `active`) and **1px hairline rules** (`#35424C` in dark mode, `#CAD2CE` in light mode). Do not nest bordered cards inside other bordered cards; separate ledger KPIs, workflow columns, and storage rows with hairline dividers instead of floating boxes.

## Shapes

Corners are crisp and architectural: `6px` on buttons and inputs, `8px` on standard panels and preview frames, and `9999px` on status dots and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are immediate and restrained (`120ms` for hover/focus state changes, `200ms` for drawers). No decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is calm, direct, and honest about system limits.

- **Tone**: Studio-grade and matter-of-fact. Never use hype ("Reimagine", "Supercharge"), fake testimonials, invented user counts, or raw developer jargon (`HTTP 501`, `WebCodecs`, `Canvas2D`, `mp4-muxer`).
- **Timestamps & Provenance**: All timestamps use `IST` (`Asia/Kolkata`). Demo metrics carry a quiet `Sample data` label.
- **Storage & Limits**: State exact API boundaries plainly (e.g., `"50 MB max upload · 20 MB max download · Quota unavailable from API"` for Telegram Bot Channel, `"Awaiting official enterprise API access — no password or cookie sign-in"` for TeraBox).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
