# REXORA — FRONTEND SETUP & DEVELOPMENT GUIDE
## Local Environment Instructions, NPM Scripts, Build Verification, and Tooling Standards

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-10  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 05  

---

## 1. Prerequisites

- **Node.js:** v18.0.0 or higher (Verified on Node v26.12.1)
- **NPM:** v9.0.0 or higher (Verified on npm 11.20.0)
- **Supported Browsers:** Chrome, Edge, Safari, Firefox (Chromium >= 120 recommended)

---

## 2. Quickstart Commands

```bash
# 1. Install production & developer dependencies
npm install

# 2. Launch Vite development server with HMR
npm run dev

# 3. Compile TypeScript without emitting code
npm run typecheck

# 4. Run ESLint across all source files
npm run lint

# 5. Build optimized production bundle
npm run build

# 6. Preview the production build locally
npm run preview
```

---

## 3. Visual QA & Test Automation

Rexora incorporates an automated visual testing script using Chrome headless and `puppeteer-core`:

```bash
# Ensure the preview server or dev server is running on port 4173
npm run preview -- --port 4173

# In a separate terminal, capture all visual QA screens
node scripts/capture-visual-qa.cjs
```

Screenshots are deposited into `design/screenshots/`:
- `01-app-shell-dark.png` — Default sovereign dark theme (1440x900)
- `02-drawer-inspection.png` — 32% contextual slide-over drawer
- `03-sidebar-collapsed.png` — 68px icon-only rail navigation
- `04-app-shell-light.png` — Independent light theme
- `05-analytics-charts.png` — Recharts SVG telemetry curves
- `06-mobile-shell.png` — Mobile handheld viewport (390x844) with sticky bottom navigation

---

## 4. Key Global Shortcuts in Development

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `⌘K` / `Ctrl+K` | Open / Close Command Palette Search | Global |
| `⌘W` / `Ctrl+W` | Open Workspace Switcher Dropdown | Global |
| `⌘B` / `Ctrl+B` | Toggle Sidebar Collapse (240px $\leftrightarrow$ 68px) | Global |
| `Esc` | Close Active Overlay / Drawer / Modal | Global |
