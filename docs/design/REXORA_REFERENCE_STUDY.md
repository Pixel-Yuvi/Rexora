# Rexora — Reference Study, Open Design Audit & Pre-Stitch Brief

**Date:** 2026-12-27 (updated post-Stitch V2 export)  
**Baseline commit:** `594322b`  
**Owner:** `product-design` (preserving prior verified `research-ops` audit findings)  
**Scope:** Builds on [DESIGN.md](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/DESIGN.md), [REXORA_DESIGN_RESEARCH.md](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/REXORA_DESIGN_RESEARCH.md), [REXORA_SCREEN_INVENTORY.md](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/REXORA_SCREEN_INVENTORY.md), and [REXORA_STITCH_DESIGN_REPORT.md](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/REXORA_STITCH_DESIGN_REPORT.md) without duplicating token tables or route inventories. Prior historical notes in [`docs/architecture/DESIGN.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/architecture/DESIGN.md) and [`docs/architecture/REXORA_DESIGN_REFERENCES.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/architecture/REXORA_DESIGN_REFERENCES.md) now carry explicit `SUPERSEDED` banners pointing to canonical root `DESIGN.md` (**Night Grove / Day Grove**). All reference findings extract **structural principles only** — zero third-party logos, SVGs, fonts, images, or marketing copy are copied into Rexora.

---

## 1. Evidence Summary & Pre-Existing Doc Reconciliation

| Document | Current Direction / Claim | Verified Status on Disk |
| --- | --- | --- |
| `DESIGN.md` | **Night Grove** (`#191E23` / `#69B6A2` / `#C18A59`), Day Grove light (`#2F7767`), `Newsreader` marketing-only, `Plus Jakarta Sans` UI, `JetBrains Mono` data | **VERIFIED FACT** — matches the Open Design HTML proof artifact; `src/` parity audited separately by `design-critic`. |
| `docs/design/REXORA_DESIGN_RESEARCH.md` (`:93-96`) | Claims a reviewable Open Design HTML artifact exists covering landing, overview, analytics, calendar, composer, mobile (390px), and system with light/dark switch | **VERIFIED FACT** — exists on disk at the roaming namespace path in §2.1 below. |
| `docs/design/REXORA_SCREEN_INVENTORY.md` | Enumerates marketing, auth, and `/{ws}/*` routes plus the 7 proof views | **VERIFIED FACT** — proof view IDs match (`landing`, `overview`, `analytics`, `calendar`, `composer`, `mobile`, `system`). |
| `docs/architecture/REXORA_DESIGN_REFERENCES.md` | Dated 2026-12-25; historical **Studio Linen & Deep Pine** (`#F8F6F2` / `#1B4D42`) and **Smoked Walnut** (`#141311`), plus notes `website-cloner` (2026-12-27) | **VERIFIED FACT (SUPERSEDED)** — marked with `> [!IMPORTANT] SUPERSEDED` banner linking to Night Grove `DESIGN.md`; historical notes preserved. |
| `docs/architecture/DESIGN.md` | Historical **Obsidian Slate / Bricolage Grotesque** contract (`#090A0D` / `#EFF1F5`) | **VERIFIED FACT (SUPERSEDED)** — marked with `> [!IMPORTANT] SUPERSEDED` banner linking to Night Grove `DESIGN.md`; historical notes preserved. |
| `docs/design/stitch-exports/MANIFEST.json` | Google Stitch V2 export (`projects/4469108030014710356`) — Night Grove `DESIGN.md`, `tailwind.config.js`, 5 component sheets, 17 screens | **VERIFIED FACT** — generated and exported on disk; documented in `docs/design/REXORA_STITCH_DESIGN_REPORT.md`. |
| `design-system/PREVIEW.html` | Legacy interactive HTML preview (`#05090B`, `#23C7AD`, `Inter` + `JetBrains Mono`, 16,017 B) | **VERIFIED FACT (STALE)** — pre-Night-Grove artifact, distinct from the Open Design proof. |

---

## 2. Open Design v0.27.4 & Agent Adapter Audit (Historical — Removed 2026-12-27)

> [!NOTE]
> **Post-audit removal (VERIFIED FACT):** Per [`docs/audits/OPENDESIGN_COMPLETE_REMOVAL_REPORT.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/audits/OPENDESIGN_COMPLETE_REMOVAL_REPORT.md), Open Design (`Powerformer.OpenDesign 0.27.4`), `C:\Users\Yuvraj\AppData\Roaming\Open Design` (including `projects\43ddb523-246c-4d31-a060-96877fc905e8\index.html`), and `OpenCodeCompat` were completely removed on `2026-12-27` (`1,369.69 MB` reclaimed) and superseded by **Google Stitch V2** (`projects/4469108030014710356`). The original inspection findings below are preserved verbatim for audit traceability.

### 2.1 Actual Storage Paths (VERIFIED FACT)

- **Install directory (read-only bundled resources):** `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\resources\open-design\data` contains only `plugin-previews\manifest.json` — **not** user data or projects.
- **Actual user data, config, SQLite DB & projects:** `C:\Users\Yuvraj\AppData\Roaming\Open Design\namespaces\release-stable-win\data\`
  - Config: `app-config.json` (`agentId: "opencode"`, `designSystemId: "default"`, `skillId: null`, `onboardingCompleted: true`, `recentLinkedDirs: "C:\\Users\\Yuvraj\\Desktop\\Project\\Rexora"`, `agentModels.opencode.model: "default"`, `agentModels.amr.model: "deepseek-v4.1-flash-1214"`).
  - Database: `app.sqlite` (6,066,176 B, plus `-shm`/`-wal`).
  - Projects: `projects\43ddb523-246c-4d31-a060-96877fc905e8\`.
  - Runs: `runs\{3afacf18,55c4d324,75fdbe55,c77bc14e}-...\state.json`.
  - Launcher version records: `...\Open Design\stability-launch.json` and `...\launcher\channels\stable\namespaces\release-stable-win\{install.json,runtime.json}` all report `0.27.4` (matching `resources\app\package.json`).
- **Absent directories:** `C:\Users\Yuvraj\.open-design` (`False`) and `C:\Users\Yuvraj\.vela` (`False`).
- **CLI & bundled runtime:**
  - `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\resources\open-design\bin\vela.exe` exists; `--help` exposes `agent`, `audio`, `auth`, `billing`, `collab`, `image`, `login`, `logout`, `media`, `model`, `models`, `resource`, `run`, `share`, `team-projects`, `video`, `whoami`.
  - `resources\open-design\agent-runtimes\deepseek-harness\` contains `manifest.json` and `open-design-dsh-runtime-0.1.0.tgz`.
- **Secrets hygiene:** No keys, tokens, or telemetry identifiers from `open-design-config.json` or `app-config.json` are printed here.

### 2.2 Does the Rexora HTML Proof Project Exist on Disk?

**YES — VERIFIED FACT.**

- **Path:** `C:\Users\Yuvraj\AppData\Roaming\Open Design\namespaces\release-stable-win\data\projects\43ddb523-246c-4d31-a060-96877fc905e8\index.html` (80,583 B, 1,229 lines).
- **SQLite record (`app.sqlite`, read-only):** `projects.id = "43ddb523-246c-4d31-a060-96877fc905e8"`, `name = "Rexora Open Design First Autonomous Ui"`, `sync_state = "local_only"`, created `2026-12-27T05:32:50.411Z`, updated `2026-12-27T05:51:42.822Z`. Note `metadata_json` auto-classified it as `kind: "video"`, `intent: "motion-design"`, `videoModel: "hyperframes-html"` with `linkedDirs: ["C:\\Users\\Yuvraj\\Desktop\\Project\\Rexora"]`.
- **Verified contents:** `<title>Rexora — Design Direction & Flagship Screens</title>`; tokens `#191E23`, `#69B6A2`, `#C18A59`; fonts `Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`; working `theme-dark` / `theme-light` classes; all 7 tab panels (`landing`, `overview`, `analytics`, `calendar`, `composer`, `mobile`, `system`). Companion `.od-frames\` holds `android.html`, `iphone.html`, `neutral.html`, `layout.css`, and `deck-framework.md`.
- **Run history (how `index.html` was created and why retries failed):**

| Run ID (prefix) | `agentId` | Status | `artifactCount` | Verified Failure / Outcome |
| --- | --- | --- | --- | --- |
| `75fdbe55` | `opencode` | `failed` | `0` | `C:\Users\Yuvraj\AppData\Roaming\npm\node_modules\@opencode\cli\bin\opencode.exe is not compatible with the version of Windows you're running.` |
| `c77bc14e` | `amr` | `succeeded` | `0` | Completed without artifact (`exitCode=1` in state metadata). |
| `55c4d324` | `amr` | `failed` | `1` | Wrote `index.html`, then terminated with `AMR_INSUFFICIENT_BALANCE` (`amr_insufficient_balance`). |
| `3afacf18` | `opencode` | `failed` | `0` | `ERROR: Unrecognized flag: --dir in command opencode run`. |

### 2.3 Adapter Status — Antigravity & OpenCode

| Adapter | Installed Binary / Version | PATH Status | Open Design v0.27.4 Adapter Check | Status |
| --- | --- | --- | --- | --- |
| **Antigravity (`antigravity`)** | `C:\Users\Yuvraj\.gemini\bin\agy.exe` (`1.6.0`) | **NOT on PATH** (absent from both User and Machine `Path`) | Native adapter exists (`resources\app\prebundled\daemon\chunks\antigravity-MYKMLL32.mjs` → `chunk-3ELWA4YF.mjs:5983`, `id: "antigravity"`, `bin: "agy"`, stateless transcript mode, no `-c` resume, `supportsCustomModel: false`). | **BLOCKED** — `agy` cannot resolve until `C:\Users\Yuvraj\.gemini\bin` is added to User `Path` (or `agy.exe install` is run) and Open Design restarts. Not probed inside OD. |
| **OpenCode (`opencode`)** | `C:\Users\Yuvraj\AppData\Roaming\npm\opencode.ps1` (`opencode v2.6.7`; 2 processes running during audit) | **On PATH** | `opencodeAgentDef` (`chunk-PGY7LFF6.mjs:2243`, and `byokOpenCodeAgentDef` `:2310`) sets `OPENCODE_WORKSPACE_DIR_FLAG = "--dir"` and passes `args.push("--dir", runtimeContext.cwd)` to `opencode run --format json`. Live `opencode run --help` (v2.6.7) has **no `--dir` flag** (only `--worktree/-w`, `--session`, `--fork`, `--model`, `--agent`, `--format`, `--file`, `--title`, `--archived`, `--thinking`, `--auto`). | **BLOCKED** — CLI flag mismatch directly causes run `3afacf18` failure (`Unrecognized flag: --dir`). Both `cli-windows-x64` and `cli-windows-x64-baseline` binaries exist at 273,401,224 B each; run `75fdbe55` also recorded a Windows incompatibility error on the shim exe. |

---

## 3. Local Study — `website-cloner` (Read-Only Structural Audit)

Inspected `C:\Users\Yuvraj\Desktop\Project\website-cloner` read-only. Never modified, run, or copied into Rexora.

- **Stack (`package.json`):** `ai-website-clone-template` v0.6.2 (Next.js `16.4.6`, React `19.3.1`, Tailwind v4, `@base-ui/react`, `shadcn`, `lucide-react`).
- **Structure:** `src/app/{globals.css,layout.tsx,page.tsx}` plus `src/components/sites/linear/{LinearSite,LinearHeader,LinearHero,LinearHome,LinearFeatures,LinearPlatform,LinearQuotes,LinearFooter,Raw}.tsx`, `linear.css`, `svgs.json`, and `public/sites/linear/{fonts/InterVariable.woff2,img/*.png}`.
- **Tokens & geometry observed (`linear.css`, top rules & breakpoints):**
  - Dark near-black canvas `#08090a`, text `#f7f8f8`, muted `#8a8f98`, dim `#62666d`, hairline border `rgba(255,255,255,0.08)`, accent `--purple: #828fff`.
  - Chrome heights: `64px` announcement strip, sticky `72px` header; max container widths `1440px` / `1436px` / `1320px`.
  - Shape hierarchy: pill CTAs (`9999px`) contrasting against large showcase frames (`20–24px`) and compact inner controls (`4–12px`).
  - Motion & responsive rules: short `0.15s–0.16s ease` color/border transitions; layout breakpoints at `1500px`, `1180px`, `900px`; grids `repeat(3,1fr)`, `2fr 1fr`, `repeat(6,1fr)` collapsing to `1fr` / `1fr 1fr`.
- **Hard exclusion boundary:** Do **not** copy `svgs.json`, `InterVariable.woff2`, screenshots, Linear copy, logo marquee (`OpenAI`, `Vercel`, `ElevenLabs`, `Salesforce`, `Figma`, `Coinbase`, `Ramp`), `"50,000 companies"` claims, or Linear's purple `#828fff` / cold `#08090a` ground. Only the general rhythm (accessible sticky header, above-the-fold product frame, hairline-divided 3-column architectural row, multi-column footer) is applicable — already noted in `REXORA_DESIGN_REFERENCES.md` §4.

---

## 4. Reference Synthesis (Marketing Sites vs. SaaS Dashboards)

Marketing surfaces and daily product workspaces solve opposite problems. Mixing them creates either a sluggish brochure app or a sterile landing page. Principles below are **INFERENCE / PROPOSAL** distilled for Rexora — zero assets, copy, or layouts are copied verbatim.

### 4.1 Marketing-Site References

Sources reviewed (factual awards verified via web search): **Dropbox Brand** by Daybreak Studio (CSS Design Awards Website of the Year 2025, score 9.03), **Exat Typeface** by Studio Size & RISE2 Studio (CSS Design Awards 2025 Website of the Year nominee, score 8.83), **Awwwards** editorial/interactive patterns, **SpaceX** narrative landing pages, **GoDaddy** mainstream conversion clarity, and **Linear marketing** (studied structurally via §3).

| Dimension | Extracted Principles Across References | Application to Rexora Marketing (`/`, `/features`, `/workflows`, `/channels`, `/studio`, `/pricing`) | Deliberately Rejected |
| --- | --- | --- | --- |
| **Typography** | Exat Typeface treats type scale and rhythm as primary architecture; Linear marketing tightens grotesque headings and pairs mono release metadata; GoDaddy prioritizes universally legible hierarchy for non-technical buyers. | Use `Newsreader` (optical serif, 300–400, 32–54px, tight `-0.028em`) for **one** dramatic headline per page, paired with plain `Plus Jakarta Sans` body (≤ 65–72ch) and `JetBrains Mono` strictly for timestamps, versions, and pricing figures. | Giant 90px+ brutalist display text that pushes the product below the fold; gradient-filled headline words; ALL-CAPS eyebrow labels above every heading. |
| **Layouts** | SpaceX uses full-bleed narrative pacing (one mission per band); Dropbox Brand structures guidelines as an interactive studio desk; Linear marketing alternates asymmetric hero + hairline-divided 3-column architectural rows + `2fr 1fr` splits. | Asymmetric left-aligned hero with product frame visible at `1440×900`, alternating editorial narrative bands and hairline-divided architectural rows (`RexoraWorkflowTrio` pattern), generous 80–120px vertical band spacing on desktop. | Identical 3-column floating SaaS icon-card walls; logo marquees or fabricated customer quotes; cluttered bento grids for prose. |
| **Navigation** | Linear marketing keeps a quiet sticky `68–72px` header with grouped menus (`Product` / `Resources`) and clear divider before auth actions; GoDaddy keeps one unmistakable conversion CTA reachable everywhere. | Single sticky top bar (`56–72px`), accessible dropdown menus (`aria-haspopup="menu"`, `Escape`/outside-click close), theme switcher, `Sign in` quiet link, and **one** mineral-jade primary CTA. Multi-column grouped footer. | Announcement-banner stacking above the header; mega-menus filled with marketing blurbs; competing bright buttons in the navbar. |
| **Visual hierarchy** | Awwwards winners earn attention with contrast between one rich focal artifact and quiet surrounding space; Dropbox Brand focuses color selectively rather than tinting every surface. | Graphite canvas (`#191E23`) or Day Grove (`#F2F3F1`) lets the framed product screenshot carry visual complexity; one copper rule or italic jade word acts as the sole focal accent per band. | Atmospheric neon glows behind every card; purple washes (`#828fff`); decorative icons beside every section heading. |
| **Interaction patterns** | Dropbox Brand turns documentation into tactile micro-demos; GoDaddy lowers signup friction with plain-language step copy. | Interactive preview tabs / calm workflow switcher showing real Rexora capabilities (caption rewrite, approval gate, `16:9 → 9:16` reframe) with honest `Sample data` labeling. | Fake live-chat bubbles, pop-up exit-intent modals, or controls that animate without changing real state. |
| **Motion** | Exat Typeface uses kinetic type pacing; SpaceX relies on steady scroll choreography; Linear marketing emphasizes crisp `150–160ms` state feedback and perceived speed. | One orchestrated above-the-fold entrance (`320ms cubic-bezier(.22,1,.36,1)`), subtle CSS perspective layering for the product frame, instant reduced-motion fallback. Zero heavy WebGL required. | Scroll-jacking, looping ambient floats, delayed text masks that hide headlines on load, or heavy 3D bundles hurting LCP. |
| **Responsive behaviour** | Linear marketing collapses 6-col / 3-col bands cleanly across `1180px` and `900px`; GoDaddy ensures mobile readers immediately see value + CTA without horizontal overflow. | Stack hero text → primary CTA → cropped crisp product frame cleanly on `390px`; single-column editorial bands; `44px` minimum tap targets; collapse nav into an accessible drawer. | Desktop diagrams shrunk to unreadable widths; clipped horizontal carousels on mobile. |
| **Information architecture** | SpaceX sequences "why → proof → capability → action"; GoDaddy answers pricing and channel compatibility up front so buyers self-qualify quickly. | `/` (one idea + proof + CTA) → `/workflows` (draft-to-published arc) → `/channels` (honest support matrix) → `/studio` (local clip/voice proof) → `/pricing` (tabular mono plans) → `/security`, `/privacy`, `/terms`. | Burying channel limitations or pricing behind sales gates; mixing operational dashboard copy onto marketing pages. |

### 4.2 SaaS Dashboard References

Sources synthesized: **Linear app**, **Stripe Dashboard**, **Vercel Dashboard**, **Buffer Publish**, and **Notion**.

| Dimension | Extracted Principles Across References | Application to Rexora App (`/{ws}/*`) | Deliberately Rejected |
| --- | --- | --- | --- |
| **Typography** | Linear uses disciplined grotesque sans for scanning; Vercel restricts monospace to IDs, builds, and hashes; Stripe anchors each panel on one dominant tabular figure with quiet delta line below. | `Plus Jakarta Sans` exclusively across app chrome, modals, drawers, nav, and profile names (**zero serif**). `JetBrains Mono` with `tabular-nums` strictly for metrics, timestamps, counts, IDs, and axis labels. | Editorial serif in modal/drawer titles or greetings; 7 legacy display fonts; oversized dashboard headings competing with data. |
| **Layouts** | Stripe separates metric strips cleanly with rules and pairs primary chart with secondary breakdown; Notion uses quiet breathing room like digital paper; Vercel lets the shell recede so content occupies the frame. | 12-column content grid (`8/4` then `5/7` on Overview), single ruled 4-metric ledger instead of 4 floating cards, nested cards prohibited (panels contain rows + 1px rules at 60% alpha). | Floating widget walls; double-bordered cards inside cards; pure-black AMOLED as default; ultra-tight low-padding developer density that fatigues reviewers. |
| **Navigation** | Linear groups sidebar links by intent rather than flat route count and elevates `⌘K`; Buffer centers navigation around queue, calendar, and channels. | Fixed `236–248px` sidebar (`200px` at 1024–1279px, drawer below 1024px) grouped into `Workspace` / `Create` / `Team` with `Settings` & `Help` pinned bottom; `⌘K` palette; work-implying counts only (pending approvals, drafts). | 16+ flat ungrouped nav items; badge counts on every route; nested 3-level accordions; multi-row top toolbars. |
| **Visual hierarchy** | Stripe whispers chart styling (thin strokes, muted gridlines, clear tooltip); Linear steps surface luminance delicately (`sidebar < bg < surface < elevated`); Buffer keeps post state readable at a glance. | Graphite luminance ramp (`#151A1E` → `#191E23` → `#20272D` → `#29323A`); one jade-filled primary button per view; copper exclusively for time/approval/stale-reconnect states; `status = text + dot`. | Multi-colored status pills for every network; competing red/blue/purple/green "AI" badges; zebra-striped tables; neon hover glows. |
| **Interaction patterns** | Linear prioritizes keyboard flows (`⌘K`, Escape, focus return); Buffer treats the queue and composer as first-class editable objects; Notion supports calm inline editing with predictable save states. | Contextual inspection drawer for posts/approvals without leaving the table or calendar; write-once/adapt-per-channel composer; visible `Sample data` provenance pill in demo workspaces; explicit empty/error/retry states. | Actionless demo buttons; modal chains for simple edits; disabled controls for roles that should simply not see owner actions; AI sparkles as primary navigation. |
| **Motion** | Linear & Vercel move at tool speed (`100–240ms`), letting users act without waiting for choreography; Stripe renders data series crisply so numbers are read immediately. | `150ms` micro interactions, `240ms` drawer/modal enter (`160ms` exit), `320ms` view entrance, max 6-item `40ms` stagger, `isAnimationActive={false}` on charts, Anime.js single engine for product motion. | Bouncing springs in tables, chart draw-in animations on every tab switch, or idle pulsing dots/shimmers outside real loading states. |
| **Responsive behaviour** | Buffer & Notion re-prioritize mobile around the immediate action (today's queue, quick draft) rather than squeezing desktop tables into phone viewports. | `390px`-first mobile shell: `2×2` hairline metric ledger, compact sparkline, queue above activity, 4-item bottom dock, `44px` touch targets; tablet (`1024px`) stacks analytics/calendar rails cleanly. | Horizontally scrolling desktop dashboards pretending to be mobile-ready; tiny `< 32px` icon buttons; shrunk multi-column tables. |
| **Information architecture** | Stripe separates Overview (health + trend) from Analytics (comparison); Buffer separates Calendar (when) from Queue/Posts (state) and Approvals (who decides); Vercel isolates Settings & Audit cleanly. | One question per route: Overview (performance → next ship → attention), Analytics (period comparison), Calendar (what lands when), Approvals (what waits on me), Posts (find/act), Studio/Creative Studio (compose & clip), Activity (mono audit log). | Duplicating analytics charts across Overview, Posts, and Reports; mixing team chat, settings, and billing into the primary creation flow. |

---

---

### 4.3 Design Skill Evaluation Preserved (UI/UX Pro Max & Gravity UI)

Prior evaluation recorded in `docs/architecture/REXORA_DESIGN_REFERENCES.md` §2 remains valid under **Night Grove / Day Grove**:
- **`ui-ux-pro-max` (`~/.agents/skills/ui-ux-pro-max`, Python BM25 search):** Validated editorial serif + sans + mono pairing, `≥ 4.5:1` WCAG AA contrast, visible focus states, and `prefers-reduced-motion` discipline, while explicitly rejecting third-party Rose/Blue defaults in favor of Rexora's Graphite + Mineral Jade + Warm Copper tokens.
- **`Gravity UI Skills` (`@gravity-ui/uikit` / `@gravity-ui/charts`):** Rejected to avoid introducing a competing UI library alongside Next.js + Tailwind + Radix UI + Recharts.

## 5. Google Stitch Status (Verified Live & Exported)

Google Stitch V2 generation is **complete and exported** inside the repository:

- **`C:\Users\Yuvraj\.gemini\bin\agy.exe plugin list` (VERIFIED FACT):**
  `stitch (enabled, 1.2.6)` — Source: `antigravity-plugins-official`, Components: `9 skills, 1 MCP server`.
- **`list_plugin_accounts` (VERIFIED FACT):**
  `plugin stitch, provider stitch (api_key): connected; CLIs: stitch; domains: stitch.googleapis.com` (`STITCH_API_KEY` env var remains unset; auth held in Plugins Manager).
- **Generated Project & Local Export (VERIFIED FACT):**
  - Project: `projects/4469108030014710356` (`https://stitch.google.com/projects/4469108030014710356`)
  - Conversation: `6211778893712490500`
  - Manifest: [`docs/design/stitch-exports/MANIFEST.json`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/stitch-exports/MANIFEST.json) (exported `2026-12-27T16:10:44Z`)
  - Artifacts: `DESIGN.md` (`node_8442931228208058572`), `tailwind.config.js`, 5 component sheets (`button`, `input-field`, `tabs`, `toggle`, `typography`), and **17 screens** (Wave 1: 7 screens; Wave 2: 10 screens). See [`docs/design/REXORA_STITCH_DESIGN_REPORT.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/docs/design/REXORA_STITCH_DESIGN_REPORT.md) for exact node IDs, contrast checks, and unslop review.

## 6. Brand, Logo & Rule Reconciliation (Updated State)

1. **Canonical geometric `R` logo landed in `public/assets/branding/` & `src/` (VERIFIED FACT):**
   - `public/assets/branding/{rexora-mark.svg,rexora-icon.svg,rexora-logo-horizontal.svg}` now contain Rexora's clean original monoline/geometric aperture `R` mark in Mineral Jade (`#69B6A2`) + Warm Copper (`#C18A59`) on Graphite (`#191E23`).
   - All 10 active `src/` call sites (`src/app/layout.tsx:84-85`, `Sidebar.tsx:245`, `MarketingFooter.tsx:54`, `MarketingNavbar.tsx:123`, `ErrorPage.tsx:115`, `LoginPage.tsx:538`, `SettingsPage.tsx:603,611,620`, `src/mocks/media.ts:142-143`, `src/mocks/workspaces.ts:8`) point to `/assets/branding/rexora-mark.svg`.
   - Legacy `public/assets/branding/rexora-logo-universal.png` (`91,879 B`, `scalebranding` red bull-horns stock asset from commit `0507fae8`) has **zero** references in `src/` and is flagged for optional cleanup. `PixelRexoraLogo.tsx` does not exist in `src/` or git history.
2. **Design-direction naming reconciled:**
   - Root `DESIGN.md` is now the single canonical Night Grove / Day Grove spec; `docs/architecture/DESIGN.md` (Obsidian Slate) and `docs/architecture/REXORA_DESIGN_REFERENCES.md` (Studio Linen & Deep Pine) now display explicit `SUPERSEDED` banners.
3. **Open Design workflow caveat (historical):**
   - Open Design v0.27.4 has been completely removed (`OPENDESIGN_COMPLETE_REMOVAL_REPORT.md`); Google Stitch V2 is the active design workbench.

---

## 7. Files Read & Commands Run (Completion Record)

- **Files created:** `docs/design/REXORA_REFERENCE_STUDY.md` (only file written; zero edits to `src/`, `server/`, `DESIGN.md`, `promo/`, `website-cloner`, or Open Design config).
- **Files read / inspected:** `AGENT_CORE.md`, `SOUL.md`, `PROJECT_RULES.md`, `DESIGN.md`, `docs/design/REXORA_DESIGN_RESEARCH.md`, `docs/design/REXORA_SCREEN_INVENTORY.md`, `docs/architecture/REXORA_DESIGN_REFERENCES.md`, `src/app/layout.tsx`, `public/assets/branding/{rexora-mark.svg,rexora-icon.svg,rexora-logo-horizontal.svg,rexora-logo-universal.png}`, `design-system/PREVIEW.html` (head), `C:\Users\Yuvraj\Desktop\Project\website-cloner\{package.json,src/app/globals.css,src/app/layout.tsx,src/components/sites/linear/linear.css,LinearHome.tsx}`, Open Design `app-config.json` (sanitized), `stability-launch.json`, `install.json`, `runtime.json`, `app.sqlite` (read-only), `runs/*/state.json` (non-secret fields), `projects/43ddb523-246c-4d31-a060-96877fc905e8/index.html` (targeted inspection), `antigravity-MYKMLL32.mjs`, `chunk-3ELWA4YF.mjs`, `chunk-PGY7LFF6.mjs`.
- **Probes run:** `git rev-parse --short HEAD`, `agy.exe --version`, `agy.exe --help`, `agy.exe plugin list`, `list_plugin_accounts`, `opencode --version`, `opencode --help`, `opencode run --help`, `vela.exe --help`, boolean env checks on `STITCH_API_KEY`, recursive `Select-String` logo caller audit, `git log -n 5 --all -- "*PixelRexoraLogo*"`, and web search verifying CSS Design Awards 2025 winners (`Dropbox Brand` 9.03, `Exat Typeface` 8.83).
- **Not checked / out of scope:** Did not modify User `Path`, restart Open Design, test an Open Design run, connect Stitch, run app build/lint/tests (no code edited), or audit `src/styles/globals.css` / `Sidebar.tsx` / rendered screenshots (owned by `design-critic`). Not independently reviewed yet.
