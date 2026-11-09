# REXORA — GROUND STATE PROMPT 04
## Information Architecture, Route Hierarchy, User Journeys and Post Lifecycle State Machines

---

### 1. Objective
Design the complete Information Architecture (IA) and navigational schema for Rexora. Define the full application route map, map end-to-end user journeys (workspace onboarding, social account OAuth connection, multi-network post creation, scheduling, approval flows, real-time collaboration, and analytics exploration), and architect the formal Finite State Machine (FSM) governing post publication lifecycles.

---

### 2. Context
Complex SaaS applications collapse when navigation is ad-hoc or state machines are loosely modeled. Rexora coordinates multiple third-party social APIs, asynchronous scheduling queues, and team approval states. By specifying clear route hierarchies, modal workflows, breadcrumbs, and deterministic state transitions prior to code implementation, frontend and backend development proceed without conflicting state expectations.

---

### 3. Relevant Skills
- `api-and-interface-design` (State machine and transition contracts)
- `web-design-guidelines` (Navigation predictability and keyboard focus order)
- `ui-ux-pro-max` (Navigation patterns and responsive layout hierarchies)

---

### 4. Implementation Instructions
1. **Application Route Hierarchy:**
   - Define all client-side routes (React Router / TanStack Router):
     - `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/callback`
     - `/app` (Root redirect to primary workspace)
     - `/app/:workspaceSlug/dashboard` (Executive bento metrics and quick actions)
     - `/app/:workspaceSlug/calendar` (Visual publishing calendar: month, week, day views)
     - `/app/:workspaceSlug/posts` (Tabular post list: Drafts, Scheduled, In Review, Published, Failed)
     - `/app/:workspaceSlug/compose` (Modal or full-page multi-network composer)
     - `/app/:workspaceSlug/analytics` (Deep performance reporting across YouTube, IG, FB)
     - `/app/:workspaceSlug/media` (Asset vault, tags, filters, and bulk uploader)
     - `/app/:workspaceSlug/accounts` (Social network OAuth connection manager)
     - `/app/:workspaceSlug/team` (Members, role management, invitation links)
     - `/app/:workspaceSlug/settings` (Workspace branding, audit logs, billing)
2. **Post Lifecycle Finite State Machine (FSM):**
   - Model the exact lifecycle states and valid transitions:
     - `DRAFT`: Editable, no schedule.
     - `PENDING_APPROVAL`: Locked for creator, awaiting admin review.
     - `SCHEDULED`: Approved with valid timestamp, queued in publishing engine.
     - `PUBLISHING`: In-flight dispatch to social APIs (idempotent lock).
     - `PUBLISHED`: Verified live on social platform with external post ID and permalink.
     - `FAILED`: Dispatch error recorded with retry counter and error message.
     - `CANCELLED`: Unscheduled and archived.
3. **End-to-End User Journey Flows:**
   - Map 4 foundational journeys:
     - *Journey A: New User Onboarding & First Social Connection.*
     - *Journey B: Composing & Scheduling Cross-Platform Post.*
     - *Journey C: Team Review, Comments & Approval.*
     - *Journey D: Deep-Dive Analytics & Executive Report Export.*
4. **Author Documentation:**
   - Save specifications in `planning/INFORMATION_ARCHITECTURE.md` and `planning/POST_STATE_MACHINE.md`.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 03.
- PRD requirements defined in `planning/PRD.md`.
- Design tokens defined in `design-system/TOKENS.md`.

---

### 6. Deliverables
1. `planning/INFORMATION_ARCHITECTURE.md` (Complete sitemap, routes, and modal overlays)
2. `planning/POST_STATE_MACHINE.md` (State transitions, triggers, and error recovery)
3. Mermaid sequence diagrams for all 4 primary user journeys
4. Updated `planning/EXECUTION_TRACKER.md`

---

### 7. Acceptance Criteria
- [ ] Complete route specification for all public, authenticated, and administrative screens.
- [ ] Deterministic Post FSM with 0 unhandled states and strict idempotent locking rules.
- [ ] 4 user journey flows detailed step-by-step with UI states, empty states, and error handling.
- [ ] All route paths mapped to planned frontend component shells.
- [ ] No circular navigation paths or orphaned modal workflows.

---

### 8. Verification Commands
```bash
# Verify IA and state machine documents exist
Test-Path planning\INFORMATION_ARCHITECTURE.md
Test-Path planning\POST_STATE_MACHINE.md

# Inspect state machine triggers
Get-Content planning\POST_STATE_MACHINE.md | Select-String "DRAFT", "SCHEDULED", "PUBLISHING", "PUBLISHED"
```

---

### 9. Expected Test Evidence
- Documented Mermaid state diagrams demonstrating all state transitions and edge-case recoveries.
- Complete route table with URL params, required RBAC permissions, and target views.

---

### 10. Failure Conditions
- Ambiguous post state transitions without error handling or retry policies.
- Undefined authentication guards on private workspace routes.
- Omission of empty states (e.g. first-time user with 0 posts and 0 connected accounts).

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`docs(planning): complete information architecture, routes and post state machine`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 05.
