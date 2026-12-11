# REXORA — System Architecture & Component Design

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Status:** Approved Architectural Baseline

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 19 + Vite SPA)"]
        UI["UI Components & Pages (Tailwind + Lucide)"]
        MotionUI["Motion Engine (Framer Motion)"]
        Charts["Analytics Engine (Recharts)"]
        SupaClient["Supabase Browser Client (Auth, Realtime, Storage)"]
        ApiClient["API Gateway Client (Fetch / Axios)"]
    end

    subgraph CDN ["Edge & CDN Layer (Netlify)"]
        NetlifyStatic["Static SPA Hosting (HTML, JS, CSS, Assets)"]
        NetlifyRewrites["_redirects / Proxy Rewrites (/api/*)"]
        NetlifyHeaders["Security Headers (CSP, HSTS, X-Frame)"]
    end

    subgraph Backend ["Backend API Layer (Node.js + Express + TS)"]
        Router["Express Routers & Rate Limiters"]
        AuthGuard["JWT Verification Middleware (Supabase Auth)"]
        Controllers["Resource Controllers (Zod Validated)"]
        Services["Domain Services (Business Logic)"]
        PublishEngine["Publishing & Scheduling Queue Engine"]
        SocialConnectors["Social API Connectors (YouTube, IG, FB)"]
    end

    subgraph SupabaseInfra ["Supabase Managed Cloud Infrastructure"]
        SupaAuth["Supabase GoTrue Auth (JWT, RBAC)"]
        Postgres["PostgreSQL Database (Tables, Indexes, Triggers, RLS)"]
        SupaRealtime["Realtime Engine (WebSockets Presence & Events)"]
        SupaStorage["Storage Buckets (Media, Video, Thumbnails)"]
    end

    Client --> NetlifyStatic
    Client --> ApiClient
    ApiClient --> NetlifyRewrites --> Router
    Router --> AuthGuard --> Controllers --> Services
    Services --> Postgres
    Services --> PublishEngine
    PublishEngine --> SocialConnectors
    Client --> SupaClient
    SupaClient --> SupaAuth
    SupaClient --> SupaRealtime
    SupaClient --> SupaStorage
```

---

## 2. Component Layer Specifications

### 2.1 Client Architecture (`client/`)
- **Framework:** React 19 + TypeScript + Vite.
- **Styling:** Tailwind CSS with centralized design tokens generated via UI UX Pro Max.
- **State Management:**
  - Server state / caching: TanStack Query (React Query) for API endpoints.
  - Client state: React Context / Zustand for lightweight local UI states (active filters, sidebar collapse, modal state).
  - Auth state: Supabase Auth session listener (`onAuthStateChange`).
- **Icons & Motion:** Lucide React icons; Motion (Framer Motion) for hardware-accelerated transitions and layout animations.
- **Data Visualization:** Recharts for analytics curves, bento metric widgets, and engagement heatmaps.

### 2.2 Backend API Architecture (`server/`)
- **Runtime:** Node.js + Express with TypeScript execution (`tsx` / `ts-node` for dev, `tsc` for production build).
- **Design Pattern:** Strictly layered (Routes → Middleware → Controllers → Services → Data Access).
- **Validation:** Zod schemas applied to all incoming request bodies, queries, and route params.
- **Error Handling:** RFC 7807 Problem Details representation:
  ```json
  {
    "type": "https://api.rexora.com/errors/validation-error",
    "title": "Invalid Request Parameters",
    "status": 400,
    "detail": "Field 'scheduled_at' must be an ISO 8601 timestamp in the future.",
    "instance": "/api/v1/posts/schedule"
  }
  ```
- **Security Middlewares:** Helmet (HTTP headers), CORS (origin whitelist), Express Rate Limit (DDoS and brute-force protection).

### 2.3 Database & Realtime Architecture (`supabase/`)
- **Engine:** PostgreSQL 15+ hosted on Supabase.
- **Security:** Row Level Security (RLS) enabled on 100% of public tables. Zero unauthenticated reads or writes.
- **Schema Separation:**
  - `auth.users`: Core identity managed by Supabase.
  - `public.profiles`: Application user data, roles, avatar references.
  - `public.workspaces`: Multi-tenant organization boundaries.
  - `public.workspace_members`: Team membership and RBAC (`owner`, `admin`, `creator`, `viewer`).
  - `public.social_accounts`: Encrypted OAuth tokens and platform metadata (YouTube, IG, FB).
  - `public.posts`: Content, media attachments, schedule timestamps, and status state machine.
  - `public.post_analytics`: Metric snapshots (views, likes, comments, shares, retention).
  - `public.activity_logs`: Audit trail for team actions.
- **Realtime:** Postgres Changes CDC (Change Data Capture) mapped to client subscriptions for live notifications and collaboration.

### 2.4 Social Platform Connectors
- **YouTube API (v3):** OAuth2 offline tokens, video upload, playlist management, analytics reporting.
- **Instagram Graph API:** Facebook Login OAuth, media container publishing (Reels, Carousels, Stories), insights.
- **Facebook Graph API:** Page access tokens, scheduled post publishing, feed metrics.

### 2.5 Hosting & Deployment (`netlify.toml`)
- **Platform:** Netlify.
- **Frontend SPA Deployment:** Vite output (`dist/`) published to Netlify's high-performance edge CDN.
- **Routing:** SPA fallback (`/*` -> `/index.html 200`) and API proxying (`/api/*` -> Express backend server).
- **Headers:** Strict Content Security Policy (CSP), Strict-Transport-Security (HSTS), X-Content-Type-Options, and X-Frame-Options.
