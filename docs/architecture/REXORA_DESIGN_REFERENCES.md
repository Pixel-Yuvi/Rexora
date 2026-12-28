> [!IMPORTANT]
> **SUPERSEDED:** This historical *Studio Linen & Deep Pine / Smoked Walnut* direction has been superseded by the canonical **Night Grove / Day Grove** design system in [`../../DESIGN.md`](../../DESIGN.md) and the Google Stitch V2 reference study in [`../design/REXORA_REFERENCE_STUDY.md`](../design/REXORA_REFERENCE_STUDY.md). Historical research notes below are preserved unchanged for provenance.

# Rexora — Award-Winning Website Reference Study & Skill Evaluation

**Updated:** 2026-12-25  
**Role:** Art direction research informing Rexora's **Studio Linen & Deep Pine** visual world.

---

## 1. Studied Reference Websites

| Reference | Recognition / Source | What Makes It Visually Excellent | Typography & Color Lessons | Motion & Interaction | Original Principle Extracted for Rexora |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dropbox Brand** (Daybreak Studio) | CSS Design Awards — Website of the Year 2025 / Best UX (`cssdesignawards.com/sites/dropbox-brand/46960/`) | Turns structured brand/workflow documentation into a tactile, expressive studio workspace rather than a cold corporate grid | Expressive custom display scales paired with vibrant, purposeful color focal points rather than evenly spread tints | Intentional cubic-bezier curves (`cubic-bezier(0.65, 0, 0.45, 1)`), immediate feedback on controls, interactive widgets | Make Rexora's interactive product walkthrough and caption studio feel like a hands-on creative desk, not static cards |
| **Exat Typeface** (Studio Size & RISE2 Studio) | CSS Design Awards 2025 — Best UI Site (`cssdesignawards.com/blog/2025-website-of-the-year-winners/`) | Confident modernist grid rhythm, kinetic type hierarchy, bold scale shifts doing the structural work | Type itself acts as primary visual architecture; disciplined spacing lets letterforms breathe | Kinetic type reveals tied to interaction and scroll pacing | Use `Newsreader` optical serif headlines at dramatic scale with generous breathing room instead of decorative borders and eyebrows |
| **Claude / Anthropic Design Philosophy** | Official guide (`claude.com/resources/articles/improving-frontend-design-through-skills`) | Humanist warmth, strong point of view, deliberate pairing away from default AI tropes | Rejects generic purple-blue gradients, uniform card kits, and system sans monotony | One orchestrated page-load moment rather than scattered fades on every element | Build a calm, warm editorial identity specifically grounded in publishing & media — **NOT** copying Anthropic's exact terracotta `#D97757` |
| **ElevenLabs** | Design system analysis | Reads like a quiet print magazine: organic warm stone canvas, espresso ink, crisp white cards, airy line height | Light-weight display headings + warm stone secondary ink (`#777169`) + restrained hairline dividers | Calm, understated surface transitions | Give light mode museum-grade warmth (`#F8F6F2` alabaster linen, `#1C1A17` espresso ink, `#E0D9CE` sand hairlines) |
| **Notion** | Design system analysis | "Digital paper" comfort built for multi-hour workspace sessions | Warm ivory `#F6F5F4` light mode; independently art-directed soft charcoal `#191919` dark mode (never inverted pure black) | Crisp state changes that prioritize reading and editing stability | Pair warm alabaster light mode with independently tuned **Smoked Walnut** dark mode (`#141311`) so extended work feels effortless |
| **Linear** | Design system analysis | Precision software-craft elevation using luminance stepping and tight optical display tracking | Layered neutral surfaces with ultra-subtle hairlines and single authoritative interactive accent | Spring tab indicators and crisp micro-feedback | Apply Linear-grade luminance stepping and alignment inside the authenticated workspace without importing cold blue-black mood |

---

## 2. Design Skill Evaluation

| Resource | Repository / Path | Compatibility with Rexora | Decision | Reasoning |
| :--- | :--- | :--- | :--- | :--- |
| **frontend-design** + **design-md** + **impeccable** | Already in `~/.agents/skills` | Native markdown skills (zero deps) | **USED IN THIS REDESIGN** | Loaded directly; guided palette differentiation, craft floor checks, and refusal of AI clichés (no eyebrows, no gradient headline words, no identical icon card grids) |
| **UI/UX Pro Max** | `~/.agents/skills/ui-ux-pro-max` (`7ecc21c…`, MIT) | Offline Python BM25 style/palette/typography/UX search | **INSTALLED & USED** | Ran locally with Python 3.15.3. Adopted its editorial serif+sans+mono pairing validation and high-priority UX rules (contrast 4.5:1, focus visibility, reduced motion, ≤1–2 key animations/view). **Critically rejected** its Rose/Blue `#E11D48`/`#2563EB` palette in favor of Rexora's warm Studio Linen & Deep Pine |
| **animate** | `~/.agents/skills/animate` (`82d613b…`, MIT) | Motion decision gate & easing/reduced-motion guide | **INSTALLED & USED** | Applied transform/opacity-only discipline, strong `cubic-bezier(0.23, 1, 0.32, 1)` ease-out, no `scale(0)`, no `transition: all`, and `prefers-reduced-motion` |
| **Gravity UI Skills** | `github.com/gravity-ui/skills` (MIT) | Teaches `@gravity-ui/uikit` / `@gravity-ui/charts` component APIs (`--g-*` tokens) | **REJECTED for installation** | Rexora uses Next.js + Tailwind + Radix UI + Recharts, **not** `@gravity-ui/*`. Adding Gravity UI risks introducing a competing component ecosystem |
| **Open Design (`v0.27.4`)** | `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\Open Design.exe` | Standalone Electron canvas app; `agentId` still `opencode`; `agy.exe` 1.6.0 exists at `~/.gemini/bin/agy.exe` but not on User PATH | **PRESERVE (INTEGRATION UNVERIFIED)** | To connect without breaking config: add `C:\Users\Yuvraj\.gemini\bin` to User PATH, restart Open Design, select Antigravity in Settings |
| **Three.js / R3F / GSAP skills** | `~/.agents/skills/{gsap-*,threejs-*}` (MIT) | Docs-only markdown skills (`gsap`/`three`/`R3F` NOT in `package.json`) | **READ / DEFER npm deps** | Read `gsap-core` & `threejs-fundamentals`; kept `motion@12.4.7`, `animejs@4.0.0`, and CSS scroll-driven motion to avoid unnecessary bundle bloat |

---

## 3. Core Anti-Cliché Rules Applied

1. **No Anthropic terracotta clone:** Primary accent is **Deep Studio Pine (`#1B4D42` light / `#6FB3A1` dark)** with quiet **Burnished Brass (`#B8864B`)** — original to Rexora's studio desk identity.
2. **No ALL-CAPS eyebrow labels** above every heading. Headlines stand confidently on their own.
3. **No gradient headline words** or neon zero-offset glows.
4. **No identical icon+heading+text card grids** as the whole landing page. Replaced with asymmetric editorial storytelling bands, bespoke studio still-life imagery, real framed workspace captures, and open hairline indexes.
5. **Independently art-directed Light & Dark modes** — Light (`Studio Linen`) is warm alabaster paper; Dark (`Smoked Walnut`) is rich espresso charcoal, never an automatic inversion.

---

## 4. Local Design Reference Study — `website-cloner` (2026-12-27)

Inspected the standalone local study at `C:\Users\Yuvraj\Desktop\Project\website-cloner` (`http://127.0.0.1:3000/`) read-only. Never modified, deployed, or imported into Rexora.

| General Principle Extracted (Original Rexora Implementation) | Explicitly Excluded / Never Copied |
| :--- | :--- |
| Crisp `68–72px` header with accessible `Product` / `Resources` dropdown menus (`aria-haspopup="menu"`, `Escape` & outside-click close, subtle hairline separator before auth actions) | Linear logo, wordmark, icons, SVGs (`svgs.json`), and CDN assets |
| Left-aligned asymmetric hero with action pair + compact status pill so the real product preview appears cleanly above the fold at `1440×900` | Linear's dark monochrome palette, Inter/Geist headline style, or exact page sequence |
| Single horizontal hairline-divided 3-column architectural row (`RexoraWorkflowTrio`: channel readiness, approval gate, `16:9 → 9:16` clip reframe) instead of floating SaaS box grids | Linear copy, product mockups, testimonials ("50,000 companies", customer quotes), and customer logo marquee |
| Two-tone display headings (primary ink + calm muted companion line) & crisp multi-column footer (`MarketingFooter`: Product, Workspace, Creative & Team, Resources) | Any third-party brand claims or fabricated metrics |
