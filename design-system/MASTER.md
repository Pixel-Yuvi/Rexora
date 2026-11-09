# REXORA — MASTER DESIGN SYSTEM SPECIFICATION
## The Definitive Visual, Structural, and Component Contract for Rexora

**Document Version:** 1.0.0  
**Status:** Canonical Source of Truth  
**Generated Date:** 2026-11-09  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `ui-ux-pro-max`, `web-design-guidelines`, `review-animations`  

---

## 1. Brand Identity & Psychological Tone

Rexora is an enterprise-grade, high-cadence social operations command center designed for marketing agencies, brand teams, and digital creator studios.

The brand persona is defined by three pillars:
1. **Momentum & Power:** Anchored by the **Universal Bull Horns Logo** (`assets/branding/rexora-logo-universal.png`), a handcrafted modern geometric "R" adorned with upward-curving horns on a crimson field (`#DC2626`). It represents aggressive growth, resilience, and operational dominance.
2. **Obsidian Precision:** True deep OLED black canvases (`#090A0F`), charcoal elevated surfaces (`#0D0F17`, `#161926`), and razor-sharp 1px structural borders (`rgba(255, 255, 255, 0.07)`).
3. **Atmospheric Illumination:** Ambient teal (`#14B8A6`) and emerald (`#10B981`) backlights that elevate the visual plane from a flat tool into a living, high-frequency command console.

---

## 2. Structural Layout Architecture (The Aniq-Bento Fusion)

Rexora's layout merges the high-density data tables and sticky inspection drawers of Reference 01 (`01-primary-dark-dashboard.png`) with the 12-column Bento-grid cards of Aniq-UI (`02-aniq-dashboard.png`).

```
+---------------------------------------------------------------------------------------------------+
|  [Logo] [Workspace: Acme Agency v]  | [Breadcrumb: Dashboard > Queue]  | [Search ⌘K] [🔔] [Avatar]|
+-------------------------------------+----------------------------------+--------------------------+
|  [▦ Overview]                       | 12-COLUMN RESPONSIVE BENTO GRID CONTAINER                   |
|  [✍ Content Studio]                 |                                                          |
|  [📅 Calendar]                      | [ Col 1-4: KPI Stat 1 ] [ Col 5-8: KPI Stat 2 ] [ ... ]   |
|  [📋 Publishing Queue] (Active)      +----------------------------------------------------------+
|  [📊 Analytics Bento]               | MASTER TABLE AREA (68% Width)   | CONTEXTUAL DETAIL DRAWER |
|  [🗄 Media Vault]                   | Filter Tabs: [All] [Queued] ... | POST-AA908233 (32% Width)|
|  [💬 Social Inbox]                  | [ ] Post ID  Channel  Status    | Status: [Scheduled]      |
|  [👥 Team & Roles]                  | [ ] P-01     YouTube  [Publ]    | Scheduled: 18:30 GMT     |
|  [🔗 Channel Accounts]              | [ ] P-02     Insta    [Queu]    | Live Device Preview      |
|  [⚙ Settings]                       | [ ] P-03     Facebook [Pend]    | +----------------------+ |
|                                     |                                 | | Subtotal / Reach     | |
|  +-------------------------------+  |                                 | +----------------------+ |
|  | Discover New Features!        |  | 1-14 of 300   < 1 2 3 .. 30 >   | [Edit Post] [Reschedule] |
|  +-------------------------------+  +---------------------------------+--------------------------+
```

---

## 3. Core Color & Surface Hierarchy

### 3.1 Dark Theme (Default Sovereign State)
- **Canvas Base:** `#090A0F` — True black with zero blue tint wash.
- **Surface Elevation 1 (Cards, Main Panels):** `#0D0F17` — Deep charcoal providing 18:1 contrast with pure white text.
- **Surface Elevation 2 (Inputs, Wells, Search):** `#161926` — Deep slate-navy.
- **Surface Elevation 3 (Active Item Tiles, Badges):** `#1F2438` — Elevated interactable surface.
- **Atmospheric Teal Aura:** `radial-gradient(ellipse 70% 45% at 50% -15%, rgba(20, 184, 166, 0.16), rgba(9, 10, 15, 0) 70%)`.
- **Primary Accent:** `#14B8A6` (Teal 500) & `#10B981` (Emerald 500).
- **Brand Signature Accent:** `#DC2626` (Crimson Red) & `#EF4444` (Vibrant Red).

### 3.2 Light Theme (Studio Mode)
- **Canvas Base:** `#F8FAFC` (Slate 50).
- **Surface Elevation 1:** `#FFFFFF` (Pure White).
- **Surface Elevation 2:** `#F1F5F9` (Slate 100).
- **Borders:** `rgba(0, 0, 0, 0.08)`.
- **Text Primary:** `#0F172A` (Slate 900).

---

## 4. Typography Rules

- **Heading & UI Font:** `Inter`, `Plus Jakarta Sans`, system sans-serif.
- **Data & Telemetry Font:** `JetBrains Mono`, `Fira Code`, monospace.
- **Scale:**
  - `Display Large`: 32px / 40px (Hero & Top Page Titles).
  - `Card Header`: 18px / 26px (Bento Card Titles).
  - `Body Regular`: 14px / 20px (Table Rows, Form Labels).
  - `Caption`: 12px / 16px (Metadata, Timestamps).
  - `Micro Tag`: 11px / 14px (Uppercase Status Pills, Tracking-wider).
  - `Metric Value`: 28px / 32px (Bento KPI bold data figures).

---

## 5. Component Anatomy & Specifications

### 5.1 Primary Button
- Height: `40px` (`rounded-xl` or `rounded-full`).
- Background: `#14B8A6` (Teal) or `#DC2626` (Brand Crimson).
- Text: Pure white `#F8FAFC`, font-weight `600`, font-size `14px`.
- Hover: Specular lift `translateY(-1px)` with drop glow `0 4px 16px rgba(20, 184, 166, 0.3)`.

### 5.2 Status Pill Badges
- Height: `24px`, padding `0 10px`, `rounded-full`.
- **`Published`:** Text `#10B981`, background `rgba(16, 185, 129, 0.12)`.
- **`Scheduled`:** Text `#14B8A6`, background `rgba(20, 184, 166, 0.12)`.
- **`Pending Approval`:** Text `#F59E0B`, background `rgba(245, 158, 11, 0.12)`.
- **`Failed`:** Text `#EF4444`, background `rgba(239, 68, 68, 0.12)`.

### 5.3 Contextual Detail Inspection Drawer
- Fixed width: `340px` on desktop, sticky pinned to right viewport margin.
- Smooth slide enter: `transform: translateX(0)` with Framer Motion spring (`damping: 28, stiffness: 350`).
- Content blocks: Header with ID (`POST-AA908233`), close `✕`, key-value telemetry grid, financial/reach summary card, and full-width pill action buttons.

---

## 6. Motion & Animation Standards

- **Interactive Hover:** `150ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Drawer Slide-Over:** `250ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Calendar Drag-Drop:** Smooth spring physics without layout jumps.
- **Accessibility:** Strict `@media (prefers-reduced-motion: reduce)` compliance rendering static states without animations.
