# Rexora — Design Research

Working notes behind the Night Grove direction: the principles taken from reference
products, what the audit of the existing build actually found, and the decisions that
followed. Sources are cited as classes of reference, not as assets to copy — no logo,
illustration, copy or screenshot from any of them is used in Rexora.

---

## 1. What each reference is actually good at

| Reference | Borrowed principle | Deliberately not borrowed |
| --- | --- | --- |
| **Linear** | Sidebar grouping by intent rather than by route count; 1px rules doing the work cards normally do; keyboard-first command palette | Its near-black canvas and dense small type — too cold and too tight for a workspace used by non-technical reviewers |
| **Stripe** | One dominant number per section with a comparison line underneath; charts that whisper (thin strokes, no gridline chorus) | Marketing gradients and illustration density inside product surfaces |
| **Vercel** | Restraint in chrome: the shell recedes, content is the interface; monospace used only for machine-ish data | Full-bleed black and its high-contrast editorial scale inside a working dashboard |
| **Buffer** | Scheduling queue as a first-class object; human, plain-language status labels | Card-per-network layout, which multiplies containers instead of clarifying state |
| **Notion** | Calm spacing and the idea that a workspace can feel like paper | The all-white, borderless density that collapses hierarchy on data-heavy screens |
| **SpaceX / award-gallery sites** | Composition discipline in marketing: one headline idea, one proof object, generous negative space | Cinematic dark imagery, which would fight the product's own screenshots |

Two conclusions carried into Rexora:

1. **Premium reads as restraint, not decoration.** The most expensive-looking interfaces
   use fewer containers, fewer accent colours and fewer type sizes than their competitors.
2. **Hierarchy is a decision, not a gradient.** If every panel has a title, a border and
   an icon, nothing leads. One element per screen earns elevation.

---

## 2. Audit of the build before this pass

Concrete findings, each with the change made:

1. **Legacy font stack.** `globals.css` still declared seven families
   (Montserrat, Anton, Bebas, Plus Jakarta, Inter, JetBrains Mono, Oswald), each mapped
   from a single bold file used across 400–900. In the app this produced faux weights and
   competing voices.
   → The product now ships three faces via `next/font` (Newsreader, Plus Jakarta Sans,
   JetBrains Mono). The extra declarations remain only as caption presets for locally
   rendered clips (`src/services/localAutoClipperPresets.ts`) and are no longer part of
   the interface.
2. **Serif leaking into app chrome.** `font-heading` was applied to modal titles, drawer
   titles, profile names and login micro-labels.
   → Serif is confined to marketing and the auth/marketing shell; product surfaces use
   the sans.
3. **Widget wall risk on Overview.** The screen now carries four metrics, one chart, the
   queue, account health and activity — with the metrics rendered as a single ruled
   ledger rather than four floating cards.
4. **Card nesting.** Panels previously wrapped inner cards. The current panels contain
   rows, rules and one chart; no panel contains another bordered panel.
5. **No single source of truth for the system in prose.** Tokens lived in CSS and
   Tailwind, guidelines in `design-system/`, but the root `DESIGN.md` was missing, so
   every new contributor re-invented spacing and type.
   → `DESIGN.md` now states the system, and this folder records the reasoning.

---

## 3. Direction

**Night Grove** — graphite workbench, mineral jade for action, warm copper for time.

- A workspace used daily should feel like a room, not a control panel: low-contrast
  structure, high-contrast content.
- Jade is the only “go” colour, so a single jade button is unambiguous.
- Copper is the clock: approvals, stale connections, “not yet final”. Because it is rare,
  a copper pixel is information.
- Serif appears once per marketing page, in the headline. Inside the product it would
  imply editorial writing rather than operational data.

### Why not the alternatives

- **All-dark AMOLED:** raises contrast to the point of vibration on large surfaces and
  makes copper/jade sematics harder to read; kept as an optional theme, not the default.
- **Light-first:** most social teams review content in the evening and on mobile; a
  graphite default with a real light theme beats a bright default with a “dark mode”.
- **A second accent (blue/violet) for “AI” features:** would break the one-accent rule.
  AI affordances use the same jade and are named in copy instead.

---

## 4. Craft rules derived from the research

1. **One action per view.** A single jade-filled button; everything else is a ghost or
   quiet button.
2. **Hairlines instead of boxes.** Sections separated by `1px` at 60% alpha and a
   20–24px rhythm.
3. **Numbers in mono, prose in sans.** Timestamps align because the mono face is tabular.
4. **Charts whisper.** Two-series maximum on an overview; three only where the comparison
   is the point; no animated data series.
5. **Status is text first.** “Reconnect”, “Needs approval” — a coloured dot supports the
   word, it never replaces it.
6. **Marketing carries the drama.** The serif, the copper rule and the layered product
   composition belong to the landing page; the workspace stays quiet.
7. **Motion reports state.** 150ms micro, 320ms entrance, 240ms drawer; nothing loops
   while idle; everything collapses under `prefers-reduced-motion`.

---

## 5. How the direction was validated

- A reviewable HTML artifact was produced in the Open Design project for this task,
  covering the landing page, overview, analytics, calendar, composer, a 390px mobile
  overview and the system specimens, with a working light/dark switch. It is the visual
  reference for the implemented screens.
- The implementation was checked against it on the same tokens (see `DESIGN.md` §2–4) so
  the artifact and the product cannot drift silently.
- The existing automated checks (`npm run typecheck`, `npm run lint`) are the gate for
  the code; screenshots in `design/screenshots/` remain the historical record of the
  browser passes already performed on this codebase.

---

## 6. Open questions kept honest

- **Density on Analytics.** The 90-day view currently favours legibility over comparison;
  a cohort/period toggle is the next candidate, not another chart.
- **Copper volume.** Copper is used for approvals, reconnects and the secondary series.
  If a future screen needs a third copper meaning, it should reuse one of those rather
  than add a shade.
- **Light theme parity.** Day Grove is mapped and tested for contrast, but the marketing
  hero composition was art-directed on graphite; it is reviewed in light mode before any
  campaign use.
