# AI usage and authorship disclosure

**Date:** 2026-12-13
**Scope:** the Rexora repository `github.com/Pixel-Yuvi/Rexora` as it stands at `1d1201b`.
**Written by an AI agent (Freebuff), for Yuvraj to review and correct.** Nothing here is a claim about work I did not see.

---

## 1. The one fact a reviewer must know first

On **2026-12-13** the Git history of this repository was rewritten, with the owner's approval, so that every commit has one author and one committer, `Yuvraj <yuvraj@rexora.local>`. The `Co-Authored-By` and "generated with" trailers were removed, and `.mailmap` maps the old addresses to one person.

What that means, plainly:

- `git log` **no longer shows which tool or agent produced which commit**. Before the rewrite it sometimes did, through trailers and the `Rexora Agent <agent@rexora.local>` identity.
- The recorded tree did not change. The tree hash before and after the rewrite was `a1eaa2d712585826cfc44bb058199625300b82c5`.
- The rewrite was done to present one owner, not to hide that agents were used. Agents were used heavily, and this file says so. But a reviewer who wants commit-level proof cannot get it from this repository any more.

If PHANTOM wants commit-level attribution, that evidence is gone and cannot be reconstructed. Say so rather than let a reviewer find it out.

## 2. Tools used on Rexora

| Tool | What it actually did here | Evidence in the repository |
|---|---|---|
| **Freebuff** (this agent) | Security and privacy pass, README and documentation rewrite, theme work, the in-repo search index (`scripts/rag-core.mjs`), the agent verification gate (`scripts/factory-core.mjs`), the history rewrite procedure, these reports | `scripts/rag-*.mjs`, `scripts/factory*.mjs`, `docs/toolchain/AGENT_FACTORY.md`, `planning/DECISION_LOG.md` 036 and 037 |
| **Claude-based agents** | Code review and hardening passes, tests, connector guard | named in `planning/FACTORY_LEDGER.md` verifier rows, `docs/audits/` |
| **Codex / OpenAI-based agents** | Second-verifier role in the factory loop, tests | `planning/FACTORY_LEDGER.md`, `planning/EXECUTION_TRACKER.md` |
| **OpenCode CLI** | Parallel counselling and code inspection from the terminal | `scripts/ai-council.mjs`, `AGENTS.md` §6 |
| **Antigravity 2.0 with GSD Core** | Phase planning and execution prompts, the 16 ground-state prompts | `AGENTS.md`, `planning/ground-state-prompts/`, `.agents/gsd-core/` |
| **Kilo** | Editor sessions; MCP config for the browser server | `.kilo/`, `~/.config/kilo/kilo.json` reference in `AGENTS.md` §8 |
| **Kiro** | Editor sessions; MCP config | `.kiro/settings/mcp.json` |
| **Our Free Model (local, 26 models) and the AI Council** | Local model calls, council reviews; optional backend for `/api/v1/ai/free-agent` | `docs/toolchain/OUR_FREE_MODEL_INTEGRATION_REPORT.md`, `server/src/services/aiAssistantService.ts` |
| **Beichen / DeepSeek** | Integration test of a hosted model endpoint | `docs/toolchain/BEICHEN_INTEGRATION_TEST_REPORT.md` |
| **PyCode, MyPy** | Python tooling around the research and reference material. **What they produced is not recorded.** | no direct trace found |
| **agent-browser** | The browser check for UI work: opens pages, reads the accessibility tree, takes screenshots | `AGENTS.md` §8, `.agents/skills/agent-browser/SKILL.md` |
| **Skills, MCP servers, reference repositories** | Design tokens (`ui-ux-pro-max`), accessibility and motion review, RAG search over this repo, and cloned reference apps for study (`postiz-app`, `mixpost`, `Socioboard-5.0`, `trypost`) | `.agents/skills/`, `reference-downloads/` (local only, not tracked) |

Two corrections to old claims:

- `AGENTS.md` §6 and the MCP configs point at a local model server and a local Council server. That is a working local setup, not a service Rexora ships.
- `AUTHORS.md` still described a `Rexora Agent` identity after the rewrite. It no longer appears in `git log`. The file was corrected with this report.

## 3. AI share of the code

**There is no defensible number, and I will not invent one.**

Why: the per-commit authorship was rewritten away, there is no separate log of which lines came from a person, and no tool in this repository measures it. Any percentage would be a guess dressed as a measurement.

What can be said, and is true:

- Large parts of the TypeScript, SQL, tests and documentation were written or edited by agents under the owner's direction.
- The product decisions, scope, design direction and acceptance or rejection of the work were the owner's. Which of those were made after reading agent output is known only to the owner. `[confirm]`
- The owner ran the repository, found faults, and asked for fixes. `[confirm]` examples worth naming.

## 4. Statement you can send to a reviewer

Use this only where it is true for you. Check every line.

> Rexora is my project. I decided what it should be, what it should not be, how it should look, and what counted as done. I used AI coding agents (Freebuff, Claude, Codex, OpenCode, Kilo and Kiro, plus local models) for a large share of the implementation, and their work is part of the code you can read. I reviewed the results and ran them, but I did not type most of the code by hand. In December 2026 I rewrote the Git history to show one author, so the commit log no longer shows which agent wrote which change. That was a presentation decision I now have to state openly, because it removed evidence rather than created it. Hackatime records about 2 hours 18 minutes of coding in the week to 13 December 2026.

## 5. What to fix before you submit anywhere

1. Decide whether you want the single-author history to stand. If a program asks for real attribution, say plainly that it was rewritten and why. Do not add fake trailers back.
2. Fill in every `[confirm]` above with your own memory of the work. Do not leave mine.
3. Keep the Hackatime project name honest (`Rexora`, pinned in `.wakatime-project`). Do not merge projects to look busier.
4. Do not count agent-run time as your coding time. If a session was mostly prompting, it is not 50 hours of building.
