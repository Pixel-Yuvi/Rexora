# REXORA — TYPOGRAPHY SYSTEM SPECIFICATION
## Font Architecture, Hierarchy, Monospace Data Telemetry, and Responsive Sizing Rules

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `ui-ux-pro-max`, `web-design-guidelines`  

---

## 1. Font Family Architecture

Rexora pairs a high-legibility geometric sans-serif for UI interactions with a tabular-num monospace font for financial and social telemetry:

### 1.1 Primary UI Font: Inter / Plus Jakarta Sans
- **Family:** `Inter`, `Plus Jakarta Sans`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `sans-serif`
- **Application:** All headings, navigation labels, button text, table cells, form inputs, tooltips, and dialog copy.
- **Characteristics:** Tall x-height, distinct letterforms (avoiding $1$, $l$, $I$ confusion), wide language support, and optimized rendering on dark OLED canvases.

### 1.2 Data Telemetry & Code Font: JetBrains Mono / Fira Code
- **Family:** `JetBrains Mono`, `Fira Code`, `ui-monospace`, `"SFMono-Regular"`, `monospace`
- **Application:** KPI metric display numbers, Post IDs (`POST-84920`), ISO timestamps, character counters, JSON diffs, and API tokens.
- **Rule:** All numbers in tables, charts, and metrics **must** enable `font-variant-numeric: tabular-nums` to ensure columns align without jitter during real-time value updates.

---

## 2. Complete Typographic Hierarchy & Scale

| Token Name | Family | Size (px / rem) | Line Height | Weight | Letter Spacing | Application |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **`font-display-2xl`** | Sans | `36px` / `2.25rem` | `44px` | 800 | `-0.03em` | Hero marketing titles, major milestones |
| **`font-display-xl`** | Sans | `28px` / `1.75rem` | `36px` | 700 | `-0.025em` | Dashboard primary page title (`Overview`, `Analytics`) |
| **`font-heading-lg`** | Sans | `22px` / `1.375rem` | `28px` | 600 | `-0.02em` | Section headers, modal titles, drawer record title |
| **`font-heading-md`** | Sans | `18px` / `1.125rem` | `24px` | 600 | `-0.015em` | Bento card headers, table action headers |
| **`font-body-lg`** | Sans | `16px` / `1.0rem` | `24px` | 500 | `0.0em` | Content Studio post composer textarea |
| **`font-body-md`** | Sans | `14px` / `0.875rem` | `20px` | 400 | `0.0em` | Standard data table cells, form labels, body text |
| **`font-body-sm`** | Sans | `13px` / `0.8125rem` | `18px` | 400 | `0.005em` | Metadata descriptions, secondary comments |
| **`font-caption`** | Sans | `12px` / `0.75rem` | `16px` | 400 | `0.01em` | Form helper text, relative timestamps (`2m ago`) |
| **`font-micro`** | Sans | `11px` / `0.6875rem` | `14px` | 600 | `0.06em` | Uppercase status pill badges, table column headers |
| **`font-metric-stat`** | Mono | `28px` / `1.75rem` | `32px` | 700 | `-0.02em` | Bento KPI primary numbers (`1.42M`, `48 Posts`, `4.85%`) |
| **`font-mono-data`** | Mono | `13px` / `0.8125rem` | `18px` | 500 | `0.02em` | Post IDs, ISO timestamps, token hashes |

---

## 3. Numeric & Telemetry Scanning Rules

1. **Tabular Figures by Default:**  
   ```css
   .tabular-nums {
     font-variant-numeric: tabular-nums;
     font-feature-settings: "tnum" 1;
   }
   ```
   Ensures that figures like `111,111` and `888,888` occupy identical character widths in data tables and analytics counters.
2. **Compact K/M/B Abbreviation Standard:**  
   - Figures $\ge 1,000,000$ format as `1.42M` (one or two decimal precision).
   - Figures $\ge 1,000$ format as `12.8K`.
   - Figures $< 1,000$ format as raw integers (`892`).
3. **No Decorative Superscripts:**  
   Avoid tiny baseline shifts or decorative script fonts that impede scanning on dense operations displays.

---

## 4. Responsive Typography Scale

On mobile viewports ($< 768\text{px}$), the typography scale fluidly compresses to maintain layout balance:
- `font-display-2xl` scales down from `36px` to `28px`.
- `font-display-xl` scales down from `28px` to `22px`.
- `font-heading-lg` scales down from `22px` to `18px`.
- Body text remains pegged at `14px` (never scale body below 14px on mobile to prevent iOS auto-zoom on input focus).
