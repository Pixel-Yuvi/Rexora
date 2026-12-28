> [!IMPORTANT]
> **SUPERSEDED:** This historical *Obsidian Slate / Bricolage Grotesque* specification has been superseded by the canonical **Night Grove / Day Grove** design system in [`../../DESIGN.md`](../../DESIGN.md) and the Google Stitch V2 exports in [`../design/stitch-exports/`](../design/stitch-exports/MANIFEST.json). Historical notes below are preserved unchanged for audit provenance.

# REXORA — Design Philosophy & Experience Contract

**Identity:** Obsidian Slate, AMOLED True Black & Customizable Green/Red Gradient — Next.js 15 App Router + Anime.js v4 + Paperclip Operational Control Plane + Impeccable Design Craft  
**Dark & AMOLED Surfaces:** `#090A0D` (Obsidian) / `#000000` (AMOLED OLED) · `#101217` / `#050608` (Surface) · `#232834` / `#1A1F29` (Border) · `#EFF1F5` (Primary Text) · `#6FA397` (Muted Sage) or `#22C55E` / `#EF4444` (Customizable Green × Red Gradient Aura)  
**Light Polarity:** `#F7F8FA` (Studio Canvas) · `#FFFFFF` (Surface) · `#F0F2F5` (Elevated) · `#0F141B` (Primary Text) · `#2B6B5F` (Muted Sage)  
**Typography (`next/font/google`):** `Bricolage Grotesque` (`--font-display`) · `DM Sans` (`--font-sans`) · `JetBrains Mono` (`--font-mono`, `tabular-nums`)

---

## 1. Visual & Interaction Principles

1. **Hairline Architecture Over Nested Cards:** Crisp `1px solid var(--color-border)` separators (`divide-y` / unified metric strips) rather than card-inside-card chrome or repetitive ambient gradients.
2. **Tabular Data Precision:** All timestamps (`Asia/Kolkata` + workspace zone), telemetry counters, and metering columns use `JetBrains Mono` with `tabular-nums`, plus `text-wrap: balance` on headings and `text-wrap: pretty` on body copy.
3. **Asymmetric Purpose & Clean Provenance:** Every overview/studio block reflects live store/server state with explicit `SANDBOX DEMO` vs `LIVE DATABASE` provenance badges and an interactive `assistant-ui` drafting rail inside Content Studio.
4. **GPU-Safe Anime.js v4 Motion:** Compositor-only (`transform`, `opacity`, `clip-path`) timelines via `src/lib/motion.tsx` + `src/styles/globals.css`, strictly respecting `prefers-reduced-motion`.
5. **WCAG 2.2 AA & Multi-Platform Readiness:** Minimum `4.5:1` contrast, `44×44px` touch targets, visible `focus-visible` rings + `caret-color`, plus Settings panels for idempotent usage metering and `Puck`-style mobile JSON block composition (see `MOBILE_ARCHITECTURE.md`).

---

## 2. Information Architecture (5-Group Sidebar)

Aligned with Part 5.4 and `src/components/layout/Sidebar.tsx`:

* **Workspace:** `Overview`, `Analytics`, `Accounts`
* **Publishing:** `Content Studio`, `Calendar`, `Posts`, `Approvals`
* **Assets:** `Media Library`, `Creative Studio` *(modular motion & promo generator)*
* **Collaboration:** `Team`, `Chat`, `Notifications`, `Activity Log`
* **Management:** `Reports`, `Settings`

Plus global Quick Create CTA (`Draft Post`) and `Cmd/Ctrl+K` **Command Palette**.
