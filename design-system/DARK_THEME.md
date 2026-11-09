# REXORA — DARK THEME SPECIFICATION (DEFAULT SOVEREIGN STATE)
## OLED Obsidian Canvases, Deep Teal Card Surfaces, and Ambient Telemetry Illumination

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Design Reference Authority:** Primary Dark Reference (`01-primary-dark-dashboard.png`)  

---

## 1. Dark Theme Philosophy & Atmosphere

The dark theme is Rexora's sovereign operational default. It is engineered to minimize eye fatigue during high-cadence 10-hour creator sessions while maximizing the legibility of dense telemetry metrics and multi-platform media.

### 1.1 Contrast & Surface Hierarchy
```
+---------------------------------------------------------------------------------------------------+
| BASE CANVAS: #05090B (Near-Black OLED Canvas with subtle cyan/teal undertone)                     |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  | SURFACE TIER 1: #0A1415 (Standard Bento Cards, Data Tables, Contextual Drawer)               |  |
|  | Border: 1px solid #1B3231                                                                   |  |
|  |                                                                                             |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  |  | SURFACE TIER 2: #101E1F (Inputs, Inner Wells, Active Table Rows, Modal Containers)     |  |  |
|  |  | Border: 1px solid #23C7AD / #1B3231                                                   |  |  |
|  |  | Text Primary: #F5FAF9 (18.5:1 Contrast) | Text Secondary: #92A8A4 (6.8:1 Contrast)     |  |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Atmospheric Teal Radial Glow

Rexora avoids flat, monotone grey planes by utilizing an atmospheric radial gradient behind the main content area:
```css
.dark-theme-ambient-glow {
  background: radial-gradient(
    ellipse 75% 45% at 50% -15%,
    rgba(35, 199, 173, 0.16) 0%,
    rgba(20, 184, 138, 0.08) 45%,
    rgba(5, 9, 11, 0) 75%
  );
}
```
This ambient lighting produces a gentle specular illumination across the top borders of cards without compromising text contrast.

---

## 3. Dark Theme Chart & Visualization Gradients

Recharts area charts and bar charts on the dark canvas utilize dual-stop opacity fills:
- **Audience Growth Fill:**
  - `stop1`: `#23C7AD` (opacity `0.40`)
  - `stop2`: `#0A1415` (opacity `0.00`)
- **Stroke Line:** `#23C7AD` (stroke-width: 2.5px)
- **Grid Lines:** `rgba(27, 50, 49, 0.60)` (`strokeDasharray: "3 3"`)
- **Tooltip Container:** Background `#101E1F`, border `1px solid #23C7AD`, box-shadow `0 8px 24px rgba(0, 0, 0, 0.7)`.
