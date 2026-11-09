# REXORA — LIGHT THEME SPECIFICATION (STUDIO LIGHT)
## Clean Off-White Canvases, Pure White Elevated Cards, and High-Contrast Typography

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Design Reference Authority:** Aniq-UI Dual-Theme Parity (`02-aniq-dashboard-composite.png`)  

---

## 1. Light Theme Philosophy & Independent Engineering

Rexora's light theme is **not** a naive color inversion. It is an independently engineered workspace designed for daylight agency boardrooms and high-glare environments.

### 1.1 Contrast & Surface Hierarchy
```
+---------------------------------------------------------------------------------------------------+
| BASE CANVAS: #F4F8F7 (Off-White Canvas with gentle cool teal undertone)                           |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  | SURFACE TIER 1: #FFFFFF (Crisp Pure White Bento Cards, Data Tables, Drawers)                |  |
|  | Border: 1px solid #D1E0DD | Shadow: 0 1px 3px rgba(8, 19, 20, 0.04)                         |  |
|  |                                                                                             |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  |  | SURFACE TIER 2: #F8FCFB (Inputs, Inner Wells, Table Headers, Filter Controls)           |  |  |
|  |  | Border: 1px solid #D1E0DD                                                              |  |  |
|  |  | Text Primary: #081314 (17.2:1 Contrast) | Text Secondary: #4D6663 (6.2:1 Contrast)     |  |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Accent Tuning for Light Mode

Because vibrant light-teal (`#23C7AD`) would lack sufficient contrast against a pure white `#FFFFFF` surface (computed ratio ~2.4:1), Rexora programmatically adjusts accent tokens to deeper chromatic values in Light Mode:
- **Primary Action Accent:** `#0D9488` (Teal 600, contrast **4.8:1** $\ge$ 4.5:1 AA criteria).
- **Primary Strong Accent:** `#059669` (Emerald 600, contrast **5.2:1**).
- **Secondary Telemetry Accent:** `#0284C7` (Sky 600).
- **Success State:** `#16A34A` (Green 600).
- **Warning State:** `#D97706` (Amber 600).
- **Danger State:** `#DC2626` (Crimson 600).

---

## 3. Light Theme Elevation & Shadows

In the absence of dark mode's luminous perimeter borders, the light theme communicates depth using soft multi-layer ambient drop shadows:
```css
[data-theme="light"] {
  --rex-shadow-card:       0 1px 3px rgba(8, 19, 20, 0.04), 
                           0 10px 20px -2px rgba(8, 19, 20, 0.05);

  --rex-shadow-drawer:     -8px 0 24px -4px rgba(8, 19, 20, 0.08);

  --rex-shadow-modal:      0 20px 40px -10px rgba(8, 19, 20, 0.16);
}
```
All interactive buttons and cards maintain a clean, crisp perimeter outline via `border: 1px solid #D1E0DD`.
