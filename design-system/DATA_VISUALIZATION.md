# REXORA — DATA VISUALIZATION & ANALYTICS SPECIFICATION
## Recharts Design Language, Palette Semantics, Gridlines, Tooltips, and Heatmap Contracts

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Chart Library:** Recharts (`recharts` v2.15+)  

---

## 1. Visual Philosophy & Recharts Standards

Data visualizations in Rexora serve operational decision-making, not aesthetic ornamentation. Every chart is engineered for high information density, rapid scanning, and precise cursor inspection.

### 1.1 Non-Negotiable Visualization Rules
1. **Zero 3D Charts or Bevels:** 3D bar or pie charts distort geometric proportions and are strictly prohibited.
2. **Consistent Color Semantics:**
   - **Teal (`#23C7AD`):** Total Reach, Impressions, Cross-Channel Totals.
   - **Emerald (`#20C878`):** Organic Engagements, Likes, Positive Growth, Follower Gains.
   - **Cyan (`#55A9DE`):** Video Views, Watch Time, Stream Telemetry.
   - **Amber (`#EBAF54`):** Scheduled Queue Cadence, Pending Actions.
   - **Crimson (`#E65C69`):** Follower Losses, Failed Dispatches, Negative Sentiment.
3. **Subtle Gridlines:** Gridlines must never compete with data curves (`stroke="rgba(27, 50, 49, 0.5)"`, `strokeDasharray="3 3"`).
4. **Tabular Numeral Axis Labels:** Y-axis and X-axis tick labels enforce `font-size: 11px`, `fill: #92A8A4`, `font-variant-numeric: tabular-nums`.

---

## 2. Recharts Component Specifications

### 2.1 Multi-Line Audience Growth Area Chart (`CHART-Area`)
- **Container:** Bento Card (Span 8 cols), fixed height `320px`.
- **Area Fill:** Dual-stop linear gradient (`#23C7AD` opacity 0.35 at 0% to opacity 0.00 at 100%).
- **Line Stroke:** `#23C7AD` with `strokeWidth={2.5}` and subtle dot indicator on active hover.
- **Reference Lines:** Average benchmark horizontal dashed line in `#92A8A4`.

### 2.2 Channel Distribution Donut Chart (`CHART-Donut`)
- **Inner Radius:** `65%` | **Outer Radius:** `85%`.
- **Center Callout:** Displays bold total metric (`1.42M`) and label (`Total Audience`).
- **Slices:**
  - YouTube: `#FF0000` (Red)
  - Instagram: `#E1306C` (Magenta)
  - Facebook: `#1877F2` (Blue)
- **Interactive Legend:** Clicking a legend item toggles the visibility of that channel's slice.

### 2.3 Optimal Posting Time Heatmap (`CHART-Heatmap`)
- **Matrix:** 7 Days (Y-Axis: Mon to Sun) $\times$ 24 Hours (X-Axis: 00:00 to 23:00).
- **Cell Rendering:** Rectangular cells (`h-6`, rounded-sm) with color density mapping:
  - 0%–20% engagement: `#0A1415` (flat surface)
  - 21%–50% engagement: `rgba(35, 199, 173, 0.20)`
  - 51%–80% engagement: `rgba(35, 199, 173, 0.50)`
  - 81%–100% peak engagement: `#23C7AD` with soft outer glow.
- **Star Badge:** Cell with absolute highest engagement displays a tiny gold/teal star icon.

---

## 3. Tooltip & Inspection Flyout Contract

When a user hovers over any chart point or bar, the tooltip renders with zero flicker:
```tsx
export const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#101E1F] border border-[#23C7AD]/40 rounded-xl p-3 shadow-xl backdrop-blur-md">
      <p className="text-xs font-mono text-[#92A8A4] mb-1">{label}</p>
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center justify-between gap-4 text-xs font-semibold py-0.5">
          <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
            <span className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}:
          </span>
          <span className="font-mono text-[#F5FAF9] tabular-nums">
            {entry.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};
```
