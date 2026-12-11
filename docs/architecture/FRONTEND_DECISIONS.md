# REXORA — FRONTEND ARCHITECTURAL DECISIONS (FED-001 THROUGH FED-006)
## Record of Frontend Architectural Decisions, Design System Codification, and Service Abstraction

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-10  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 05  

---

## FED-001: Vite 6 Single Page Application Architecture
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Rexora requires maximum developer velocity, instant client routing, sub-second HMR, and clean static edge deployment on Netlify.
- **Decision:** Scaffold the application as a pure Vite 6 React 19 Single Page Application. Next.js and server-rendered frameworks are rejected to eliminate unnecessary vendor lock-in, cold-start latencies, and complicated hydration boundaries.
- **Consequences:** The client bundle compiles to static assets (`dist/`) that deploy directly to Netlify's global edge network with single-rule SPA fallback (`/* -> /index.html 200`).

---

## FED-002: Semantic CSS Custom Properties with Tailwind CSS
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Rexora requires an independent dual-theme system (Sovereign Dark and Independent Light) with strict contrast compliance (WCAG 2.2 AA).
- **Decision:** All colors are defined as CSS custom properties (`--color-background`, `--color-surface`, `--color-primary`, etc.) in `src/styles/globals.css` and bound directly to Tailwind classes in `tailwind.config.ts`.
- **Consequences:** Components utilize semantic classes (`bg-background`, `bg-surface`, `text-foreground`, `border-border`). Theme switching is instantaneous by adding or removing the `.dark` class on `document.documentElement` with zero component tree re-renders or CSS duplication.

---

## FED-003: Headless Radix Primitives for Accessible Atoms
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Building bespoke modal dialogs, tooltips, and dropdown menus from scratch leads to focus trapping bugs, broken screen reader announcements, and poor mobile ergonomics.
- **Decision:** Adopt official unstyled `@radix-ui/react-*` headless primitives (Dialog, DropdownMenu, Tooltip, Switch, Checkbox) and wrap them with Rexora design system styling and Tailwind classes.
- **Consequences:** Guarantees 100% WCAG 2.2 Level AA compliance out of the box, with built-in keyboard navigation, ARIA attributes, and automatic dismissal on Escape.

---

## FED-004: In-Memory Demo Adapter Pattern
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Frontend implementation must proceed rapidly without being blocked by backend or database deployment, but without hardcoding mock data directly inside React components.
- **Decision:** Establish typed service interfaces (`IWorkspaceService`, `IPostService`, `IChannelService`, `IAnalyticsService` in `src/services/types.ts`) and a concrete `DemoAdapter` (`src/adapters/demo-adapter.ts`).
- **Consequences:** Components consume service singletons (`postService.listPosts()`). When backend REST APIs and Supabase connectors are built in Stages 08–11, they can simply swap the demo adapter for an HTTP/Supabase adapter with zero component rewrites.

---

## FED-005: URL-Synchronized 32% Contextual Slide-Over Drawer
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Users reviewing 50 scheduled posts or analyzing top content must be able to inspect details without losing their pagination position or calendar viewport.
- **Decision:** Implement the 32% desktop slide-over drawer connected directly to `useSearchParams()` (`?drawer=entityType-id`).
- **Consequences:** Deep inspection is non-blocking. URLs are 100% shareable and bookmarkable across team members. On mobile screens (<768px), the drawer automatically transforms into an accessible 90vh draggable bottom sheet.

---

## FED-006: Dedicated Mobile Navigation & Touch Ergonomics
- **Date:** 2026-11-10
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** Social media operators frequently need to review queues, approve posts, or respond to urgent alerts from mobile devices. Desktop sidebar layouts become unusable when merely shrunken down.
- **Decision:** Implement a dedicated 5-destination bottom navigation bar (`BottomNav`) on screens `<768px` with an elevated center `⊕ Create` action and a slide-up navigation sheet for secondary modules.
- **Consequences:** Preserves 44×44px minimum touch targets and thumb ergonomics across all mobile devices.
