# REXORA — AI Agent Inventory

**Written:** 2026-12-13
**How to read the status column.** These words mean different things and are not interchangeable:

- **Actually used** — there is a log, a report or a claim that shows the agent did work.
- **Configured** — its config file exists and resolves, but nobody showed it running this pass.
- **Available** — the program is on PATH but no config points at Rexora.
- **Attempted** — a run was tried and failed, with the failure recorded.
- **Unavailable** — not installed on this machine.

A config file is not evidence of work. A name in a ledger is not proof of a separate model.

---

## 1. Agents

| Agent | Installed location | Models it can reach | Configuration | What it did in Rexora | How to launch | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| **Freebuff** (this environment) | Desktop app on the owner's Windows machine | Its own hosted models; project tools | Reads `AGENTS.md`, `.mcp.json`, `.agents/skills` | Wrote the 11 operating-system documents, the organisation queue, the retrieval tools and the self-test in this pass; wrote the PHANTOM reports in the previous pass | Open the app in the project folder | **Actually used** |
| **Codebuff** | Same client family as Freebuff | Hosted models | none in repo | Wrote the eight PHANTOM submission reports and the `.wakatime-project` commit on 2026-12-13 (its trailers were removed by Decision 037) | not separate from Freebuff here | **Actually used** (recorded in `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md`) |
| **Google Antigravity 2.0 + GSD Core** | `~/.gemini/config/`, `.agents/gsd-core/`, 547 skills in `.agents/skills/` | Provider accounts inside Antigravity | `AGENTS.md`, `.planning/config.json`, `GEMINI.md` | Built phases A–E per the phase reports; ran `code-reviewer`, `research` and `browser` subagents | Antigravity app, open the project | **Configured** (work recorded in earlier reports; not run this pass) |
| **OpenCode** | `C:\Users\<user>\AppData\Roaming\npm\opencode` (2.4.2) | `ofm/*` free models through Our Free Model | `~/.config/opencode/opencode.json` (holds `rag` + `agent-browser`) | Council smoke test on 2026-12-08 returned `COUNCIL_PLUS_OPENCODE_OK` | `opencode` in the project folder, or through T3 Code | **Configured**; last verified 2026-12-08 |
| **Kilo / kilocode** | `AppData\Roaming\npm\kilocode`, `...\kilo` | Provider list inside Kilo | Project `.kilo/kilo.json`, machine `~/.config/kilo/kilo.json` (both hold `rag`) | Factory claims were submitted under the name `kilo` (Decision 036). A name in a claim is not a launch record | `kilo` or `kilocode` in the project folder | **Configured**; identity in old claims unproven |
| **Kiro** | config only: `.kiro/settings/mcp.json` | unknown | Project and machine MCP entries resolve `rag` | Nothing recorded | `kiro` is **not on PATH** | **Unavailable** on this machine; project config ready |
| **Cursor / VS Code Copilot / Claude Code / Codex / Gemini CLI / Windsurf** | machine config files only | their own providers | Each config resolves `rag` and `agent-browser` (checked by `npm run rag:verify`) | Not recorded in this repository | their own apps | **Configured**, use not verified |
| **AI Council (Our Free Model)** | `~/.our-free-model/` + `scripts/ai-council.mjs` | free OFM models (4 verified by probe) | `.mcp.json` `ai-council` entry; `OFM_API_KEY` was **not set in this shell** on 2026-12-13 (the 2026-12-08 report said it lived in the Windows user environment; that could not be confirmed today) | Parallel counselling in phase work; probe results on 2026-12-08 | `npm run council -- "question"` | **Configured**; gateway was **offline** on 2026-12-13 (`http=000`), so no live model call was made this pass |
| **T3 Code** | `AppData\Local\Programs\t3code` (0.1.14-nightly) | OpenCode models, local control plane | `~/.t3/caches/opencode.json` | Probed 2026-12-08 (`HTTP 200` on `http://127.0.0.1:3773`) | launch the app | **Configured**; not started this pass |
| **Beichen** (paid provider) | API only: `https://api.beichenapi.com/v1` | `deepseek-v4.1-flash`, `deepseek-v4-pro` | `ai/model-routing.json` (paid, opt-in); `BEICHEN_API_KEY` was **not set in this shell** on 2026-12-13 | Model probe and catalogue on 2026-12-08; not called this pass | only through `model_route` with an explicit opt-in | **Available, paid**; blocked by default, and no key in this shell |
| **DeepSeek models** | reached only through OFM or Beichen | `deepseek-v4.1-flash-free` (429 free tier), `deepseek-v4.1-flash`, `deepseek-v4-pro` | in the two gateways | Same probes as above | same gateways | **Available through a gateway** |
| **PyCode / MyPy** | — | — | — | Nothing in the repository or on PATH | — | **Unavailable**; no evidence found |

---

## 2. What this inventory does not claim

1. It does not claim an app loaded its new MCP server. The apps read config at start, so an app that was open during a change keeps the old list until restart.
2. It does not claim the `kilo`, `claude` and `codex` names in the factory ledger are three different models. The gate counts names; the check output is the real evidence (Decision 036 says so too).
3. It does not claim a model can call tools unless a probe record says so. See `REXORA_MODEL_ROUTING_GUIDE.md`.

---

## 3. Where the configs live

| Config file | Holds | Checked by |
| :-- | :-- | :-- |
| `.mcp.json` (project) | `ai-council`, `agent-browser`, `rag` | `npm run rag:verify` |
| `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json` | `agent-browser`, `rag` | `npm run rag:verify` |
| `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json`, `~/.config/opencode/opencode.json`, `~/.agents/mcp.json`, `~/.gemini/config/mcp_config.json`, `~/.cursor/mcp.json`, `~/.claude.json`, `~/.codex/config.toml`, `~/.codeium/windsurf/mcp_config.json` | `agent-browser`, `rag` | `npm run rag:verify` |
| `~/.freebuff/mcp.json` | `rag`, `agent-browser` under `servers` | `npm run rag:verify` — **added this pass**; the file used `servers` and was empty before |

Result of the audit at the end of this pass: **18 pass, 0 fail, 0 skip**, and a fresh MCP process answered all 24 tools.

Backups of every changed machine config: `~/.mcp-backups/2026-12-13/`.
