# REXORA — Social Media Management & Analytics Platform

Rexora is a high-performance, dark-themed social media management, publishing, and analytics platform built with modern web technologies and orchestrated via GSD Core v1.20.1 in Google Antigravity 2.0.

---

## 1. Project Overview
- **Architecture:** Client-Server Monorepo with Clean Separation
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, Motion (Framer Motion), Recharts, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Layered Architecture
- **Database & Auth:** Supabase PostgreSQL, Supabase Auth (RBAC), Supabase Realtime, Supabase Storage
- **Deployment:** Netlify (Frontend SPA + Security Headers + Proxy Routing)
- **Design Aesthetic:** Obsidian Dark Surface (`#090A0F`), Teal/Emerald Ambient Glow (`#10B981`, `#06B6D4`), Bento Analytics, Dense Metric Tables, Universal Bull/Horns Logo Identity.

---

## 2. Directory Structure

```text
Rexora-GroundUp/
├── .agents/                      # Antigravity 2.0 Local Customization Root
│   ├── gsd-core/                 # GSD Core v1.20.1 Engine & Templates
│   ├── skills/                   # Local Project Skills (GSD + UI UX Pro Max + Supabase + Playwright)
│   └── settings.json             # Antigravity Configuration & Permissions
├── assets/
│   └── branding/                 # Universal Logo & Visual Assets
├── client/                       # React 19 + Vite Frontend (Prompt 05+)
├── server/                       # Node.js + Express Backend (Prompt 08+)
├── supabase/                     # PostgreSQL Migrations & Policies (Prompt 09+)
├── planning/                     # GSD Planning Memory & Ground State Prompts
│   ├── ground-state-prompts/     # Prompts 00 through 15
│   ├── config.json               # GSD Workflow Configuration
│   ├── EXECUTION_TRACKER.md      # Live Stage Tracker
│   ├── DECISION_LOG.md           # Architecture Decision Records
│   └── QUALITY_GATES.md          # Acceptance Criteria per Stage
├── research/                     # Skill Scorecards & Security Audits
└── README.md                     # Project Entrypoint
```

---

## 3. Engineering Workflow & Development Sequence
Development is strictly governed by the **16 Ground State Prompts** in `planning/ground-state-prompts/`:
- **Stage 00:** Project Bootstrap, Skill Intelligence & GSD Installation
- **Stage 01:** Product Discovery & Requirements
- **Stage 02:** Design Reverse Engineering
- **Stage 03:** Brand Identity & Design System
- **Stage 04:** User Journeys & Information Architecture
- **Stage 05:** Frontend Foundation
- **Stage 06:** Interactive Frontend Implementation
- **Stage 07:** Animation, Accessibility & Visual QA
- **Stage 08:** Node.js & Express Backend
- **Stage 09:** Supabase Schema & Migrations
- **Stage 10:** Authentication & RBAC
- **Stage 11:** Core Backend APIs & Storage
- **Stage 12:** Realtime Collaboration & Chat
- **Stage 13:** Social Platform Integrations
- **Stage 14:** Publishing Engine & Scheduler
- **Stage 15:** Production Hardening & Netlify Deployment

---

## 4. Governance & Policies
- [PROJECT_RULES.md](./PROJECT_RULES.md) — Non-negotiable engineering constraints.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System component architecture.
- [SECURITY_POLICY.md](./SECURITY_POLICY.md) — Security, secret isolation, and ASVS standards.
- [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md) — Visual principles, color tokens, and Aniq-UI references.
- [AGENT_SKILL_POLICY.md](./AGENT_SKILL_POLICY.md) — Skill hierarchy and conflict management.
- [ENVIRONMENT_AUDIT.md](./ENVIRONMENT_AUDIT.md) — Toolchain and runtime environment report.
