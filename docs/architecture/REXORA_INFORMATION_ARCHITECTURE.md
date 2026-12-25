# Rexora — Information Architecture

**Updated:** 2026-12-25  
**Brand Positioning:** Your Social Media Workspace  
**Framework:** Next.js 15 App Router (multi-page routes, zero SPA refresh hacks)

---

## 1. Navigation Principles

1. **Distinct primary areas vs. secondary management:** Users scan 4 concise workspace groups (*Workspace*, *Publishing*, *Studio*, *Team*) plus *Settings / Admin* pinned cleanly below.
2. **Zero empty placeholder routes:** Every navigation link maps to an implemented page with honest states (live data, labelled sandbox fixture, or clear unconfigured/empty guidance).
3. **Consistent brand mark:** Original Rexora vector mark (`/assets/branding/rexora-mark.svg`) anchors both the marketing header and workspace shell, paired with `Newsreader` display typography and `Plus Jakarta Sans` UI copy.
4. **Responsive parity:** Desktop sidebar (`240px` expanded / `68px` collapsed), compact sticky top header, and bottom mobile navigation (`MobileNav`).

---

## 2. Public Website (`src/app/(marketing)/*`)

| Route | Purpose | Key Sections / Actions |
| :--- | :--- | :--- |
| `/` | Editorial product overview | Hero + product frame, interactive 6-module preview, capability architecture, clipper workflow highlight, honest 7-channel readiness strip, security summary, launch demo / sign-in CTAs |
| `/features` | Detailed workspace modules | Overview, Composer, Calendar, Approvals, Media, Analytics, Team RBAC, Chat |
| `/studio` | Browser-native Creative Studio | WebCodecs clipper pipeline, caption styling, Voice Studio, local processing privacy guarantee |
| `/workflows` | Power-user publishing tools | Thread remixer, 3×3 Instagram grid preview, Hashtag Vault, Bulk CSV import |
| `/channels` | Social integration transparency | Exact official API readiness table (YouTube built / awaiting live keys; IG/FB/TT/X/LI/TW explicitly marked unconfigured) |
| `/pricing` | Plans & self-hosting posture | Honest Sandbox / Team / Self-Hosted tiers (no fake Stripe checkout states until keys are connected) |
| `/security` | Architecture & data isolation | Supabase RLS, AES-256-GCM token vault, TOTP 2FA, CSRF double-submit, zero uncontracted AI egress |
| `/privacy` | Privacy policy | Data handling, local video processing note |
| `/terms` | Terms of service | Product usage terms |
| `/login` | Auth portal | Email/password, Magic Link, OAuth buttons (reflecting real provider configuration), 2FA challenge |
| `/demo` | Isolated sandbox launcher | Sets `rexora_sandbox_active` and redirects into `/app/summit-agency/*` |
| `/pending-approval` | Access gate | Waiting state for workspaces requiring admin approval |

---

## 3. Authenticated Workspace (`src/app/app/[workspaceSlug]/*`)

| Group | Route | Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Workspace** | `/overview` | Executive pulse, queue health, recent activity, quick actions | Live / Demo |
| **Workspace** | `/analytics` | Channel trends & engagement charts with provenance badges | Live / Demo |
| **Workspace** | `/accounts` | OAuth connections, health, scopes, honest unconfigured badges | Live / Demo |
| **Publishing** | `/studio` | Post composer, platform overrides, AI draft assist, device preview | Live / Demo |
| **Publishing** | `/calendar` | Visual schedule, timezone slots, 3×3 grid preview | Live / Demo |
| **Publishing** | `/posts` | Status-tracked queue (Draft / Review / Scheduled / Published / Failed) | Live / Demo |
| **Publishing** | `/approvals` | Editorial review queue with revision notes and role gating | Live / Demo |
| **Studio** | `/media` | Workspace asset vault with signed URLs & upload validation | Live / Demo |
| **Studio** | `/creative-studio` | Local WebCodecs clipper, timeline, captions, Voice Studio | Live / Demo (browser-local) |
| **Collaboration** | `/team` | Workspace members, invites, RBAC role overview | Live / Demo |
| **Collaboration** | `/chat` | Workspace-scoped channels & campaign revision threads | Live / Demo |
| **Collaboration** | `/notifications` | Actionable alerts & approval reminders | Live / Demo |
| **Collaboration** | `/activity` | Chronological audit log | Live / Demo |
| **Management** | `/reports` | Exportable summary snapshots with source provenance | Live / Demo |
| **Management** | `/settings` | General, Appearance, Brand Voice, Publishing Policies, Usage, Profile | Live / Demo |
| **Management** | `/admin` | Owner/Admin access-request approval console | Role-gated (`owner`/`admin`) |
| **Utility** | `/402` | Plan/quota gate page (reserved for future billing integration) | Utility |

---

## 4. App Router Loading & Error Boundaries

- `src/app/error.tsx` & `src/app/not-found.tsx` — global recovery states.
- `src/app/app/[workspaceSlug]/loading.tsx` — default workspace dashboard skeleton matching header + KPI + content grid.
- Route-specific skeletons: `overview/loading.tsx`, `analytics/loading.tsx`, `posts/loading.tsx`, `calendar/loading.tsx`, `media/loading.tsx`, `studio/loading.tsx` (each mirrors its final rendered grid to prevent CLS).
