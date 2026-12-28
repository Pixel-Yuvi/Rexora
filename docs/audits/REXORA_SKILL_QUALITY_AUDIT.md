# Rexora Skill Quality & Tool Ecosystem Audit (Phase 10)

**Date:** 2026-12-27  
**Auditor:** `verifier` (independent read-only audit; zero skills installed, deleted, or modified)  
**Canonical store:** `C:\Users\Yuvraj\.agents\skills` (**61** unique directories, **9.48 MB** total logical size)  
**Repo commit baseline:** `594322b`  
**Evidence labels:** `VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`

---

## 1. Executive Summary

- **VERIFIED FACT** — All **61** directories in `C:\Users\Yuvraj\.agents\skills` contain a valid `SKILL.md` with YAML frontmatter (`name` + `description`). No skill was deleted, overwritten, or downloaded.
- **VERIFIED FACT** — All **5** cross-agent junctions resolve cleanly to the canonical store with **61** entries each:
  - `C:\Users\Yuvraj\.gemini\skills` → Junction → `C:\Users\Yuvraj\.agents\skills` (61)
  - `C:\Users\Yuvraj\.gemini\config\skills` → Junction → `C:\Users\Yuvraj\.agents\skills` (61)
  - `C:\Users\Yuvraj\.freebuff\skills` → Junction → `C:\Users\Yuvraj\.agents\skills` (61)
  - `C:\Users\Yuvraj\.config\opencode\skills` → Junction → `C:\Users\Yuvraj\.agents\skills` (61)
  - `C:\Users\Yuvraj\Desktop\Project\Rexora\.agents\skills` → Junction → `C:\Users\Yuvraj\.agents\skills` (61)
- **VERIFIED FACT** — Discovery footprint: **~6,823 tokens** (`frontmatter` chars / 4 across 61 skills). Full `SKILL.md` bodies sum to **~181,000 tokens** (loaded on demand only, never injected all at once).
- **VERIFIED FACT** — Score distribution across the 100-point rubric:
  - **Mean:** `85.4 / 100` | **Min:** `71` | **Max:** `97`
  - **Tier A — Core (`90–100`):** **11** skills
  - **Tier B — Strong (`80–89`):** **43** skills
  - **Tier C — Conditional / Optional (`70–79`):** **7** skills
  - **Tier D — Low-Relevance / Flagged (`< 70`):** **0** skills
- **VERIFIED FACT** — Zero malicious prompt-injection instructions, zero hardcoded secret keys, zero `rm -rf /`, and zero `Invoke-Expression` / base64 obfuscation hits were found across all 61 skill directories.
- **Decision:** Preserve all **61** installed skills. Do **not** run bulk downloads. Apply script-execution guardrails to `motion-designer`, `impeccable`, and `web-design-guidelines`, and fix two stale factual references (`milestone-verification` and `FREEBUFF_SKILL_AUDIT_2026-12-25.md`).

---

## 2. Weighted Scoring Rubric (100 Points)

| Criterion | Max | Basis (Strictly Objective / Verified) |
| :--- | :---: | :--- |
| **Provenance** | 20 | Official org / pinned commit / explicit `LICENSE` file (`20` = official + pinned + MIT/CC; `11–13` = ECC/community without local `LICENSE` file) |
| **Relevance** | 20 | Fit to actual Rexora stack (`next ^15.5.29`, `react ^19.0.0`, `tailwindcss ^3.4.17`, `motion ^12.4.7`, `animejs ^5.1.0`, `mp4-muxer ^5.2.2`, Express `^4.21.2`, Zod `^4.6.6`, `@supabase/supabase-js ^2.49.1`, Jest `^29.7.0`, Playwright `^1.65.0`) |
| **Security** | 20 | Static scan of `.md`, `.sh`, `.ps1`, `.py`, `.js`, `.mjs`, `.ts`, `.json`, `.yaml`, `.txt` files (`curl \| bash`, `sudo`, remote downloads, checksums, `eval`/`exec`, prompt injection, secret patterns) |
| **Instruction quality** | 15 | Presence of concrete examples, triggers, guardrails/anti-patterns, and technical accuracy vs Rexora stack |
| **Maintenance** | 10 | Pinned provenance, metadata version, freshness vs installed package versions |
| **Agent compatibility** | 10 | Cross-agent discovery parity (Antigravity / Freebuff / OpenCode), folder-vs-frontmatter name match, Windows vs POSIX script portability, plugin duplication |
| **Context efficiency** | 5 | Deterministic formula on `SKILL.md` size: `5` (`body ≤ 2,000 tok` & `fm ≤ 180 tok`), `4` (`body ≤ 3,500 tok` & `fm ≤ 250 tok`), `3` (`body ≤ 5,200 tok`), `2` (`body ≤ 7,500 tok`), `1` (`body > 7,500 tok`) |

> **Scope note:** Scores for the 39 pre-existing skills do not claim unverified upstream commit hashes; Provenance scores reflect on-disk frontmatter (`origin`, `author`, `version`) and `LICENSE` file presence verified in this session, plus pinned commit entries from `docs/audits/FREEBUFF_SKILL_MANIFEST_2026-12-25.json` for the 21 Dec-25 additions and on-disk `LICENSE` / frontmatter for `unslop` (Dec 27).

---

## 3. Complete Scored Inventory (All 61 Installed Skills)

| Skill | Prov (20) | Rel (20) | Sec (20) | Qual (15) | Maint (10) | Compat (10) | Ctx (5) | Total | Tier | Verified Findings / Caveats |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| `animate` | 20 | 19 | 20 | 14 | 10 | 10 | 4 | **97** | A (Core) | emilkowalski MIT, pinned `82d613b2`; lean 3,023 tok; motion/reduced-motion |
| `supabase` | 20 | 20 | 20 | 14 | 10 | 9 | 3 | **96** | A (Core) | Official MIT, pinned `c9be0e93`; duplicate with AGY Supabase plugin copy |
| `supabase-postgres-best-practices` | 20 | 20 | 20 | 13 | 10 | 9 | 3 | **95** | A (Core) | Official MIT, pinned `c9be0e93`; 37 modular ref files; dup w/ AGY plugin |
| `accessibility` | 17 | 20 | 20 | 15 | 9 | 10 | 3 | **94** | A (Core) | web-quality-skills v2.0 MIT; WCAG 2.2 AA audit |
| `core-web-vitals` | 17 | 19 | 20 | 15 | 9 | 10 | 4 | **94** | A (Core) | web-quality-skills v2.0 MIT; LCP/INP/CLS |
| `ui-ux-pro-max` | 20 | 19 | 18 | 14 | 10 | 9 | 3 | **93** | A (Core) | MIT, pinned `7ecc21c1`; 37 Python stdlib scripts (no net/exec in core); needs Py3 |
| `react-best-practices` | 17 | 20 | 20 | 14 | 8 | 8 | 5 | **92** | A (Core) | Vercel author; MIT; folder/fm mismatch (`vercel-react-best-practices`); dup w/ Vercel plugin |
| `verification-before-completion` | 15 | 20 | 20 | 14 | 8 | 10 | 5 | **92** | A (Core) | LICENSE present; matches `SOUL.md` completion contract |
| `test-driven-development` | 15 | 19 | 20 | 15 | 8 | 10 | 4 | **91** | A (Core) | LICENSE present; sharp TDD loop |
| `unslop` | 19 | 20 | 18 | 14 | 9 | 10 | 1 | **91** | A (Core) | Damir Sokolovsky `CC-BY-4.0` + `LICENSE`; 4 local Node scripts; 8,437 body tok |
| `systematic-debugging` | 15 | 19 | 19 | 15 | 8 | 10 | 4 | **90** | A (Core) | LICENSE present; 2 benign helper/example files (1 `.sh`) |
| `frontend-design` | 15 | 19 | 20 | 13 | 8 | 10 | 4 | **89** | B (Strong) | `LICENSE.txt` present; distinctive anti-template UI guidance |
| `gsap-performance` | 20 | 11 | 20 | 14 | 9 | 10 | 5 | **89** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json` |
| `gsap-react` | 20 | 11 | 20 | 14 | 9 | 10 | 5 | **89** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json` |
| `gsap-timeline` | 20 | 10 | 20 | 14 | 9 | 10 | 5 | **88** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json` |
| `postgres-patterns` | 13 | 19 | 20 | 14 | 7 | 10 | 5 | **88** | B (Strong) | ECC origin; no `LICENSE` file; lean & high-signal |
| `tailwindcss-development` | 17 | 19 | 20 | 13 | 6 | 9 | 4 | **88** | B (Strong) | laravel MIT; references Tailwind v4/`search-docs` vs Rexora Tailwind `3.4.17` |
| `typescript-patterns` | 13 | 20 | 20 | 15 | 7 | 10 | 3 | **88** | B (Strong) | ECC origin; no `LICENSE` file; thorough TS strictness; 5,066 body tok |
| `api-connector-builder` | 13 | 19 | 20 | 13 | 7 | 10 | 5 | **87** | B (Strong) | ECC origin; no `LICENSE` file; very lean 666 tok; fits Storage Hub |
| `api-design` | 13 | 19 | 20 | 14 | 7 | 10 | 4 | **87** | B (Strong) | ECC origin; no `LICENSE` file; REST/Zod/pagination/RFC7807 |
| `backend-patterns` | 13 | 19 | 20 | 14 | 7 | 10 | 4 | **87** | B (Strong) | ECC origin; no `LICENSE` file; Express/Next API patterns |
| `error-handling` | 13 | 19 | 20 | 14 | 7 | 10 | 4 | **87** | B (Strong) | ECC origin; no `LICENSE` file; typed errors/boundaries/retries |
| `gsap-core` | 20 | 11 | 20 | 14 | 9 | 10 | 3 | **87** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json` |
| `gsap-scrolltrigger` | 20 | 11 | 20 | 14 | 9 | 10 | 3 | **87** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json`; 4,574 tok |
| `impeccable` | 16 | 19 | 16 | 13 | 9 | 9 | 5 | **87** | B (Strong) | `v4.13.16` + `LICENSE`; `impeccable.cmd` downloads GH exe w/ fail-closed SHA-256 |
| `react-patterns` | 13 | 19 | 20 | 14 | 7 | 10 | 4 | **87** | B (Strong) | ECC origin; no `LICENSE` file; React 18/19 boundaries |
| `security-review` | 13 | 20 | 20 | 14 | 7 | 10 | 3 | **87** | B (Strong) | ECC origin; no `LICENSE` file; deep auth/RLS/secrets review; 5,184 body tok |
| `agent-browser` | 15 | 20 | 18 | 15 | 8 | 7 | 3 | **86** | B (Strong) | No `LICENSE`; fm name `core` mismatch; 3 `.sh` templates; Linux apt/install refs |
| `database-migrations` | 13 | 19 | 20 | 14 | 7 | 10 | 3 | **86** | B (Strong) | ECC origin; no `LICENSE` file; expand-contract/RLS safe |
| `design-md` | 15 | 18 | 18 | 13 | 8 | 10 | 4 | **86** | B (Strong) | `LICENSE` present; `README.md` has `curl -fsSL` example; 74 brand refs |
| `frontend-a11y` | 12 | 19 | 20 | 14 | 7 | 10 | 4 | **86** | B (Strong) | community/ECC; no `LICENSE` file; overlaps `accessibility` |
| `gsap-utils` | 20 | 9 | 20 | 14 | 9 | 10 | 4 | **86** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json` |
| `react-testing` | 13 | 18 | 20 | 14 | 7 | 10 | 4 | **86** | B (Strong) | ECC origin; no `LICENSE` file; RTL/Vitest/Jest/MSW |
| `agent-security-hardening` | 13 | 17 | 20 | 14 | 7 | 10 | 4 | **85** | B (Strong) | ECC origin; no `LICENSE` file; strong agent runtime security |
| `e2e-testing` | 13 | 18 | 20 | 13 | 7 | 10 | 4 | **85** | B (Strong) | ECC origin; no `LICENSE` file; Playwright regression suites |
| `ffmpeg` | 14 | 18 | 20 | 13 | 7 | 9 | 4 | **85** | B (Strong) | No `LICENSE`; Creative Studio/promo media; host `ffmpeg` timeout noted prior |
| `short-video-distribution` | 13 | 18 | 20 | 13 | 7 | 10 | 4 | **85** | B (Strong) | ECC origin; no `LICENSE` file; TikTok/Shorts/Reels — directly on-domain |
| `web-perimeter-owasp-2025-audit` | 13 | 17 | 20 | 14 | 8 | 10 | 3 | **85** | B (Strong) | ECC origin; no `LICENSE` file; OWASP 2025 passive checks; 4,991 body tok |
| `frontend-patterns` | 13 | 18 | 20 | 13 | 7 | 10 | 3 | **84** | B (Strong) | ECC origin; no `LICENSE` file; Next/React state & perf |
| `gsap-plugins` | 20 | 9 | 20 | 14 | 9 | 10 | 2 | **84** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; `gsap` NOT in `package.json`; 5,369 tok |
| `threejs-fundamentals` | 19 | 8 | 20 | 13 | 10 | 10 | 4 | **84** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `motion-foundations` | 11 | 18 | 20 | 14 | 6 | 10 | 4 | **83** | B (Strong) | `author=jeff` `v1.0.0`; no `LICENSE`; matches `motion ^12.4.7` |
| `motion-patterns` | 11 | 18 | 20 | 14 | 6 | 10 | 4 | **83** | B (Strong) | `author=jeff` `v1.0.0`; no `LICENSE`; matches `motion ^12.4.7` |
| `threejs-animation` | 19 | 7 | 20 | 13 | 10 | 10 | 4 | **83** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `threejs-materials` | 19 | 7 | 20 | 13 | 10 | 10 | 4 | **83** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `threejs-react-three-fiber` | 19 | 8 | 20 | 13 | 10 | 10 | 3 | **83** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; R3F NOT in `package.json` |
| `threejs-textures` | 19 | 7 | 20 | 13 | 10 | 10 | 4 | **83** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `video-editing` | 13 | 16 | 20 | 13 | 7 | 10 | 4 | **83** | B (Strong) | ECC origin; no `LICENSE` file; AI-assisted editing pipeline |
| `threejs-lighting` | 19 | 7 | 20 | 13 | 10 | 10 | 3 | **82** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `threejs-performance` | 19 | 7 | 20 | 13 | 10 | 10 | 3 | **82** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `threejs-shaders` | 19 | 7 | 20 | 13 | 10 | 10 | 3 | **82** | B (Strong) | CloudAI-X MIT, pinned `9dd1234d`; `three` NOT in `package.json` |
| `web-design-guidelines` | 16 | 17 | 15 | 12 | 8 | 9 | 5 | **82** | B (Strong) | Vercel author; no `LICENSE`; instructs `curl -fsSL` remote `command.md` |
| `gsap-frameworks` | 20 | 4 | 20 | 13 | 9 | 10 | 4 | **80** | B (Strong) | Official GreenSock MIT, pinned `aed9cfd3`; Vue/Svelte (not React) |
| `milestone-verification` | 12 | 18 | 20 | 10 | 5 | 10 | 5 | **80** | B (Strong) | Internal Rexora skill; **stale `vite build` ref at L27**; no `LICENSE` |
| `imagegen-frontend-web` | 14 | 15 | 20 | 13 | 7 | 9 | 1 | **79** | C (Conditional/Optional) | MIT `LICENSE` from OD bundle; upstream commit unverified; **9,593 body tok** |
| `openui` | 16 | 8 | 20 | 13 | 8 | 10 | 4 | **79** | C (Conditional/Optional) | terminal-skills Apache-2.0; `@openuidev` not installed in Rexora |
| `nextjs-turbopack` | 13 | 12 | 20 | 13 | 5 | 9 | 5 | **77** | C (Conditional/Optional) | ECC origin; targets Next 16+/`proxy.ts` vs Rexora Next `15.5.29` |
| `configure-ecc` | 13 | 6 | 20 | 13 | 7 | 8 | 5 | **72** | C (Conditional/Optional) | ECC origin; meta wizard not needed day-to-day in Rexora |
| `ecc-guide` | 12 | 6 | 20 | 13 | 7 | 8 | 5 | **71** | C (Conditional/Optional) | community/ECC; meta guide only |
| `ecc-recipes` | 12 | 6 | 20 | 13 | 7 | 8 | 5 | **71** | C (Conditional/Optional) | community/KyawZinLatt; meta recipe catalog only |
| `motion-designer` | 15 | 15 | 11 | 13 | 8 | 6 | 3 | **71** | C (Conditional/Optional) | `LICENSE` present; 29 scripts; `install.sh` `curl \| bash`+`sudo`, `setup_*.sh` net downloads |

---

## 4. Security & Risk Audit (Executable Scripts & Pattern Hits)

**VERIFIED FACT** — Only **6** of 61 skills contain executable scripts: `ui-ux-pro-max` (37), `motion-designer` (29), `impeccable` (6), `unslop` (4), `agent-browser` (3), and `systematic-debugging` (2). All remaining **55** skills are documentation/reference-only.

| Skill / File | Automated Hit | Manual Classification | Risk & Control |
| :--- | :--- | :--- | :--- |
| `motion-designer/scripts/install.sh` (`L25–27, L36, L48`) | `curl \| bash`, `curl \| sh`, `sudo apt-get` | **Real installer script** (POSIX only) | **Medium** — Never auto-run; require explicit user consent before executing any `motion-designer` install/setup script. |
| `motion-designer/scripts/setup_kokoro.sh`, `setup_music.sh`, `setup_tts.sh` | Remote model downloads (`curl -fL`), `git clone ACE-Step-1.5` (pinned `ca1e85fe...`), `uv pip install` | **Real model-download scripts** | **Medium** — Requires `uv`, disk/network consent, and respects the rule against starting local AI models unasked. |
| `impeccable/scripts/impeccable.cmd` (`L19–20, L180, L258, L304–313`) | Downloads `impeccable-windows-<arch>.exe` from GitHub Releases | **Fail-closed verified downloader** | **Low–Medium** — Verifies SHA-256 via `certutil` against `engine-checksums.txt` and refuses mismatches; keep execution user-approved. |
| `web-design-guidelines/SKILL.md` (`L39`) | `curl -fsSL https://raw.githubusercontent.com/.../command.md` | **Instructional remote fetch** | **Low–Medium** — Instructs fetching remote markdown rules; do not execute silently without user approval. |
| `design-md/README.md` (`L48, L114`) | `curl -fsSL` install snippet | **False positive (docs example)** | **Low** — README usage note only. |
| `ui-ux-pro-max/scripts/*.py` | `eval-exec` hit was `test_text_layout_resilience.py` (`unittest.TestCase` method name); `urllib.parse` only in `validate_data.py`; `subprocess` only in `test_*.py` | **False positive in core** | **Low** — Core search scripts are stdlib offline only; do not run `test_*.py` maintenance scripts unreviewed. |
| `unslop/scripts/*.mjs` (`snapshot.mjs`, `story.mjs`, `story-path.mjs`, `story-letters.mjs`) | `fetch()` on passed URL + `execFileSync` in `story.mjs` | **Benign local capture tooling** | **Low** — Only run against local/approved URLs (`http://127.0.0.1:...`); never pass untrusted URLs containing secrets. |
| `agent-browser/references/*` | `"ignore previous instructions"` (defensive doc in `trust-boundaries.md:L19`); `apt-get`/`npm install -g` (Linux docs) | **False positive (defensive guidance)** | **Low** — Documents prompt-injection defense. `templates/*.sh` are POSIX templates. |
| `openui/SKILL.md` | `"system prompt"` | **False positive (legitimate API concept)** | **Low** — Describes generating an LLM system prompt from a component spec. |
| `web-perimeter-owasp-2025-audit/SKILL.md` (`L163`) | `eval()` | **False positive (security check description)** | **Low** — Warns about CSP `'unsafe-eval'`. |

---

## 5. Verified Drift & Hygiene Defects (Fix Later — Zero Edits Made Here)

1. **VERIFIED FACT — Stale build command in internal skill:** `C:\Users\Yuvraj\.agents\skills\milestone-verification\SKILL.md:27` states `` `npm run build` (`tsc -b && vite build`) ``. Live `package.json:8` runs `npm run build:server && next build`.
2. **VERIFIED FACT — Stale version note in prior audit:** `docs/audits/FREEBUFF_SKILL_AUDIT_2026-12-25.md` recorded `animejs ^4.0.0`, while live `package.json:45` has `"animejs": "^5.1.0"`. (Source wins per `SOUL.md`.)
3. **VERIFIED FACT — Missing `LICENSE` files in 27 skills** (mostly ECC/community imports plus `agent-browser`, `ffmpeg`, `milestone-verification`): acceptable for private internal reference, verify redistribution rights before ever re-publishing.
4. **VERIFIED FACT — 2 folder-vs-frontmatter name mismatches:** `agent-browser` (`name: core`) and `react-best-practices` (`name: vercel-react-best-practices`). Keep folders untouched unless explicitly renaming across junctions.
5. **VERIFIED FACT — Version drift in 2 engineering skills:** `nextjs-turbopack` targets Next.js 16+ (`proxy.ts`) vs Rexora's `next ^15.5.29`; `tailwindcss-development` references Tailwind v4/`search-docs` vs Rexora's `tailwindcss ^3.4.17`.
6. **VERIFIED FACT — Unused-dependency skills (17 skills):** `gsap-*` (8), `threejs-*` (8), and `openui` (1) document packages **not** installed in `package.json`. Keep as read-only reference; do not add dependencies without approval.
7. **VERIFIED FACT — Largest context bodies:** `imagegen-frontend-web` (**9,593** body tok) and `unslop` (**8,437** body tok). Load selectively, never alongside many other skills.
8. **VERIFIED FACT — Plugin duplication:** `supabase` and `supabase-postgres-best-practices` appear in both the shared store and Antigravity's Supabase plugin; `react-best-practices` overlaps Antigravity's Vercel plugin.

---

## 6. External Tool Evaluations (Separate from Skill Store — Zero Installs)

| Tool | Verified Profile | Security & Governance Fit | Rexora Verdict |
| :--- | :--- | :--- | :--- |
| **Context7** (`upstash/context7`, `@upstash/context7-mcp`) | MIT client/MCP (`~66.9k+` stars reported in search snippets; backend crawling/parsing proprietary). Provides version-specific live docs with trust scores and content moderation. | Requires enabling an **MCP server** (or CLI/hosted calls) and fetching external third-party docs into model context. Historical path-traversal reports patched upstream per community trackers; always pin/update latest if ever enabled. | **DEFER (policy block)** — Repo rule in `AGENTS.md` / `AGENT_CORE.md` keeps **0 MCP servers** configured. Do not enable without explicit owner opt-in. Direct official docs reads remain safer today. |
| **CodeRabbit** (`coderabbit.ai`) | GitHub App AI PR reviewer. **Free for public OSS repos**; on private repos the Free tier offers PR summaries/limited IDE tools while full automated PR reviews require Essentials/Advanced/Enterprise (14-day trial reported). Supports linters/SAST coordination (ESLint, Semgrep, Gitleaks, Trivy) and CodeRabbit Secure on higher tiers. | Ephemeral LLM processing stated by vendor, **still sends PR diffs to a third-party SaaS**. Never enable on repos containing leaked secrets or without owner privacy review (also check `BASELINE_EXPOSURE_REPORT.md` first). | **RECOMMEND (optional, owner-gated)** — Highest-value external quality gate once the owner confirms repository visibility/privacy terms and installs the GitHub App manually. No repo code change required. |
| **Ralph Loop** (`snarktank/ralph`) | Open-source bash loop (`ralph.sh`) spawning fresh **Amp CLI** or **Claude Code** instances repeatedly against `prd.json` + `progress.txt` + Git history. Requires `jq` + bash + Amp or Claude Code. | **Unbounded autonomous edit/commit loops** risk runaway token spend, quota exhaustion (`HTTP 429`), dirty concurrent edits, and accidental commits. Does **not** natively support Windows Antigravity, OpenCode, or Freebuff. | **DO NOT ENABLE** — Incompatible with the kept-agent Windows stack and violates bounded-concurrency/quota rules. Keep bounded manual/swarm iteration (`≤ 4` rounds) instead. |

---

## 7. High-Value Gap Analysis (Zero Bulk Downloads)

All **61** existing skills are **kept**. Only **2** genuinely high-value internal gaps exist — both best filled by **small, repo-native internal skills** later (zero third-party downloads):

1. **`PROPOSAL` — `webcodecs-mp4-export` (internal Rexora skill):** Creative Studio uses `mp4-muxer ^5.2.2`, Canvas2D, and WebCodecs locally in-browser. No vetted, MIT-licensed external skill covers this exact pipeline.
2. **`PROPOSAL` — `rexora-storage-adapter` (internal Rexora skill):** Documents Rexora's canonical `StorageProviderAdapter` invariants (path containment, MIME allowlists, atomic writes, AES-256-GCM secrets, zero scraping/cookie theft, honest `null` quotas, HTTP `501` unconfigured gates) so future adapters (e.g., S3-compatible/R2) never regress security.

**No third-party skill installs recommended.** Do not pad the catalog beyond 61 without a verified gap and preflight security review.

---

## 8. Verification Record

- **Commands run:**
  - `Get-ChildItem -LiteralPath 'C:\Users\Yuvraj\.agents\skills' -Directory` → `TOTAL_DIRS=61`, all 61 have `SKILL.md` with frontmatter.
  - Junction probe across all 6 paths → all 5 junctions point to `C:\Users\Yuvraj\.agents\skills` with `COUNT=61`.
  - Full static pattern scan across `.md/.sh/.ps1/.py/.js/.mjs/.ts/.json/.yaml/.yml/.txt` inside all 61 directories + targeted manual inspection of every hit (`agent-browser`, `design-md`, `impeccable`, `motion-designer`, `openui`, `ui-ux-pro-max`, `unslop`, `web-design-guidelines`, `web-perimeter-owasp-2025-audit`).
  - Deterministic PowerShell rubric calculation (`skills_metrics.csv` → `skills_scored.csv`) → `COUNT=61 MEAN=85.4 MIN=71 MAX=97 | A (Core): 11 | B (Strong): 43 | C (Conditional/Optional): 7`.
  - `search_web` checks for `upstash/context7`, `CodeRabbit`, and `snarktank/ralph`.
- **Not checked / `UNVERIFIED`:**
  - Original upstream commit SHAs for the 39 pre-existing skills (only frontmatter/files on disk verified).
  - Live runtime invocation of `ffmpeg`, `motion-designer` scripts, `impeccable.cmd` binary download, or `unslop` Node scripts.
  - Live pricing exact dollar amounts for CodeRabbit paid tiers (intentionally omitted rather than guessed).
