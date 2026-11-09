# REXORA — GROUND STATE PROMPT 05
## Frontend Foundation, Vite Scaffolding, Design Token Configuration and Application Shell

---

### 1. Objective
Scaffold the production frontend application inside `client/` using React 19, TypeScript, and Vite. Integrate the complete design token library into Tailwind CSS, configure font families (Inter / Geist), establish the application directory structure, implement the foundational layout shell (collapsible sidebar, command header, workspace switcher), configure client routing, and verify a zero-warning TypeScript compilation and Vite production build.

---

### 2. Context
This stage marks the transition from specifications into executable software. Rexora rejects template bloat and heavy fullstack framework dependencies in favor of a clean, high-performance Vite Single Page Application. The foundation must establish strict TypeScript types, reusable UI atoms (buttons, inputs, cards, badges), layout shells, and dark mode classes that strictly adhere to `design-system/MASTER.md`.

---

### 3. Relevant Skills
- `react-best-practices` (React 19 hooks, component boundaries, bundle optimization)
- `ui-ux-pro-max` (Tailwind token integration and responsive layout structure)
- `web-design-guidelines` (Keyboard navigation, skip links, semantic HTML tags)

---

### 4. Implementation Instructions
1. **Initialize Vite Application:**
   - Initialize inside `client/`:
     ```bash
     npm create vite@latest client -- --template react-ts
     ```
   - Install core production dependencies:
     ```bash
     cd client
     npm install lucide-react clsx tailwind-merge motion recharts
     npm install -D tailwindcss @tailwindcss/vite
     ```
2. **Tailwind & Design Token Configuration:**
   - Configure Tailwind with CSS custom properties from `design-system/TOKENS.md`.
   - Ensure dark mode classes (`dark:bg-canvas`, `dark:border-subtle`, `dark:text-primary`) map 1:1 to defined color tokens.
   - Import Google Fonts (Inter or Geist) into `index.html`.
3. **Directory Structure Setup (`client/src/`):**
   - `components/ui/` (Atomic primitives: Button, Input, Card, Badge, Modal, Dropdown, Table)
   - `components/layout/` (Sidebar, Header, AppShell, WorkspaceNav)
   - `pages/` (DashboardPage, CalendarPage, PostsPage, ComposePage, AnalyticsPage, SettingsPage)
   - `hooks/` (useWorkspace, useTheme, useDebounce, useMediaQuery)
   - `services/` (apiClient, supabaseClient)
   - `types/` (workspace, post, user, socialAccount, analytics)
   - `routes/` (Route definition tree)
4. **Implement Foundational Application Shell:**
   - `AppShell.tsx`: Responsive layout managing sidebar collapse state, header breadcrumbs, user avatar dropdown, and `<Outlet />` content viewport.
   - `Sidebar.tsx`: Navigation items with Lucide icons, dynamic active indicator glow (`#10B981` / `#14B8A6`), collapsed tooltip mode, and brand logo lockup.
   - `Header.tsx`: Workspace dropdown switcher, global quick action button ("+ New Post"), notification bell, and search bar.
5. **Verify Build & Compilation:**
   - Run TypeScript type-checker: `npm run build` or `npx tsc --noEmit`.
   - Ensure 0 errors and zero untyped `any` exports.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 04.
- Node.js (v26.12.1) and npm (11.20.0).
- Approved design system in `design-system/MASTER.md`.
- Universal Logo in `assets/branding/rexora-logo-universal.png`.

---

### 6. Deliverables
1. Working `client/` application with `package.json`, `vite.config.ts`, and `tsconfig.json`.
2. Fully configured Tailwind theme with Rexora dark mode tokens.
3. Functional `AppShell`, `Sidebar`, and `Header` layout components.
4. Client router configuration with placeholder route views.
5. Successful production build in `client/dist/`.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] `client/` builds cleanly with `npm run build` without TypeScript errors or missing imports.
- [ ] Dark obsidian theme active by default with correct background and border tokens.
- [ ] Sidebar collapses smoothly between expanded (240px) and icon-only (64px) states.
- [ ] Brand logo cleanly rendered in sidebar header.
- [ ] Zero Next.js or third-party bloated dashboard dependencies.

---

### 8. Verification Commands
```bash
# 1. Test TypeScript compilation
cd client
npm run build

# 2. Verify dist folder output exists
Test-Path dist\index.html
```

---

### 9. Expected Test Evidence
- Clean terminal output from `vite build` indicating successful bundle emission without warnings.
- Generated `client/dist/` containing optimized JS and CSS bundles.

---

### 10. Failure Conditions
- Build failures, unhandled TypeScript errors, or broken imports.
- Light mode default styling that violates the dark obsidian direction.
- Hardcoding raw hex values in components instead of semantic Tailwind token classes.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(client): scaffold react 19 vite frontend with app shell and dark tokens`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 06.
