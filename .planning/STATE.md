# REXORA — Project State

**Last Updated:** 2026-12-09T12:15:00+05:30  
**Active Branch / HEAD:** `main` (public GitHub remote `https://github.com/Pixel-Yuvi/Rexora.git`, `visibility: public` — confirmed by owner on 2026-12-11; every committed file is public)  
**Active Governance:** Gravitas Core (`gravitas_core_detected: true` via `doctor.py`; native hooks inactive on Windows) + GSD Core  
**Current Phase:** **Phase G — shared agent standard, RAG quality and repository cleanup, verified locally on 2026-12-13 (`npm run ai-os:verify` 32 pass / 0 fail, `npm run rag:verify` 18 pass / 0 fail, `npm run rag:eval` recall@5 26/30 and abstain 6/6, two free models in the pilot, 70 Playwright tests passed). Phases E and F stay as reported below.**

---

## Verified Telemetry (Post-Final-Edit)

- `npm --prefix server run typecheck`: `rc=0`
- `npm --prefix server test -- --runInBand`: `rc=0` (`14/14` suites, `93/93` tests passed, including `phaseE.creative.test.ts`)
- `npm run typecheck`: `rc=0`
- `npm run lint`: `rc=0` (`0` errors, `0` warnings under `--max-warnings 0`)
- `npm run build`: `rc=0` (`build:server && next build`; `/app/[workspaceSlug]/creative-studio` route `1.42 kB` / `104 kB` First Load JS)
- `npx playwright test --reporter=list`: `rc=0` (`62 passed, 2 skipped, 0 failed` in `3.0m` — 2 intentional Mobile Viewport skips on desktop keyboard Command Palette & mobile WebCodecs)
- `python .agents/skills/gravitas/scripts/doctor.py`: `rc=0` (`gravitas_core_detected: true`, SHA256 `093c91dd12d1c78dee3fd31f93b1aad7aea454e7fe17f9b1f0f9a9cca7674553`)
---

## Shared Standard and Retrieval Quality (2026-12-13, Phase G)

- **Standard:** `SOUL.md` holds the ten principles, the anti-hallucination rules and the evidence words (`VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`). `AGENTS.md` §15, `PROJECT_RULES.md` §4 rules 9–12 and `REXORA_MULTI_AGENT_OPERATING_STANDARD.md` carry it into the workflow. Provider adapters point at it; none copies it.
- **Instruction wiring:** Freebuff reads `AGENTS.md` (verified this session); OpenCode v2.5.1 resolves `.opencode/opencode.json` with `instructions: [SOUL.md, AGENTS.md, PROJECT_RULES.md]` (verified by `opencode debug config`). Kilo, Kiro, Claude Code, Gemini and Antigravity are configured and **not probed**, because the tools are not installed.
- **Retrieval quality, measured:** 36 questions (30 answerable, 6 not). Before: hit@5 22/30, abstain 0/6. After the skill-weight fix and the abstain guard: hit@5 26/30 (86.7%), correct abstain 6/6, false answers 0/6. Known misses: q02, q03, q07, q27. Raw data in `ai/rag-eval-results.json`.
- **Evidence on every reply:** path, line range, category, commit, chunk hash, file hash, index time, retrieval time, IDF-weighted coverage, top score, a source-versus-document note, and a refusal for live facts or secret values.
- **Orchestration durability:** the queue and ledger resolve to the main worktree, so a deleted worktree cannot delete the record; `planning/ORCHESTRATION_TASKS.md` is the tracked task table.
- **Pilot:** two different free OpenCode models (`deepseek-v4.1-flash-free` implemented, `flint-v1.1-free` reviewed), zero cost, merge commit `cbba808`, worktree removed.
- **Cleanup:** 117 top-level entries measured, 60 exact-duplicate groups (all licence or asset copies inside distinct skills), five disposable artifact paths removed, nothing tracked deleted. `REXORA_REPOSITORY_CLEANUP_REPORT.md` and `REXORA_CLEANUP_MANIFEST.md` hold the reasons.
- **Known gaps:** the local free-model gateway (`127.0.0.1:18900`) is still absent; live OAuth, live RLS and the deployed Netlify commit remain unverified; Playwright ran 70 passed / 6 skipped; no visual review was taken.

---

## AI Operating System (2026-12-13, Phase F)

- **Governance:** Gravitas (policy) + GSD (lifecycle) + `AGENTS.md` sections 11–14 (organisation, RAG-first, model routing, page map).
- **Knowledge:** local BM25 index of 1093 files / 5897 chunks with commit, file hash, chunk hash, category and index date per chunk; incremental rebuild; secret denylist. 8 focused retrieval tools plus `search_codebase` alias on one MCP server (24 tools total).
- **Workforce:** `.org/` task queue with `delegate → assign → start → handoff → review → integrate`; write-scope conflicts and self-review refused by code; readable history in `planning/ORCHESTRATION_LEDGER.md`.
- **Cost:** `ai/model-routing.json` + `scripts/model-routing.mjs`; free providers default; paid provider blocked without `--allow-paid`; unverified capability refused.
- **Verified:** `npm run ai-os:verify` → 26 pass, 0 fail. `npm run rag:verify` → 18 pass, 0 fail (15 agent configs plus a live MCP probe).
- **Known gaps:** free model gateway offline and no `OFM_API_KEY` in the shell on 2026-12-13, so no live model call was made; Playwright not run for the final tree; live OAuth, RLS and the deployed Netlify commit remain unverified.

---

- Remote Deployment / Remote Supabase Mutation: **NONE EXECUTED** (`supabase/migrations/20261209000011_phase_e_creative_studio_and_audio_media.sql` awaits explicit staging/prod authorization)
---

## Skill Store, MCP Repair and GSD MCP (2026-12-14)

- **One skill store:** `~/.agents/skills` holds 967 skills (383 MB, 8905 files). `~/.claude/skills`, `~/.config/opencode/skills`, `~/.gemini/skills`, `~/.kiro/skills` and `<repo>/.agents/skills` are each one junction to it. 37 skills merged, 73 upgraded, 221 version collisions resolved. Commit `419c25a`.
- **Repository:** 292 skill files untracked; `.agents/skills/` is ignored. `.agents` on disk went from 398 MB to 17 MB. Report: `REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md`.
- **MCP repair:** 7 configs carried a literal `C:\Users\<user>\` path; all now name the real profile. `gsd` was added to `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json` and `~/.freebuff/mcp.json`. Tool: `node scripts/mcp-config-fix.mjs`.
- **MCP probes:** `rag` 24 tools OK (116 ms); `agent-browser` 33 tools OK (74 ms); `gsd` 3 tools OK, gsd-core 1.25.0 (1944 ms). Tool: `node scripts/mcp-probe.mjs <name>`.
- **GSD MCP run:** `gsd_read_state` reads `.planning/STATE.md` and `.planning/ROADMAP.md`; `gsd_write_state` wrote and read back a scratch file; `gsd_invoke_command` families: `audit-open` reports all clear; `intel`, `graphify` and `refactor` are disabled in config; `audit-uat` needs a `.planning/phases/` folder that this project does not use; `scan-sessions` needs Claude Code. Tool: `node scripts/gsd-mcp-run.mjs --plan`.
- **Broken local servers:** `ai-council` points at `~/.our-free-model/mcp-council/server.mjs`, which does not exist, and `127.0.0.1:18900` refuses a connection. `headroom` points at `~/.local/bin/headroom.EXE`, which does not exist. Both are BLOCKED until those programs are installed.
- **Stale numbers in this file:** the Phase G line reports recall@5 26/30; `npm run rag:eval` on 2026-12-14 measured 25/30 (83.3%) with abstain 6/6 and 0 false answers. The ROADMAP header still names HEAD `b12c4f8`; the tree is at `419c25a`.
- **Verified after the MCP edits:** `npm run rag:verify` 18 pass / 0 fail / 0 skip; `npm run ai-os:verify` 32 pass / 0 fail.

---

## MCP Decision and GSD Version Pin (2026-12-14, later)

- **`ai-council` removed from configs.** The program `~/.our-free-model/mcp-council/server.mjs` is absent and port `18900` is closed. The dead entry was in 9 config files, so every agent waited on a server that cannot start. The project runner `scripts/ai-council.mjs` is unchanged; only the config entries were removed. Backup: `~/.mcp-backups/mcp-fix-2026-12-14T05-17-02-854Z/`. Restore by installing Our Free Model and copying the block back.
- **`headroom` removed from configs.** `~/.local/bin/headroom.EXE` is absent, and so are `uv` and Python 3.13 (only 3.15.1 is installed). Install path: `winget install astral-sh.uv`, then `uv tool install --python 3.13 "headroom-ai[mcp]"`, then add an entry for `headroom mcp serve` and probe it. No compression saving is claimed; Headroom never ran here.
- **GSD pinned to 1.20.1.** All 7 configs now use `npx -y -p @opengsd/gsd-core@1.20.1 gsd-mcp-server --no-prompts`, so the MCP core matches `.agents/gsd-core/VERSION` and the `AGENTS.md` header. Probed: `gsd-core 1.20.1`, 3 tools, OK. The drift to 1.25.0 is gone.
- **Tool:** `node scripts/mcp-config-fix.mjs` now drops an entry whose program is missing (after backup), fixes the `<user>` placeholder, and pins or adds `gsd`. The version lives in one constant, `GSD_VERSION`.
- **Checks:** 13 configs re-parsed as JSON; `npm run rag:verify` 18 pass / 0 fail. A timed-out `npx` install had left a 335 MB partial folder in the npm `_npx` cache; it was removed and the pinned server then started clean.
- **Docs:** `REXORA_MCP_AND_GSD_STATUS.md` §1, §2, §4, §5 and §6 rewritten; `AGENTS.md` §8 rows updated.
- **Still open:** each agent application must be restarted once to show the new list; `UNVERIFIED` until then.
