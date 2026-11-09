# REXORA — Architectural and Engineering Decision Log

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Current Stage:** Ground State Prompt 00 (Foundation & Skills)

---

## Decision Record 001: Workspace Isolation and Green-Field Clean Repository
- **Date:** 2026-11-09
- **Status:** **APPROVED & IMPLEMENTED**
- **Context:** The previous codebase exists at `C:\Users\Yuvraj\Desktop\Rexora`.
- **Decision:** Establish a completely clean, isolated directory at `C:\Users\Yuvraj\Desktop\Rexora-GroundUp`. Initialize a new Git repository with `main` branch. Treat the previous directory as an immutable read-only reference. Under no circumstances will old files be overwritten or deleted.
- **Consequences:** Eliminates legacy baggage, broken dependencies, and ensures full reproducibility from Ground State Prompt 00 to 15.

---

## Decision Record 002: Core Technology Stack
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Frontend Stack:**
  - React 19 + TypeScript + Vite (Single Page Application architecture with lightning HMR)
  - Tailwind CSS + Lucide Icons + Recharts
  - Motion (Framer Motion) for fluid UI transitions
- **Backend Stack:**
  - Node.js + Express + TypeScript
  - Architecture: Layered architecture (Controllers, Services, Repositories, Middlewares)
- **Database & Persistence:**
  - Supabase PostgreSQL (Managed Relational Database)
  - Supabase Auth (JWT, Role-Based Access Control, Team Invitations)
  - Supabase Realtime (WebSockets for team collaboration and instant notification channels)
  - Supabase Storage (S3-compatible bucket storage for media and video assets)
- **Deployment Platform:**
  - Netlify (SPA static frontend hosting with CDN routing, Netlify redirects, security headers)
- **Strict Anti-Patterns:**
  - No Next.js migration for frontend (Vite SPA is the approved architecture).
  - No local JSON file persistence for production data.
  - No long-running stateful daemon processes inside serverless functions.

---

## Decision Record 003: GSD Core Spec-Driven Orchestration
- **Date:** 2026-11-09
- **Status:** **APPROVED & INSTALLED**
- **Version:** GSD Core v1.20.1 (`@opengsd/gsd-core@latest`)
- **Installation Mode:** Local Antigravity target (`--antigravity --local`)
- **Decision:** All execution across the 16 Ground State Prompts must adhere to GSD's Spec-Driven Development cycle (Context → Scoped Requirements → Phase Breakdown → Atomic Plan → Parallel Wave Execution → Goal-Backward Verification). No non-standard GSD commands may be invented.

---

## Decision Record 004: Primary Design System Intelligence
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Primary Design Skill:** UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`)
- **Aesthetic Direction:** Premium Dark Rexora Dashboard:
  - Deep black obsidian backgrounds (`#090A0F`, `#0D0F17`)
  - Subtle glowing teal / emerald ambient accents (`#10B981`, `#06B6D4`, `#14B8A6`)
  - Bento grid layout, dense tabular data, high readability typography (Inter / Geist), micro-interactions
- **Companion Review Skills:**
  - Web Design Guidelines (Vercel) for implementation audit
  - Review Animations (Emil Kowalski) for physics and gesture transitions
  - Accessibility (WCAG 2.2 AA) for screen reader and focus ring compliance

---

## Decision Record 005: 16-Stage Ground State Prompt Sequencing
- **Date:** 2026-11-09
- **Status:** **APPROVED**
- **Decision:** Structure the entire project into 16 discrete, independently executable prompts located in `planning/ground-state-prompts/` (PROMPT 00 through 15). Each stage enforces strict acceptance criteria, verification commands, and failure conditions before the next stage is unlocked.
