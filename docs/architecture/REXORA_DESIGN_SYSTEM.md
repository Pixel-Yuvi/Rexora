# Rexora — Design System ("Studio Linen & Deep Pine")

**Updated:** 2026-12-25  
**Supersedes:** Cold `Editorial Obsidian` (`#090B0E` + `#2DD4BF`) and earlier Firefly/Champagne split palettes.  
**Reference Study:** [REXORA_DESIGN_REFERENCES.md](REXORA_DESIGN_REFERENCES.md)

---

## 1. Visual World

**Editorial magazine desk meets sunlit film cutting room.** Warm, welcoming, calm enough for hours of daily publishing work, and visually unmistakable on both light and dark surfaces.

**Signature brand mark:** Original Rexora vector emblem (`public/assets/branding/rexora-mark.svg`, `viewBox="0 0 800 840"` unclipped). `PixelRexoraLogo.tsx` was removed on 2026-12-25 per owner instruction. Do not render `rexora-logo-universal.png` (watermarked).

---

## 2. Typography (`next/font/google` in `src/app/layout.tsx`)

| Role | Font Family | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| Display / Editorial Headings | **`Newsreader`** (optical serif, weights 400/500/600, italic 400) | `--font-display` | Marketing hero, section headings, editorial titles, page headers |
| UI / Body | **`Plus Jakarta Sans`** (weights 400/500/600/700) | `--font-sans` | Navigation, buttons, workspace UI, prose, tables, forms |
| Code / Measurements | **`JetBrains Mono`** (weights 400/500/600) | `--font-mono` | Strictly URLs, code snippets, keyboard shortcuts, tabular timestamps |

Creative Studio caption-burn presets retain their dedicated `@font-face` TTF files separately from UI chrome.

---

## 3. Dual Independently Art-Directed Color Themes

> **Tailwind Opacity Mirror:** `src/styles/globals.css` defines both `--color-*` hex variables (for Recharts, inline SVG, and CSS rules) and matching `--rgb-*` channel variables (`248 246 242`) consumed by `tailwind.config.ts` (`rgb(var(--rgb-*) / <alpha-value>)`) so modifiers like `bg-background/95`, `bg-primary/15`, and `border-primary/25` compile cleanly across every theme.

| Semantic Token | Light — **Studio Linen** (`:root`, **default**) | Dark — **Smoked Walnut** (`.dark`) | Luxury (`.luxury`) | AMOLED (`.amoled`) | Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--color-background` | `#F8F6F2` | `#141311` | `#0F0E0D` | `#000000` | Primary canvas |
| `--color-sidebar` | `#F1EEE8` | `#100F0D` | `#0B0A09` | `#000000` | Workspace nav rail |
| `--color-surface` | `#FFFFFF` | `#1B1A17` | `#161513` | `#0A0A09` | Card & panel surface |
| `--color-surface-elevated` | `#F4F1EB` | `#23211D` | `#1E1D1A` | `#121110` | Inputs, secondary panels |
| `--color-surface-active` | `#E9E4DB` | `#2C2924` | `#282521` | `#1A1917` | Hover & selected tint |
| `--color-border` | `#E0D9CE` | `#312E28` | `#2E2B25` | `#22201C` | Hairline divider |
| `--color-foreground` | `#1C1A17` | `#F2EFE9` | `#F2EFE9` | `#F4F2EE` | Primary ink (≥14:1) |
| `--color-muted` | `#635D55` | `#A59F95` | `#9F988E` | `#9C968D` | Secondary text (≥5.9:1) |
| `--color-primary` | `#1B4D42` | `#6FB3A1` | `#C8A873` | `#6FB3A1` | Brand action & focus |
| `--color-primary-strong` | `#133A31` | `#599C8A` | `#B0905A` | `#599C8A` | Primary hover |
| `--color-primary-foreground` | `#F8F6F2` | `#0F1715` | `#11100E` | `#0F1715` | Ink on primary CTA |
| `--color-accent-warm` | `#B8864B` | `#D1A670` | `#D1A670` | `#D1A670` | Subtle warm brass note |
| `--color-success` | `#1F6B4E` | `#5DB48B` | `#5DB48B` | `#5DB48B` | Verified / published |
| `--color-warning` | `#9A6518` | `#DCA85C` | `#DCA85C` | `#DCA85C` | Pending / sample state |
| `--color-danger` | `#A63838` | `#E07878` | `#E07878` | `#E07878` | Error / destructive |

- **Marketing pages** render in **Studio Linen (Light)** with warm photography (`public/assets/editorial/`), rich espresso ink, deep pine actions, and subtle dark walnut showcase chapters for rhythmic pacing.
- **Authenticated workspace** defaults to **Studio Linen** and supports seamless switching to **Smoked Walnut (Dark)**, **Luxury**, **AMOLED**, or **System**, persisted to PostgreSQL `public.profiles.preferred_theme`.

---

## 4. Layout, Elevation & Motion

- **Single elevation declaration:** Either a crisp `1px` border OR a soft offset drop shadow (no thick borders stacked under wide colored halos).
- **Card radius:** `12px–16px` (`rounded-xl` / `rounded-2xl`); small controls use `rounded-full` or `rounded-lg`.
- **Copywriting:** Sentence case, active verbs, plain human language, zero ALL-CAPS eyebrows, zero fake numbering on non-sequential content.
- **Motion:** Single orchestrated editorial entrance (`cubic-bezier(0.16, 1, 0.3, 1)`), subtle interactive state transitions (`motion@12.4.7`), crisp scroll-progress hairline, full `prefers-reduced-motion` support.
