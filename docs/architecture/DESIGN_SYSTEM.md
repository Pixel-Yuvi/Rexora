# REXORA — Unified Design System Tokens & Surface Architecture

**Source of Truth:** [`src/styles/globals.css`](../../src/styles/globals.css) and [`tailwind.config.ts`](../../tailwind.config.ts)  
**Canonical Brand Marks:** `assets/branding/rexora-icon.svg`, `assets/branding/rexora-logo-horizontal.svg`

> **Theme note (2026-12-12):** Rexora now defaults to Luxury Noir (`.luxury`, champagne gold on charcoal). The complete theme list, storage keys, measured contrast and the steps for adding a palette are in [APPEARANCE_AND_THEMES](../user/APPEARANCE_AND_THEMES.md). Where this page and `src/styles/globals.css` disagree, the CSS file wins.

---

## 1. Color & Semantic Tokens (Dark + Light Parity)

| Token | CSS Variable | Dark Value (`.dark`) | Light Value (`:root`) | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Canvas | `--color-background` | `#05090B` | `#F4F8F7` | App background |
| Sidebar | `--color-sidebar` | `#030809` | `#EDF4F2` | Left navigation rail |
| Surface | `--color-surface` | `#0A1415` | `#FFFFFF` | Primary Bento cards & tables |
| Surface Elevated | `--color-surface-elevated` | `#101E1F` | `#F8FCFB` | Modals, inputs, popovers |
| Surface Active | `--color-surface-active` | `#172A2B` | `#E3EDE9` | Hover/selected nav & list rows |
| Border | `--color-border` | `#1B3231` | `#D1E0DD` | 1px card & divider borders |
| Foreground | `--color-foreground` | `#F5FAF9` | `#081314` | Primary high-contrast copy |
| Muted | `--color-muted` | `#92A8A4` | `#4D6663` | Secondary labels & metadata |
| Primary | `--color-primary` | `#23C7AD` | `#0D9488` | Primary actions, active indicators |
| Primary Strong | `--color-primary-strong` | `#14B88A` | `#059669` | Gradients & hovered primary CTAs |
| Secondary | `--color-secondary` | `#55A9DE` | `#0284C7` | Secondary telemetry curves |
| Success / Warning / Danger | `--color-success` / `warning` / `danger` | `#20C878` / `#EBAF54` / `#E65C69` | `#16A34A` / `#D97706` / `#DC2626` | Status pills & state alerts |
| Channel Accents | Tailwind `channel.*` | `youtube: #FF0000`, `instagram: #E1306C`, `facebook: #1877F2` | Same | Official network badges |

## 2. Typography, Spacing & Radius

* **Display & Body (`font-sans`):** `Inter`, `Plus Jakarta Sans`, system sans
* **Code / Telemetry (`font-mono`):** `JetBrains Mono`, `Fira Code`, monospace (`tabular-nums`)
* **Radii:** `sm: 4px`, `DEFAULT: 8px`, `md: 10px`, `lg: 12px`, `xl: 16px`, `2xl: 20px`, `full: 9999px`
* **Motion:** `--duration-instant: 100ms`, `--duration-fast: 160ms`, `--duration-moderate: 220ms`, `--duration-drawer: 280ms`, `--ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1)`
