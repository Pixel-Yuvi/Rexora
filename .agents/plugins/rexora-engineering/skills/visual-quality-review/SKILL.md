---
name: visual-quality-review
description: Visual quality and design reference verification skill. Guides headless browser capture, screenshot analysis, and comparison against primary design references.
---

# Visual Quality Review Skill

This skill governs visual quality assurance, screenshot generation, and design fidelity auditing for Rexora.

## 1. Reference Sources
All visual reviews must evaluate against the official design assets:
- **Reference A:** `design/references/01-primary-dark-dashboard.png` (obsidian dark canvas, teal/emerald ambience, glow rings).
- **Reference B:** `design/references/02-aniq-dashboard-composite.png` (composition, top header, high-density tables, drawer inspection).

## 2. Automated Visual Capture Suite
Screenshots must be captured using headless browser automation (`playwright` or `scripts/capture-visual-qa.cjs`) against a production preview server:
```powershell
# Run visual capture suite
npm run build
npx playwright test e2e/visual-quality.spec.ts
```

## 3. Visual Audit Checklist
Inspect each captured screenshot across:
1. **Background & Elevation:** Canvas `#05090B`, elevated cards `#0A1415`, borders `#122426`.
2. **Ambient Glow:** Primary accents strictly cyan/teal (`#23C7AD`) and emerald (`#14B88A`).
3. **Typography:** Plus Jakarta Sans for headers, Inter for UI text, JetBrains Mono for metrics and timestamps.
4. **Layout Alignment:** Grid margins, gutter spacing, zero horizontal overflow blowouts.
5. **Interactive Controls:** Contrast of badges, button states, active navigation pills.
6. **Mobile Adaptability:** Clean reflow, bottom navigation, touch targets ≥ 44 × 44px.
