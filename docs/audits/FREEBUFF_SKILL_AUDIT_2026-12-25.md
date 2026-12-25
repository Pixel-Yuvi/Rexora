# Freebuff Skill Audit and Installation Report — 2026-12-25

Owner: Freebuff (supporting agent). Scope: shared skill environment, Open Design inspection, and approved skill installation for Rexora.
Date/time: 2026-12-25, ~13:25 IST.
Labels: **VERIFIED FACT**, **INFERENCE**, **PROPOSAL**, **UNVERIFIED**, **BLOCKED**.

Machine-readable manifest: `docs/audits/FREEBUFF_SKILL_MANIFEST_2026-12-25.json`.
Related files preserved unchanged: `docs/audits/FREEBUFF_BASELINE_REPORT_2026-12-25.md`, `docs/audits/FREEBUFF_FINDINGS_2026-12-25.md`.

## 1. Result summary

- **VERIFIED FACT** — Canonical skill store is `C:\Users\Yuvraj\.agents\skills`. It had 39 skills (3.81 MB logical). I added 21 selected skills with pinned upstream commits and licenses. It now has 60 skills (8.06 MB logical / about 9.2 MB allocated on disk).
- **VERIFIED FACT** — I removed nothing, overwrote no existing skill, changed no project dependency, edited no application file, and made no commit or push.
- **VERIFIED FACT** — All 60 skills have one `SKILL.md` with valid `name` and `description` frontmatter. There are 0 duplicate skill names, 0 missing `SKILL.md` files, and 0 conflicting copies seen by the repo consolidation audit.
- **VERIFIED FACT** — Five junctions point to the canonical store: `~/.freebuff/skills`, `~/.gemini/skills`, `~/.gemini/config/skills`, `~/.config/opencode/skills`, and `<repo>/.agents/skills`. Each resolves all 60 skills. `~/.gemini/config/skills.json` is valid JSON and points to `<repo>/.agents/skills`.
- **VERIFIED FACT** — `ui-ux-pro-max` local search ran successfully with Python 3.15.3 (query: `saas analytics dashboard dark`, domain `style`; returned 3 rows).
- **UNVERIFIED** — Live in-app skill listing after install. The Freebuff chat loaded its skill list before installation. Antigravity was not restarted and no model prompt was run to confirm its live list.
- **VERIFIED FACT** — Open Design v0.27.4 is installed and includes an Antigravity agent adapter (`id: antigravity`, `bin: agy`). Its active config still selects `opencode`, whose CLI fails on this Windows host. `agy.exe` v1.6.0 exists at `C:\Users\Yuvraj\.gemini\bin\agy.exe`, but is not on the Windows PATH.
- **PROPOSAL** — Add `C:\Users\Yuvraj\.gemini\bin` to the user PATH, restart Open Design, and switch its agent to Antigravity in Settings. Then use Open Design as a separate design canvas and hand references to Antigravity. Live connection remains **UNVERIFIED**.

## 2. Skill store and discovery

**VERIFIED FACT** — Before/after totals:

| Measure | Before | Added | After |
|---|---:|---:|---:|
| Skills in canonical store | 39 | 21 | 60 |
| Logical size | 3.81 MB | 4.25 MB | 8.06 MB |
| `SKILL.md` frontmatter (name + description) chars | 14,517 | 8,855 | 23,372 |
| Approx. discovery tokens (chars / 4) | ~3,629 | ~2,214 | ~5,843 |

- **VERIFIED FACT** — Token estimate is approximate. Only name and description are loaded for discovery; full `SKILL.md` bodies load on demand.
- **VERIFIED FACT** — Largest new skill is `ui-ux-pro-max` (3.79 MB, 94 files: `SKILL.md` 18.7 KB, Python scripts, CSV/JSON catalogs). Its data files are read by local scripts, not injected into context.
- **VERIFIED FACT** — Bridge paths and link types:

| Path | Link type | Target | Entries / test |
|---|---|---|---|
| `C:\Users\Yuvraj\.agents\skills` | real directory | canonical | 60 |
| `C:\Users\Yuvraj\.freebuff\skills` | Junction | canonical | 60; `threejs-shaders/SKILL.md` readable |
| `C:\Users\Yuvraj\.gemini\skills` | Junction | canonical | 60; readable |
| `C:\Users\Yuvraj\.gemini\config\skills` | Junction | canonical | 60; readable |
| `C:\Users\Yuvraj\.config\opencode\skills` | Junction | canonical | 60; readable |
| `C:\Users\Yuvraj\Desktop\Project\Rexora\.agents\skills` | Junction | canonical | 60; readable |

- **VERIFIED FACT** — `npm run skills:consolidate` (plan only, nothing changed) reports: canonical 60 skills, 8.1 MB; opencode/gemini/project junctions 60; 0 merges; 0 conflicts.
- **VERIFIED FACT** — That script checks `<repo>/.freebuff/skills` (project-level), not `~/.freebuff/skills`, so its “freebuff missing” line refers to the project path only. The user-level Freebuff junction exists and works. Its store list also omits `~/.gemini/config/skills` and plugin directories.

## 3. Audit of the existing 39 skills

**VERIFIED FACT** — All 39 were preserved. None has a duplicate frontmatter name. No `SKILL.md` is missing or invalid.

| Category | Existing skills (all ALREADY AVAILABLE) |
|---|---|
| UI/UX and product design | `design-md`, `frontend-design`, `frontend-patterns`, `impeccable`, `openui`, `web-design-guidelines`, `accessibility`, `frontend-a11y`, `core-web-vitals`, `tailwindcss-development` |
| Motion | `motion-foundations`, `motion-patterns`, `motion-designer` |
| Video / creative | `ffmpeg`, `video-editing`, `short-video-distribution` |
| Core engineering | `nextjs-turbopack`, `react-best-practices` (frontmatter name `vercel-react-best-practices`), `react-patterns`, `typescript-patterns`, `postgres-patterns`, `database-migrations`, `backend-patterns`, `api-design`, `error-handling`, `api-connector-builder` |
| Security | `security-review`, `agent-security-hardening`, `web-perimeter-owasp-2025-audit` |
| Testing / debug / browser | `e2e-testing`, `react-testing`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `milestone-verification`, `agent-browser` |
| Workflow meta | `configure-ecc`, `ecc-guide`, `ecc-recipes` |

### Overlap (kept on purpose)

- **VERIFIED FACT** — Overlapping clusters exist:
  - Accessibility/UI: `accessibility`, `frontend-a11y`, `web-design-guidelines`.
  - Design: `design-md`, `impeccable`, `frontend-design`, `openui`, plus new `ui-ux-pro-max`.
  - Motion: `motion-foundations`, `motion-patterns`, new `animate`, and new `gsap-*`; `motion-designer` is for rendered/video motion, not UI motion.
  - React/Next: `react-patterns`, `react-best-practices`, `react-testing`, `nextjs-turbopack`.
  - Security: `security-review`, `agent-security-hardening`, `web-perimeter-owasp-2025-audit`.
- **INFERENCE** — The overlap is manageable with routing rules; deleting or merging existing skills is not needed and was not done.

### Outdated, broken, or risky items found

- **VERIFIED FACT** — `AGENT_SKILL_POLICY.md` line 42 lists `fastapi-patterns` for API work, but that skill is not installed. It also has no routing entries yet for the 21 new skills. I did not edit the file because it is part of other staged work.
- **VERIFIED FACT** — `nextjs-turbopack` targets Next.js 16+ (`proxy.ts`, Turbopack defaults). Rexora uses Next.js 15.5.29. The middleware/`proxy.ts` advice does not apply directly.
- **VERIFIED FACT** — Folder `react-best-practices` has frontmatter name `vercel-react-best-practices`. This folder/name mismatch can confuse discovery or deduplication.
- **VERIFIED FACT** — `react-best-practices` (Vercel) and `web-design-guidelines` already exist in the shared store; Antigravity also has a Vercel plugin with 40 skills that overlaps these.
- **VERIFIED FACT** — Existing executable content:
  - `agent-browser`: 3 shell templates.
  - `impeccable`: bundled JS/CMD scripts (largest `live-browser.js`, ~570 KB) with browser/network references.
  - `motion-designer`: Python/CDP/doctor/install scripts; `setup_kokoro.sh` and `setup_music.sh` use `curl` to download model files and require `uv`.
  - `systematic-debugging`: example TS and shell helper.
  - **INFERENCE** — These are pre-existing and were not run by me. Keep script execution under explicit approval.
- **VERIFIED FACT** — Git Bash resolves `ffmpeg` to `C:\Users\Yuvraj\.config\freebuff-desktop\runtimes\ffmpeg\launchers\ffmpeg`. Running `ffmpeg -version` timed out after 15 s with no output. Windows PATH resolution for Antigravity was not confirmed. **UNVERIFIED** whether Antigravity can run `ffmpeg` without setup.
- **VERIFIED FACT** — `ui-ux-pro-max` needs Python 3 (present: 3.15.3; stdlib only per its `SKILL.md`).

### Agent parity

- **VERIFIED FACT** — Shared store = both agents (plus OpenCode): 60 skills.
- **VERIFIED FACT** — Antigravity-only extras still present:
  - Supabase plugin: 2 skills (`supabase`, `supabase-postgres-best-practices`), plugin v0.1.17-agy.a224d9f1. Their `SKILL.md` hashes are identical to the shared-store copies I installed (`525b7a54…` and `149cb283…`), so Antigravity may list the same names twice.
  - Vercel plugin: 40 skills, plugin v0.57.0-agy.1246ba50 (Vercel platform skills, including `react-best-practices`).
  - Builtin skills: 21.
- **VERIFIED FACT** — Freebuff-only skills: none. All 39 prior skills remain shared.

## 4. Installed skill manifest (21 INSTALLED)

All are installed at `C:\Users\Yuvraj\.agents\skills\<name>` and shared by junction with Antigravity and Freebuff. Discovery check: `SKILL.md` present, frontmatter valid, readable via every junction. License file included in every new skill directory.

| Skill name | Source URL (pinned) | Commit | Category | License | Verification | Reason |
|---|---|---|---|---|---|---|
| `supabase` | https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase | `c9be0e93…` | Core / Supabase | MIT | PASS; Markdown only; identical to Antigravity plugin `SKILL.md` | Official Supabase patterns; closes Freebuff gap |
| `supabase-postgres-best-practices` | https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase-postgres-best-practices | `c9be0e93…` | Core / PostgreSQL | MIT | PASS; Markdown only; identical to Antigravity plugin `SKILL.md` | Official Postgres guidance for Supabase workloads |
| `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/7ecc21c1736bb0ed0fe677e78b6c9d4e551770df/.claude/skills/ui-ux-pro-max | `7ecc21c1…` | UI/UX and product design | MIT | PASS; Python search query returned results; scan found no network/exec calls (`urllib.parse` only in `validate_data.py`) | Owner-requested; searchable style, UX, stack, chart, icon catalogs |
| `gsap-core` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-core | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Official GreenSock guidance |
| `gsap-timeline` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-timeline | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Official timelines and sequencing |
| `gsap-scrolltrigger` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-scrolltrigger | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Scroll-based animation |
| `gsap-react` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-react | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | React integration |
| `gsap-plugins` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-plugins | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | SVG/text/interaction plugins |
| `gsap-performance` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-performance | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Performance-conscious motion |
| `gsap-frameworks` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-frameworks | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Framework integration notes |
| `gsap-utils` | https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-utils | `aed9cfd3…` | Motion and animation | MIT | PASS; Markdown only | Utility helpers |
| `threejs-fundamentals` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-fundamentals | `9dd1234d…` | 3D and advanced graphics | MIT | PASS; Markdown only | Scene, renderer, camera basics |
| `threejs-materials` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-materials | `9dd1234d…` | 3D and advanced graphics | MIT | PASS; Markdown only | Material and shading guidance |
| `threejs-lighting` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-lighting | `9dd1234d…` | 3D and advanced graphics | MIT | PASS; Markdown only | Lighting and shadows |
| `threejs-textures` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-textures | `9dd1234d…` | 3D and advanced graphics | MIT | PASS; Markdown only | Texture loading and formats |
| `threejs-shaders` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-shaders | `9dd1234d…` | 3D / WebGL / GLSL | MIT | PASS; Markdown only | GLSL/TSL shader work |
| `threejs-animation` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-animation | `9dd1234d…` | 3D and advanced graphics | MIT | PASS; Markdown only | 3D animation loops and mixers |
| `threejs-react-three-fiber` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-react-three-fiber | `9dd1234d…` | 3D / React Three Fiber | MIT | PASS; Markdown only | R3F patterns for React |
| `threejs-performance` | https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-performance | `9dd1234d…` | 3D / performance | MIT | PASS; Markdown only | Draw-call, GPU, and memory guidance |
| `animate` | https://github.com/emilkowalski/skills/tree/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/animate | `82d613b2…` | Motion / micro-interactions | MIT | PASS; Markdown only | Easing, springs, interruption, exits, reduced motion |
| `imagegen-frontend-web` | Upstream declared in metadata: https://github.com/Leonxlnx/taste-skill | Not resolved in this pass | Image generation / art direction | MIT (LICENSE included) | PASS; copied from installed Open Design v0.27.4 bundle; upstream commit **UNVERIFIED** | Section-by-section website reference image workflow |

**VERIFIED FACT** — Source metadata checked via GitHub API before install: Supabase (`3,278` stars, pushed 2026-12-17, MIT), UI UX Pro Max (`170,653` stars, pushed 2026-12-25, MIT), GSAP skills (`20,425` stars, pushed 2026-07-29, MIT), CloudAI-X Three.js (`5,650` stars, pushed 2026-12-23, MIT), Emil Kowalski skills (`68,018` stars, pushed 2026-12-17, MIT).

## 5. Already-available manifest (39 ALREADY AVAILABLE)

These were present before this pass. Source URLs and original commits were not re-verified in this pass (**UNVERIFIED**); paths are `C:\Users\Yuvraj\.agents\skills\<name>`. Full per-skill list is in the JSON manifest.

| Category | Skills | Verification |
|---|---|---|
| UI/UX and design | `accessibility`, `frontend-a11y`, `core-web-vitals`, `web-design-guidelines`, `frontend-design`, `frontend-patterns`, `design-md`, `impeccable`, `openui`, `tailwindcss-development` | All `SKILL.md` present; valid frontmatter |
| Motion | `motion-foundations`, `motion-patterns`, `motion-designer` | Valid; `motion-designer` has scripts |
| Video / creative | `ffmpeg`, `video-editing`, `short-video-distribution` | Valid (host ffmpeg execution **UNVERIFIED**) |
| Core engineering | `nextjs-turbopack`, `react-best-practices`, `react-patterns`, `typescript-patterns`, `postgres-patterns`, `database-migrations`, `backend-patterns`, `api-design`, `error-handling`, `api-connector-builder` | Valid; `nextjs-turbopack` version mismatch noted |
| Security | `security-review`, `agent-security-hardening`, `web-perimeter-owasp-2025-audit` | Valid |
| Testing / debug | `e2e-testing`, `react-testing`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `milestone-verification`, `agent-browser` | Valid; `agent-browser` has shell templates |
| Workflow meta | `configure-ecc`, `ecc-guide`, `ecc-recipes` | Valid |

## 6. Deferred and rejected candidates

| Candidate | Source / facts (VERIFIED FACT via GitHub API unless noted) | Decision | Reason |
|---|---|---|---|
| Spline official skills | https://github.com/splinetool/spline-skills — MIT, 4 stars, pushed 2026-11-25 | **DEFERRED** | Needs Spline MCP server and Spline account. Project has no MCP servers (`mcp.json` empty; Antigravity `mcp_config.json` empty). Install only if owner approves MCP setup. |
| Motion AI Kit | https://github.com/motiondivision/ai-kit — 179 stars, pushed 2026-12-01; GitHub license API returned none | **DEFERRED** | No license file detected. Skills lean on Motion MCP/hosted docs. `motion ^12.4.7` and existing `motion-foundations`/`motion-patterns` already cover Motion. |
| Remotion skills | https://github.com/remotion-dev/skills — 10,212 stars, pushed 2026-12-21; license API none. Its `remotion-license` skill states Remotion is free only for organizations with up to 3 people. | **REJECTED** | License restriction and no license file in the skills repo. Remotion is not in `package.json`. Use existing video skills unless a commercial license is approved. |
| `gokayfem/shader-skills` | https://github.com/gokayfem/shader-skills — MIT, 1,542 stars, pushed 2026-12-14; repo ~52 MB; skill folder has viewers, solvers, showcases | **DEFERRED** | Too heavy for disk/token budget. `threejs-shaders` covers GLSL/TSL needs now. |
| `iart-ai/webgl-animation-skills` | MIT, 96 stars, pushed 2026-12-08; ~12.8 MB | **DEFERRED** | Lower adoption and large footprint; overlaps installed Three.js skills. |
| `EnzeD/r3f-skills` | 140 stars, pushed 2026-08-31; license API none | **REJECTED** | No license detected; `threejs-react-three-fiber` is installed instead. |
| `alton47/threejs-skills` | MIT, 27 stars, pushed 2026-03-25 | **REJECTED** | Duplicate topic; lower adoption than CloudAI-X pack. |
| `openai/skills` | 30,777 stars, pushed 2026-10-28; license API none | **DEFERRED** | License not detected; imagegen workflow depends on an OpenAI image tool not confirmed in Antigravity. `imagegen-frontend-web` installed instead. |
| `vercel-labs/agent-skills` | 36,341 stars, pushed 2026-12-11; license API none | **DEFERRED** | License not detected; overlaps existing `react-best-practices`/`web-design-guidelines` and Antigravity's 40-skill Vercel plugin. |
| Open Design bundled catalog stubs (171 entries) | Earlier audit: many are short catalog stubs pointing upstream (bundle Apache-2.0 unless own LICENSE) | **REJECTED for copying** | Do not copy stubs into the shared store. Upstream basics are installed or available in Open Design itself. |
| Other CloudAI-X Three.js skills (10) | `threejs-geometry`, `threejs-loaders`, `threejs-interaction`, `threejs-postprocessing`, `threejs-physics`, `threejs-asset-pipeline`, `threejs-webxr`, `threejs-exporters`, `threejs-labels`, `threejs-audio` | **DEFERRED** | Not needed in this pass; small and easy to add later if the 3D phase uses them. |

### Gaps with no verified preferred external skill

- **Video generation / WebCodecs / export engineering** — No trusted, licensed, focused skill was verified. Existing `ffmpeg`, `video-editing`, `motion-designer`, and `short-video-distribution` remain the current coverage. **PROPOSAL:** author a small internal Rexora skill for Creative Studio/WebCodecs later if needed.
- **General image editing / asset preparation** — `imagegen-frontend-web` covers web design reference images, not general editing or brand asset prep. **DEFERRED.**
- **Professional design systems / SaaS dashboard / responsive design** — Covered by new `ui-ux-pro-max` plus existing design skills.

## 7. Conflicts and flags

- **VERIFIED FACT** — `package.json` has `motion ^12.4.7` and `animejs ^4.0.0`. It has **no** `gsap`, `three`, `@react-three/fiber`, `@react-three/drei`, `three-stdlib`, or `@splinetool/runtime`.
- **CONFLICT / PROPOSAL** — GSAP, Three.js, and React Three Fiber skills are documentation only. I added no package dependencies. Antigravity must approve any dependency addition before using these skills in app code. Existing design-system direction uses Motion/anime.js/CSS.
- **VERIFIED FACT** — 0 MCP servers are configured in project or Antigravity config. No MCP server was added.
- **VERIFIED FACT** — I did not edit `AGENT_SKILL_POLICY.md`, `AGENTS.md`, planning files, app source, or dependencies. Policy routing is stale (see section 3) and needs an owner/Antigravity update.
- **VERIFIED FACT** — `imagegen-frontend-web` metadata declares `Leonxlnx/taste-skill` (MIT, 133,368 stars, pushed 2026-12-25). The local copy came from the installed Open Design bundle with its MIT LICENSE. Its exact upstream commit is **UNVERIFIED** (upstream repo is ~196 MB; the skill path was not found under the root tree in the quick check).
- **VERIFIED FACT** — Antigravity's Supabase plugin + shared store now provide two identical copies of the two Supabase skills. If Antigravity lists duplicates, prefer shared store or plugin consistently. Freebuff needs the shared copy.
- **INFERENCE** — `ui-ux-pro-max` scripts are safe for local use: Python stdlib, no network or shell execution calls found in the skill scripts. Do not run its test/maintenance scripts without reading them first.

## 8. Open Design inspection and Antigravity workflow

### Verified facts

- Install: `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\Open Design.exe`; `resources/app/package.json` name `open-design-packaged-app`, version `0.27.4`; installed app ~223 MB. Preserved untouched.
- Config/data: `%APPDATA%\Open Design\namespaces\release-stable-win\data\app-config.json`; data folders (`skills`, `projects`, `design-systems`, `plugins`, `library`, `artifacts`) were empty at check; bundled skills live in `resources/open-design/skills/` (171 skills).
- Current OD config: `"agentId": "opencode"`, `"projectLocations": []`, telemetry `{metrics: true, content: true, artifactManifest: false}`, onboarding complete, silent updates off.
- OD includes an Antigravity adapter in `resources/app/prebundled/daemon/chunks/chunk-3ELWA4YF.mjs`: `id: "antigravity"`, `name: "Antigravity"`, `bin: "agy"`, version check `--version`, fallback models include Gemini 3.1 Pro/Flash, Claude Sonnet/Opus 4.6 (Thinking), GPT-OSS 120B. It intentionally does not use `agy -c` session resume. It maps a `skipPermissions` capability flag to Antigravity's skip-permissions option.
- Daemon log earlier showed the selected OpenCode agent fails: `@opencode/cli/bin/opencode.exe is not compatible with the version of Windows you're running`.
- `C:\Users\Yuvraj\.gemini\bin\agy.exe` works for `--version` (1.6.0) and `--help`. `Get-Command agy` in Windows returned nothing: **agy is not on the Windows PATH**.
- Antigravity MCP config path used by OD: `~/.gemini/antigravity/mcp_config.json` (empty per earlier check).
- Open Design's bundled `ui-ux-pro-max`, `threejs`, and `shader-dev` entries were stubs in earlier inspection; the full `ui-ux-pro-max` and selected `threejs-*` skills are now in the shared store for both agents outside OD.

### PROPOSAL — Steps for the owner to connect Antigravity to Open Design

1. Add `C:\Users\Yuvraj\.gemini\bin` to the user PATH (Environment Variables), then restart Open Design. **INFERENCE:** OD launches the agent by binary name `agy`; since it is not on PATH, OD may not detect Antigravity until PATH includes it. I did not change PATH or OD config.
2. In Open Design: Settings → Agent → select **Antigravity**. Keep auto-approve / skip-permissions OFF so Antigravity still asks before file actions. Model choice can be left default; OD writes selection to `~/.gemini/antigravity-cli/settings.json`.
3. Run OD's connection check. If it fails, confirm `agy` login/authentication (`~/.gemini/bin/agy.exe --help` worked; no model call was made by me) and retry after a full Open Design restart. **UNVERIFIED:** live Antigravity connection was not tested.
4. In Open Design, add a dedicated design project location that is not Rexora's app source (current `projectLocations` is empty). Use OD to produce high-fidelity comps and reference images with its design systems and skills.
5. Hand-off workflow: export/copy OD artifacts as design references (screenshots, HTML/CSS, token notes) into a review area. Antigravity implements them in the Rexora repo using the shared skills. Open Design output is a reference, not a replacement for Rexora UI. Preserve the Rexora identity and pixelated water logo. Do not connect OD to production secrets.
6. Privacy note: OD content telemetry is currently ON (`content: true`). For confidential Rexora designs, turn off content sharing in OD settings.

## 9. Verification record

| Check | Result |
|---|---|
| Store listing count | 60 directories (**VERIFIED FACT**) |
| `SKILL.md` + `name`/`description` frontmatter, all 60 | 60/60 pass, 0 duplicate names (**VERIFIED FACT**) |
| Licenses in 21 new skill directories | 21/21 present (**VERIFIED FACT**) |
| Junction discovery at 5 paths + canonical | 60 entries each; representative file readable (**VERIFIED FACT**) |
| `~/.gemini/config/skills.json` parse | Valid JSON, 1 entry → repo `.agents/skills` (**VERIFIED FACT**) |
| Freebuff runtime skill list | New skills not loaded in this existing chat; **UNVERIFIED** until a new chat/session |
| Antigravity live skill list / parse after install | No model prompt or Antigravity restart run; config/files verified, live list **UNVERIFIED** |
| Antigravity earlier log parse errors | Newest available log had no `skills.json`/frontmatter errors (no log file was present under `~/.gemini/antigravity-cli/logs` at final check) |
| UI UX Pro Max local search | Passed (`style` domain, 3 results) (**VERIFIED FACT**) |
| Security scan of new skills | No network/exec calls in new scripts; 0 scripts in Supabase/GSAP/Three.js/animate/imagegen (**VERIFIED FACT**) |
| `npm run skills:consolidate` (plan) | 60 skills, 0 merges, 0 conflicts (**VERIFIED FACT**) |
| Application typecheck / lint / server tests | Not run: I changed no application code, and Antigravity's tree is still active. Earlier baseline results remain stale. |
| Commit / push | None (**VERIFIED FACT**) |

## 10. Next steps

- **Owner:** add `C:\Users\Yuvraj\.gemini\bin` to PATH, restart Open Design, switch its agent to Antigravity, and verify connection. Start a new Freebuff chat to load the 21 new skills in the live skill list.
- **Owner / Antigravity:** update `AGENT_SKILL_POLICY.md` routing: remove `fastapi-patterns`; add `ui-ux-pro-max`, `threejs-*`, `gsap-*`, `animate`, `supabase*`, `imagegen-frontend-web`. Decide whether to add GSAP/Three.js/R3F dependencies or keep motion work on Motion/anime.js.
- **Owner:** confirm whether to defer Spline (MCP), Remotion (license), and Motion AI Kit (no license) permanently or revisit later.
- **Freebuff:** skill setup is complete. Resume independent QA (typecheck, lint, server typecheck, server tests) only after Antigravity's working tree settles, using fresh results.
