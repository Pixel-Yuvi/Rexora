# Rexora Agent Skill & Automation Ecosystem Audit

**Date:** 2026-12-27  
**Canonical store:** `C:\Users\Yuvraj\.agents\skills` (`61` real unique user-managed skills)

---

## 1. Verified Machine Inventory (Resolved Paths, Zero Double-Counting)

| Path | Link Type | Target | Dir Count | Unique? |
| :--- | :--- | :--- | :---: | :---: |
| `C:\Users\Yuvraj\.agents\skills` | Real directory | — | **61** | Yes (canonical) |
| `C:\Users\Yuvraj\.gemini\skills` | Junction | `C:\Users\Yuvraj\.agents\skills` | 61 | No (junction) |
| `C:\Users\Yuvraj\.gemini\config\skills` | Junction | `C:\Users\Yuvraj\.agents\skills` | 61 | No (junction) |
| `C:\Users\Yuvraj\.freebuff\skills` | Junction | `C:\Users\Yuvraj\.agents\skills` | 61 | No (junction) |
| `C:\Users\Yuvraj\.config\opencode\skills` | Junction | `C:\Users\Yuvraj\.agents\skills` | 61 | No (junction) |
| `<repo>\.agents\skills` | Junction | `C:\Users\Yuvraj\.agents\skills` | 61 | No (junction) |
| `C:\Users\Yuvraj\.gemini\antigravity\builtin\skills` | Real directory | — | **21** | Yes (built-in) |

- **Backup created before changes:** `scratch/skills-backup-60` (all 60 pre-existing user skills preserved intact).
- **Newly added:** `unslop` (`heydamir/unslop`, **CC BY 4.0**, full `LICENSE` + attribution retained). Zero downloaded scripts were executed automatically.
- **Why not 400 skills:** Following the rule *"Do not pad the catalog with weak skills just to reach 400"*, the shared store intentionally stays compact and high-signal to prevent context bloat and duplicate instructions.

---

## 2. Role-Specific Skill Routing

| Agent | Primary Responsibilities | Priority Skill Families |
| :--- | :--- | :--- |
| **Antigravity** | Architecture, frontend/backend engineering, UI/UX redesign, verification | `unslop`, `frontend-design`, `impeccable`, `ui-ux-pro-max`, `animate`, `react-best-practices`, `tailwindcss-development`, `typescript-patterns`, `postgres-patterns`, `supabase`, `agent-browser`, `verification-before-completion` |
| **Freebuff** | Research, security review, skill curation, cleanup, QA | `security-review`, `web-perimeter-owasp-2025-audit`, `agent-security-hardening`, `systematic-debugging`, `e2e-testing`, `accessibility`, `core-web-vitals` |
| **OpenCode** | Bounded implementation, unit/integration tests, refactoring | `test-driven-development`, `backend-patterns`, `api-design`, `error-handling`, `database-migrations`, `react-testing` |

---

## 3. External Security & Automation Tool Evaluations

| Tool / Repo | Status | Assessment & Safety Boundary |
| :--- | :--- | :--- |
| **`heydamir/unslop`** (`CC BY 4.0`) | **Installed & used** | Read full `SKILL.md`, `LICENSE`, `signs.md`, `tokens.md`. Drove the Night Grove audit & dashboard rebuild. Attribution preserved |
| **`trailofbits/skills`** | **Deferred (selective pick)** | High-credibility security skills; most packs focus on smart contracts/blockchain rather than Next.js/Supabase SaaS. Cherry-pick only web/GitHub Actions skills if needed later |
| **`agent-contracts/skill-preflight`** | **Deferred** | Useful pre-install safety & token-footprint checker when importing future third-party skills. Not needed for current 61 audited skills |
| **Context7** (`context7.com`) | **Deferred (MCP rule)** | Strong version-specific doc lookup (e.g., Next.js 15, Anime.js 5.1.0), but owner rule keeps MCP servers disabled. Keep CLI/docs reads direct until explicitly enabled |
| **CodeRabbit** (`coderabbit.ai`) | **Recommended for PRs** | Valuable independent PR reviewer; requires GitHub app installation by repository owner (no code change needed) |
| **Ralph Loop** (`snarktank/ralph`) | **Not enabled** | Documents Amp and Claude Code as supported runners; incompatible as-is with Windows Antigravity/Freebuff/OpenCode. Do not run unbounded automated edit loops |
