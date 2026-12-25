# REXORA Agent Skill Policy

**Status:** canonical for skill activation. `AGENTS.md` is the technical rulebook; this file is the skill-specific source of truth.
**Updated:** 2026-12-25

## 1. One store, every agent

Every skill lives once in `~/.agents/skills` (60 verified skills as of 2026-12-25, ~8.06 MB logical). Each kept-agent location is one directory junction to it:
`~/.config/opencode/skills`, `~/.gemini/skills`, `~/.gemini/config/skills`, `~/.freebuff/skills`, and `<repo>/.agents/skills`.

- Do not install a skill into one agent's folder.
- Do not copy a skill into the repository.
- Run `npm run skills:consolidate` to audit and `npm run skills:consolidate:apply` to repair the junctions.
- Confirm a skill exists by reading `<store>/<skill>/SKILL.md`; otherwise report `UNVERIFIED`.
- Full manifest and audit: `docs/audits/FREEBUFF_SKILL_AUDIT_2026-12-25.md` and `docs/audits/FREEBUFF_SKILL_MANIFEST_2026-12-25.json`.

## 2. Kept agents

Only OpenCode, Google Antigravity, and Freebuff are kept agents. Other AI agents, tools, CLIs, and MCP servers were removed from this PC and project.
Note: `opencode.exe` is currently incompatible on this Windows host; use Antigravity and Freebuff until repaired.

## 3. ECC collection — first stop for routing

The ECC skill collection (`affaan-m/ECC`, MIT) is installed in the same canonical store.
Entrypoints: `ecc-guide` (routing and questions), `configure-ecc` (setup), `ecc-recipes` (workflows).

Every agent should:
1. Consult `ecc-guide` (or this routing table) before choosing specialist skills for any task.
2. Read the matching `SKILL.md` before editing code or making design decisions.
3. Name the skill(s) actually read and used in the handoff report (never claim an unread skill was used).
4. Report `BLOCKED — <skill> missing` instead of improvising when a required skill is absent.

## 4. Task routing (60 verified skills)

- **UI/UX design intelligence:** `ui-ux-pro-max` (local Python search, apply critically), `design-md`, `impeccable`, `frontend-design`, `openui`, `tailwindcss-development`.
- **UI review & accessibility:** `web-design-guidelines`, `accessibility`, `frontend-a11y`, `core-web-vitals`.
- **Motion & micro-interactions:** `animate` (preferred gating/easing/reduced-motion guide), `motion-foundations`, `motion-patterns`, `motion-designer` (rendered/video motion), `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-plugins`, `gsap-performance`, `gsap-frameworks`, `gsap-utils`. (Note: `gsap` npm package is NOT installed; use `motion` / `animejs` / CSS unless a dependency is explicitly approved.)
- **3D / shaders / WebGL:** `threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-textures`, `threejs-shaders`, `threejs-animation`, `threejs-react-three-fiber`, `threejs-performance`. (Note: `three` / R3F npm packages are NOT installed; docs only until explicitly justified.)
- **Image direction:** `imagegen-frontend-web`.
- **Video / creative:** `ffmpeg`, `video-editing`, `short-video-distribution`.
- **Frontend & React:** `react-patterns`, `react-best-practices` (frontmatter: `vercel-react-best-practices`), `typescript-patterns`, `nextjs-turbopack` (note: targets Next 16+; Rexora is on Next 15.5.29).
- **Database & Supabase:** `supabase`, `supabase-postgres-best-practices`, `postgres-patterns`, `database-migrations`.
- **Backend & API:** `backend-patterns`, `api-design`, `error-handling`, `api-connector-builder`. (Removed stale `fastapi-patterns` reference — not installed.)
- **Security:** `security-review`, `agent-security-hardening`, `web-perimeter-owasp-2025-audit`.
- **Testing & QA:** `agent-browser` CLI (`npx -y agent-browser`) for live browser checks, Playwright (`npx playwright test`) for repeatable regression suites, `e2e-testing`, `react-testing`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `milestone-verification`.
- **ECC routing/meta:** `ecc-guide`, `configure-ecc`, `ecc-recipes`.

### Rejected / Deferred external packs
- **Gravity UI (`gravity-ui/skills`, MIT):** rejected for installation — targets `@gravity-ui/*` component ecosystem rather than Rexora's Tailwind + Radix + Recharts stack.
- **Spline / Motion AI Kit / Remotion skills:** deferred/rejected per `docs/audits/FREEBUFF_SKILL_AUDIT_2026-12-25.md`.

## 5. Brand & Design Rules (Canonical)
- **Logo:** Always use the original Rexora vector mark `/assets/branding/rexora-mark.svg` (`PixelRexoraLogo.tsx` removed 2026-12-25). Do NOT use `rexora-logo-universal.png` (watermarked).
- **Theme:** **Studio Linen & Deep Pine** light default (`#F8F6F2`, `#1C1A17`, `#1B4D42`, `#B8864B`) + **Smoked Walnut** dark mode (`#141311`, `#F2EFE9`, `#6FB3A1`, `#D1A670`), using `--rgb-*` channel mirrors so Tailwind opacity modifiers work.

## 6. Verification

- `npm run skills:consolidate` — store and junction audit.
- `npm run ai-os:verify` — workforce and model routing checks.
- `npm run agents:sync:check` — kept-agent MCP config audit.
- `node scripts/agents-sync.mjs --compact` — compact local agent session stores.
