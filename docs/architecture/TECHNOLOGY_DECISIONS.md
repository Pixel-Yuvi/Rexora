# REXORA — Technology Decisions & Architectural Rationales

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Effective Date:** 2026-11-09

---

## 1. Approved Technology Stack

| Layer | Selected Technology | Version Target | Rationale | Alternatives Evaluated |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | **React** | 19.x | Industry standard component model, rich ecosystem, maximum performance with Vite HMR. | Next.js (Rejected: unnecessary SSR complexity for dashboard SPA), Vue, Svelte. |
| **Frontend Bundler** | **Vite** | 6.x | Instant development cold-start, lightning HMR, optimized Rollup production builds. | Webpack (Slow, legacy), Turbopack. |
| **Language** | **TypeScript** | 5.x | End-to-end type safety, self-documenting code, contract validation between client & server. | Vanilla JavaScript (Unacceptable for enterprise apps). |
| **Styling** | **Tailwind CSS** | 4.x / 3.4 | Utility-first CSS, predictable design tokens, zero CSS runtime overhead, dark mode class support. | Styled-components (Runtime overhead), Emotion. |
| **Icons** | **Lucide React** | Latest | Consistent 24x24 SVG stroke aesthetic, lightweight tree-shaking, broad coverage. | Heroicons, FontAwesome (Heavy). |
| **Motion & Animation** | **Motion (Framer Motion)** | Latest | Physics-based spring curves, declarative exit/enter orchestration, layout animations. | Raw CSS keyframes (Fragile), GSAP (Overkill for UI transitions). |
| **Data Visualization** | **Recharts** | Latest | React-native SVG charting, responsive containers, customizable dark tooltips and curves. | Chart.js, D3 (Too low-level for rapid UI development). |
| **Backend Runtime** | **Node.js** | 26.x (LTS compatible) | High throughput asynchronous I/O, vast npm ecosystem, seamless TypeScript support. | Deno, Bun. |
| **Backend Framework** | **Express** | 4.x / 5.x | Minimalist, predictable middleware chain, battle-tested production reliability. | Fastify, NestJS (Unnecessary abstraction overhead). |
| **Database Engine** | **PostgreSQL** | 15+ (Supabase) | ACID compliance, JSONB support, powerful indexing, robust RLS security model. | MySQL, MongoDB (Weak transactional consistency for analytics). |
| **Database & Auth Platform** | **Supabase** | Cloud | Managed PostgreSQL, built-in GoTrue auth, Row Level Security, Realtime CDC, and Storage. | Firebase (NoSQL schema limits), AWS RDS + Cognito (High operational burden). |
| **Frontend Hosting** | **Netlify** | Edge CDN | Native Git continuous integration, edge routing, custom headers, zero-maintenance SPA hosting. | Vercel, AWS S3 + CloudFront. |
| **Browser Testing** | **Playwright** | Latest (`@playwright/cli`) | Cross-browser Chromium/WebKit/Firefox automation, accessibility snapshotting, robust CLI. | Cypress, Selenium. |

---

## 2. Architectural Boundaries & Anti-Patterns

1. **Rejection of Next.js for Frontend:** While design references like Aniq-UI utilize Next.js, Rexora's dashboard is a dynamic, authenticated single-page application. Migrating to Next.js would introduce server-rendering complexity, hydration overhead, and deployment friction on Netlify without any SEO benefits for a private SaaS dashboard.
2. **Rejection of File-Based Persistence:** Storing application data or session tokens in JSON files leads to data corruption, race conditions, and inability to scale horizontally. All persistent state resides exclusively in PostgreSQL.
3. **No Stateful Serverless Daemons:** Netlify functions are ephemeral and terminate after each request. Background queues and scheduled post triggers must be executed by reliable scheduler engines or Supabase database triggers, not long-running function loops.
