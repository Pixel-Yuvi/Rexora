# REXORA — Project Specification & Memory

**Project Name:** Rexora  
**Classification:** Enterprise Social Media Operations & Analytics Platform  
**Architecture:** Single Page Application (React 19 / Vite) + Layered Express Backend + Supabase PostgreSQL  
**Engine:** GSD Core v1.20.1  
**Orchestrator:** Google Antigravity 2.0  

---

## 1. Core Vision and Value Proposition

Rexora empowers modern content creators, growth agencies, and social marketing teams to plan, schedule, publish, analyze, and collaborate across YouTube, Instagram, and Facebook through a unified, high-density dashboard.

### Core Pillars
1. **Unified Multi-Platform Operations:** Centralized calendar, bulk post composer, asset media library, and cross-network publishing pipeline.
2. **Real-Time Analytical Intelligence:** Bento-style analytics widgets, engagement rate heatmaps, follower growth metrics, and high-density tabular reporting.
3. **Collaborative Workspaces:** Team permission roles (Admin, Creator, Viewer), asset review approvals, live presence, and contextual comment threads.
4. **Resilient Publishing Engine:** Reliable queue scheduling, retry backoffs, rate-limit hedging, and instant post-status feedback.
5. **Obsidian Dark Craft:** Dark OLED-optimized aesthetic with vibrant emerald and cyan accents, fluid physics-based transitions, and WCAG 2.2 AA accessibility.

---

## 2. Technical Stack Boundaries

- **Client:** React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons + Recharts + Motion (Framer Motion).
- **Server:** Node.js + Express + TypeScript + Zod validation + RFC 7807 error format.
- **Database & Services:** Supabase PostgreSQL + Supabase Auth + Supabase Realtime + Supabase Storage.
- **Hosting:** Netlify (Frontend SPA with asset caching, proxy rewrites, and security headers).
- **Strict Architectural Constraints:**
  - Zero Next.js SSR dependencies for the frontend application.
  - Zero filesystem JSON persistence in production.
  - Zero long-running daemons in serverless functions (use Supabase Database triggers or worker runners).

---

## 3. Ground State 16-Stage Execution Plan

```text
Prompt 00: Environment Audit, Skills Research, GSD Setup [ACTIVE]
Prompt 01: Product Discovery, Competitive Matrix, Scoped PRD
Prompt 02: Design Reverse Engineering & Aniq-UI Reference Analysis
Prompt 03: Brand Identity, Universal Logo & Design Tokens
Prompt 04: Information Architecture, Sitemaps & User Journeys
Prompt 05: Frontend Foundation, Vite Setup & Theme Shell
Prompt 06: Interactive Frontend Implementation & Bento Analytics
Prompt 07: Animation, Accessibility (WCAG 2.2) & Visual QA
Prompt 08: Node.js & Express Layered Backend Architecture
Prompt 09: Supabase Schema, DDL Migrations & RLS Security
Prompt 10: Supabase Authentication, Invitations & RBAC
Prompt 11: Core REST APIs, Media Upload & S3 Storage
Prompt 12: Realtime Collaboration Channels & Notifications
Prompt 13: YouTube, Instagram & Facebook API Connectors
Prompt 14: Publishing Queue Engine, Scheduler & Cron Workers
Prompt 15: Production Hardening, Playwright E2E & Netlify Deploy
```
