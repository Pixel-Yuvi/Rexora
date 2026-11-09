# REXORA — Under-Utilized High-Value Skills (Group B)

**Date:** 2026-11-09  
**Focus:** 10 High-Leverage Engineering Skills Vetted for Production  
**Status:** All 10 Candidates Vetted, Approved, and Installed into `.agents/skills/`

---

## 1. Executive Summary

While social media and community forums frequently hype surface-level design skills, the foundational quality, security, and stability of a modern web application depend upon rigorous database design, formal accessibility standards, strict interface contracts, and automated browser verification.

Group B comprises ten under-utilized skills that directly address Rexora's core engineering stack:
- **Supabase & PostgreSQL:** 4 skills (`supabase`, `supabase-postgres-best-practices`, `postgresql-table-design`, `database-migration`)
- **API & Security:** 2 skills (`api-and-interface-design`, `security-and-hardening`)
- **UI Craft, Animation & Testing:** 4 skills (`web-design-guidelines`, `accessibility`, `review-animations`, `playwright-cli`)

---

## 2. Technical Profile of the 10 High-Value Skills

### 1. `supabase`
- **Origin:** Official Supabase repository (`supabase/agent-skills`)
- **Installed Path:** `.agents/skills/supabase/SKILL.md`
- **Commit:** `c9be0e931b7930f7d02126d04774d904c381e7d7`
- **Role in Rexora:** Teaches agents how to initialize `@supabase/supabase-js`, generate type-safe database definitions, handle authentication tokens securely, and subscribe to Supabase Realtime channels.
- **Conflicting Instructions:** None.

### 2. `supabase-postgres-best-practices`
- **Origin:** Official Supabase repository (`supabase/agent-skills`)
- **Installed Path:** `.agents/skills/supabase-postgres-best-practices/SKILL.md`
- **Commit:** `c9be0e931b7930f7d02126d04774d904c381e7d7`
- **Role in Rexora:** Enforces production PostgreSQL guidelines on Supabase: Row Level Security (RLS) policies on every table, index optimization (B-tree vs GIN), query performance tuning, and connection pooling rules for serverless backends.

### 3. `playwright-cli`
- **Origin:** Microsoft Playwright (`microsoft/playwright`, `@playwright/cli` v0.1.23)
- **Installed Path:** `.agents/skills/playwright-cli/SKILL.md`
- **Commit:** `84e2bdcaa5a6e4a9e8afcbe8b1bca4ff8a8cb69a`
- **Role in Rexora:** Enables automated browser execution, accessibility tree snapshots, visual regression screenshots, and end-to-end test script generation in headless Chromium.

### 4. `web-design-guidelines`
- **Origin:** Vercel Labs (`vercel-labs/agent-skills`)
- **Installed Path:** `.agents/skills/web-design-guidelines/SKILL.md`
- **Commit:** `1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62`
- **Role in Rexora:** Serves as the authoritative UI verification checklist: visual hierarchy, minimum touch targets (44×44px), contrast ratios, keyboard navigation paths, and zero-CLS layout standards.

### 5. `api-and-interface-design`
- **Origin:** Addy Osmani (`addyosmani/agent-skills`)
- **Installed Path:** `.agents/skills/api-and-interface-design/SKILL.md`
- **Commit:** `301b02b12bff98e4688e6984af6556802322bbde`
- **Role in Rexora:** Governs Express REST API route design, RFC 7807 problem details error responses, idempotency keys, pagination standards (cursor vs offset), and clean separation between controller and service layers.

### 6. `security-and-hardening`
- **Origin:** Addy Osmani (`addyosmani/agent-skills`)
- **Installed Path:** `.agents/skills/security-and-hardening/SKILL.md`
- **Commit:** `301b02b12bff98e4688e6984af6556802322bbde`
- **Role in Rexora:** Enforces OWASP Top 10 defenses, CORS whitelisting, Helmet security headers, JWT validation middleware, input sanitization via Zod/Joi, rate limiting, and secret leakage prevention.

### 7. `accessibility`
- **Origin:** Addy Osmani (`addyosmani/web-quality-skills`)
- **Installed Path:** `.agents/skills/accessibility/SKILL.md`
- **Commit:** `afa8da942115f2961fdbfa80807ea0b232ff6c00`
- **Role in Rexora:** Audits UI components against WCAG 2.2 AA standards: ARIA attributes, semantic HTML elements, accessible form labels, keyboard focus traps in modals, and screen reader announcements.

### 8. `postgresql-table-design`
- **Origin:** wshobson (`wshobson/agents`)
- **Installed Path:** `.agents/skills/postgresql-table-design/SKILL.md`
- **Commit:** `9c61ab243def98f72da12abd41cfcf5bcd91af9d`
- **Role in Rexora:** Directs PostgreSQL schema creation: explicit column types (`TIMESTAMPTZ`, `UUID`), primary key strategies, foreign key referential integrity (`ON DELETE CASCADE` vs `SET NULL`), and indexing constraints.

### 9. `database-migration`
- **Origin:** wshobson (`wshobson/agents`)
- **Installed Path:** `.agents/skills/database-migration/SKILL.md`
- **Commit:** `9c61ab243def98f72da12abd41cfcf5bcd91af9d`
- **Role in Rexora:** Guides the expand-contract migration pattern, zero-downtime DDL scripts, idempotent migrations, batch updates, and automated rollback scripts for Supabase migrations.

### 10. `review-animations`
- **Origin:** Emil Kowalski (`emilkowalski/skills`)
- **Installed Path:** `.agents/skills/review-animations/SKILL.md`
- **Commit:** `5206a950b715e0cabe7043ea0b2304332b91494e`
- **Role in Rexora:** Evaluates Motion (Framer Motion) animations against strict craft criteria: physics-based spring curves, contextual timing (150ms–300ms), avoidance of width/height layout shifts, and mandatory `prefers-reduced-motion` compliance.
