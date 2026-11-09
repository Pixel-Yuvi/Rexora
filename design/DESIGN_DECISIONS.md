# REXORA — ARCHITECTURAL DESIGN DECISIONS
## Non-Negotiable System Contracts, Color Tokens, Typography, and Component Conventions

**Generated:** 2026-11-09  
**Status:** Approved & Enforced  
**Governing Standard:** Ground State Architecture  

---

### 1. Core Design Philosophy

1. **Obsidian Dark as Sovereign Default:**  
   The primary visual identity is derived directly from `01-primary-dark-dashboard.png`. True deep blacks (`#090A0F`), charcoal elevation tiers (`#0D0F17`, `#161926`), and teal/emerald atmospheric radial backlights define the core operational command center.
2. **Dual-Theme Fidelity:**  
   Inspired by `02-aniq-dashboard.png`, all UI components must bind strictly to CSS custom properties / semantic tokens so that switching between Dark and Light mode is instantaneous, zero-flash, and visually pristine.
3. **Information Density with Structural Calm:**  
   High data density (bento metrics, tabular queues, analytics charts) is balanced with 24px container padding, 12px card gaps, and clean 1px borders. No cluttered dashboards.
4. **Universal Bull Horns Signature Accent:**  
   The handcrafted geometric "R" with bull horns (`assets/branding/rexora-logo-universal.png`) defines the brand mark. The vibrant crimson (`#DC2626` / `#EF4444`) is utilized strategically for primary brand signifiers, live badges, urgent system alerts, and destructive actions.

---

### 2. Semantic Color Token System

```
                  =======================================================
                  DARK THEME (Default)           LIGHT THEME (Studio)
                  =======================================================
Background Canvas  #090A0F (Obsidian)             #F8FAFC (Slate Light)
Card Surface 1    #0D0F17 (Deep Navy)            #FFFFFF (Pure White)
Card Surface 2    #161926 (Elevated Well)        #F1F5F9 (Subtle Muted)
Card Surface 3    #1F2438 (Interactive)          #E2E8F0 (Border/Active)
Border Subtle     rgba(255,255,255,0.07)         rgba(0,0,0,0.08)
Border Focus      #14B8A6 (Teal Glow)            #0D9488 (Teal Dark)
Text Primary      #F8FAFC (White 98%)            #0F172A (Deep Slate)
Text Secondary    #94A3B8 (Slate 400)            #475569 (Slate 600)
Text Muted        #64748B (Slate 500)            #94A3B8 (Slate 400)
                  =======================================================
                  ACCENT TOKENS (Shared Brand Space)
                  =======================================================
Brand Primary     #14B8A6 (Teal 500)             #0D9488 (Teal 600)
Brand Glow        rgba(20,184,166,0.18)          rgba(13,148,136,0.12)
Brand Secondary   #10B981 (Emerald 500)          #059669 (Emerald 600)
Brand Mark Red    #DC2626 (Crimson 600)          #DC2626 (Crimson 600)
Warning / Pending #F59E0B (Amber 500)            #D97706 (Amber 600)
Destructive       #EF4444 (Red 500)              #DC2626 (Red 600)
YouTube Red       #FF0000                        #FF0000
Instagram Magenta #E1306C                        #E1306C
Facebook Blue     #1877F2                        #1877F2
```

---

### 3. Typography Architecture

- **Primary UI Sans:** `Inter`, `Plus Jakarta Sans`, system fallback (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Data & Metric Monospace:** `JetBrains Mono`, `ui-monospace`, monospace (used for Post IDs, timestamps, character counters, analytics percentages, and API keys).
- **Scale Hierarchy:**
  - `Display / Hero`: 32px / 40px line-height, font-weight 700.
  - `Page Title (h1)`: 24px / 32px line-height, font-weight 700.
  - `Card Header (h2)`: 18px / 26px line-height, font-weight 600.
  - `Section Label (h3)`: 14px / 20px line-height, font-weight 600, tracking-wide.
  - `Body Regular`: 14px / 20px line-height, font-weight 400.
  - `Body Small / Caption`: 12px / 16px line-height, font-weight 400.
  - `Micro Tag / Badge`: 11px / 14px line-height, font-weight 600, uppercase, tracking-wider.

---

### 4. Spacing, Geometry & Component Conventions

1. **Card Border Radii:**
   - Outer Bento Cards: `rounded-2xl` (`16px`).
   - Modal Dialogs & Inspection Drawers: `rounded-2xl` (`16px`).
   - Form Inputs, Buttons & Dropdowns: `rounded-xl` (`12px`).
   - Tags, Status Badges & Pill Buttons: `rounded-full` (`9999px`).
   - Checkboxes & Avatars: `rounded-lg` (`8px`) or `rounded-full` for user avatars.
2. **Elevation & Specular Highlighting:**
   - Dark mode cards utilize a subtle `1px solid rgba(255, 255, 255, 0.07)` perimeter border.
   - Active or hovered cards introduce a specular teal gradient border (`rgba(20, 184, 166, 0.4)`).
   - Glassmorphic panels apply `backdrop-blur-md` with `bg-[#0D0F17]/80`.
3. **Sidebar Geometry:**
   - Expanded: `width: 240px`.
   - Collapsed (Icon rail): `width: 68px`.
   - Fixed height `100vh` with independent scrolling for navigation items.
4. **Contextual Detail Drawer Geometry:**
   - Width: `340px` (responsive collapse to bottom sheet on viewports `< 1024px`).
   - Sticky pinned right container with smooth exit/enter slide animations powered by Framer Motion.
