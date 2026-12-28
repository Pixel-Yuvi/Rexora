# Rexora — Screen Inventory

Every route that exists in the application today, what it is for, and the state
model behind it. Routes were enumerated from `src/app/**/page.tsx`; each app route
renders a feature component from `src/features/<area>/`.

Legend for **Provenance**:
- **Live** — reads through the workspace hooks / HTTP adapter into the API + Supabase layer.
- **Demo** — the same component renders the seeded demo workspace (`src/store/demo-store`)
  and must show a visible `Sample data` marker.
- **Hybrid** — live when authenticated, seeded otherwise.

---

## Marketing

| Route | Screen | Job | Provenance | Notes |
| --- | --- | --- | --- | --- |
| `/` | Landing | State the one idea, show the product once, route to signup | Static | Serif headline, layered product composition, copper rule |
| `/features` | Features | Capability detail by workflow | Static | Prose-led, not a card grid |
| `/workflows` | Workflows | How a week moves from draft to published | Static | Sequential, numbered |
| `/channels` | Channels | Which networks connect and what each supports | Static | Honest capability table |
| `/studio` | Creative studio (marketing) | Video clipping, voice, motion showcases | Static | Largest visual moment after the hero |
| `/pricing` | Pricing | Plan comparison | Static | Tabular, mono prices |
| `/security` | Security | Auth, storage and data handling posture | Static | Plain claims only |
| `/privacy` | Privacy policy | Legal | Static | Long-form reading width |
| `/terms` | Terms | Legal | Static | Same |

Marketing chrome: sticky nav (56–64px), one jade CTA, footer with grouped links.
Legal pages use the same type scale at a 68ch measure.

---

## Authentication and shell

| Route | Screen | Job | Provenance | Notable states |
| --- | --- | --- | --- | --- |
| `/login` | Sign in / sign up | Authenticate, restore session | Live (Supabase auth) | Inline validation, pending button, OAuth error banner |
| `/auth/callback` | OAuth callback | Complete provider redirect | Live | Redirect + failure fallback |
| `/pending-approval` | Awaiting access | Explain a gated account | Live | Static explanation, sign-out |
| `/demo` | Demo entry | Seed the sample workspace and redirect | Demo | One-time seed, then normal routes |
| `/402` | Billing block | Explain plan limit | Live | Single action: upgrade or contact |
| `/[workspace]/402` | Workspace billing block | Same, inside the shell | Live | Same |

The shell (`src/app/app/[workspaceSlug]/layout.tsx`) owns the sidebar, top header,
mobile nav, command palette, contextual drawer and toast host. Every app route below
inherits it.

---

## Application

All routes are `/{workspaceSlug}/…`. Workspace and role come from `WorkspaceProvider`
and `AuthProvider`; unavailable actions are hidden by permission, not by disabled
buttons where the role cannot act at all.

| Route | Screen | Primary question answered | Provenance | Responsive |
| --- | --- | --- | --- | --- |
| `/{ws}` | Entry | Redirect to overview | — | — |
| `/{ws}/overview` | Overview | How is it performing · what ships next · what needs me | Hybrid | 8/4 → stacked; 2×2 metric ledger on mobile |
| `/{ws}/analytics` | Analytics | How does this period compare, and which posts earned it | Live / Demo | Chart + breakdown stack below 1080 |
| `/{ws}/accounts` | Connected accounts | Which channels are healthy, and what needs reconnecting | Live | Row list → stacked cards |
| `/{ws}/calendar` | Calendar | What lands when | Live | Month → agenda; day rail becomes a sheet |
| `/{ws}/posts` | Posts | Find and act on a single post | Live | Table → list |
| `/{ws}/studio` | Content studio | Write and schedule a post | Live | Composer + preview stack |
| `/{ws}/creative-studio` | Creative studio | Clip video, record voice, generate motion | Live (local processing) | Panel tabs; timeline scrolls horizontally |
| `/{ws}/media` | Media library | Find, preview, attach assets | Live | Grid → 2 columns |
| `/{ws}/approvals` | Approvals | What is waiting on me | Live | Queue + detail |
| `/{ws}/notifications` | Notifications | What changed since I last looked | Live | Grouped by day |
| `/{ws}/team` | Team | Who is in the workspace, with what role | Live | Table → list, role explainer |
| `/{ws}/chat` | Workspace chat | Talk to the team in context | Live | Thread + composer |
| `/{ws}/activity` | Activity / audit log | Who did what, when | Live | Dense table, mono timestamps |
| `/{ws}/reports` | Reports | Exportable performance summary | Live | Print-friendly |
| `/{ws}/settings` | Settings | Workspace, theme, profile, integrations | Live | Sectioned, one save per section |
| `/{ws}/admin` | Admin controls | Owner-level workspace administration | Live | Gated; guarded by role |
| `/{ws}/402` | Billing | Plan limit reached | Live | Single action |

### States required on every app screen

- **Loading** — `loading.tsx` where present; skeleton matches final layout, no spinner-only
  screens.
- **Empty** — one sentence naming what is missing + one action. No illustrations.
- **Error** — inline banner with a retry, not a full-page crash, unless the route cannot
  function (`error.tsx`).
- **Unauthenticated** — redirected to `/login`; demo routes seed and label sample data.
- **Insufficient role** — the action is absent for members who cannot perform it; admin
  surfaces are gated.

---

## Flagship screens and their proof

The design proof produced with this pass (`index.html` in the Open Design companion
project) reproduces these at real density, with a light/dark switch:

| Proof view | Corresponds to | What it proves |
| --- | --- | --- |
| Landing | `/` | Serif voice, layered product composition, one CTA |
| Overview | `/{ws}/overview` | Metric ledger, single chart, queue, attention |
| Analytics | `/{ws}/analytics` | Comparison chart, channel share, top posts |
| Calendar | `/{ws}/calendar` | Month grid, approval tone, day rail |
| Composer | `/{ws}/studio` | Write-once / adapt-per-channel, schedule bar |
| Mobile | `/{ws}/overview` at 390px | Re-prioritised mobile, dock navigation |
| System | — | Palette, three faces, product type scale |

---

## Known gaps

- Tablet (1024px) layouts are implemented for the shell, overview, analytics and calendar;
  the creative studio's timeline is usable but not art-directed at that width.
- Reports is functional but has not received a dedicated visual pass.
- The marketing hero's 3D layering is CSS-composited (perspective transforms), not WebGL.
  It renders identically without GPU support and adds no bundle weight; a WebGL variant
  remains an option, not a requirement.
