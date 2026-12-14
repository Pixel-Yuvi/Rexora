# REXORA — MCP and GSD Status

**Date:** 2026-12-14
**Method:** every server was started as a real stdio process and asked for its tool list. No claim here comes from a config file alone.

---

## 1. Result

| Server          | Where it is configured                                                                                                                                                                 | Probe result                            | State     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------- |
| `rag`           | project and machine configs (15 files, audited by `npm run rag:verify`)                                                                                                                | `rexora-ai-os 2.0.0`, 24 tools, 116 ms  | **works** |
| `agent-browser` | project and machine configs                                                                                                                                                            | `agent-browser 0.45.0`, 33 tools, 74 ms | **works** |
| `gsd`           | `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json`, `~/.freebuff/mcp.json`, `~/.config/opencode/opencode.json` — all pinned to `1.20.1` | `gsd-core 1.20.1`, 3 tools, 9.3 s cold  | **works** |
| `headroom`      | project configs, `~/.agents/mcp.json`, `~/.freebuff/mcp.json`, `~/.cursor/mcp.json`, `~/.claude.json`, `~/.codex/config.toml`, `~/.config/opencode/opencode.json`; `headroom-ai 0.46.0` via `uv tool` | `headroom`, 3 tools, 1.3 s            | **works** |

Probe commands:

```bash
npm run mcp:probe                         # rag, gsd, agent-browser, headroom
node scripts/mcp-probe.mjs gsd --schemas  # tool list and input schemas
node scripts/headroom-trial.mjs [file]    # compress, retrieve, compare, stats
```

`ai-council` is **not configured**: its program is not on this machine, so an entry would only make each agent wait for a server that cannot start. Section 2 holds the decision and the way back. Section 2b holds the measured Headroom result.

---

## 2. Two entries removed on 2026-12-14

### `ai-council` — the program is not on this machine

Every config held this argument:

```
C:\Users\<user>\.our-free-model\mcp-council\server.mjs
```

Two faults in one line. The folder name was a literal `<user>` placeholder, and `~/.our-free-model` does not exist on disk. Our Free Model also refuses a connection on `127.0.0.1:18900/v1/models` (`curl` exit 7, code `000`).

**Decision: entry removed** from 9 config files. The placeholder repair alone cannot help, because no file exists at the corrected path either. The project runner `scripts/ai-council.mjs` and its tools (`ofm_list_models`, `ofm_subagent`, `ai_council_parallel`, `opencode_subagent`) stay in the repository, unchanged. Nothing was deleted except the config entries, and those are backed up.

**To restore:** install Our Free Model so that `~/.our-free-model/mcp-council/server.mjs` exists and the gateway answers on port `18900`, then copy the `ai-council` block back from `~/.mcp-backups/mcp-fix-2026-12-14T05-17-02-854Z/`. `node scripts/mcp-config-fix.mjs --apply` will keep it, because the program will then exist.

### `headroom` — removed on 2026-12-14, installed and restored the same day

`~/.agents/mcp.json` and `~/.claude.json` pointed at `C:\Users\Yuvraj\.local\bin\headroom.EXE`, which did not exist, and neither did `~/.local/bin`. `uv` was missing too. The entry was removed, then the program was installed and the entry restored:

```bash
winget install --id astral-sh.uv -e              # uv 0.13.15
uv tool install --python 3.13 "headroom-ai[mcp]" # headroom 0.46.0, Python 3.13 kept out of system Python
~/.local/bin/headroom.exe mcp install --force    # Antigravity, Claude Code, Codex, Grok, OpenCode
```

The first two installs failed on DNS (`litellm` 56 MiB download, `error resolving DNS`, os error 11001). The third attempt completed with exit code 0. `headroom mcp install` does not write `~/.agents/mcp.json`, `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json` or `~/.freebuff/mcp.json`, so the block was added there by hand:

```json
"headroom": { "command": "C:\\Users\\Yuvraj\\.local\\bin\\headroom.exe", "args": ["mcp", "serve"], "type": "stdio" }
```

Config backups: `~/.mcp-backups/headroom-2026-12-14T12-44-26/`. All edited configs re-parse as JSON.

The proxy (`http://127.0.0.1:8787`) is **not** started. `headroom_stats` reports it unreachable. The three MCP tools work without it: compress stores the original locally and retrieve reads it from that local store (`"source": "local"`). The proxy is what compresses every request automatically; without it, compression happens only when an agent calls `headroom_compress` by hand.

---

## 2c. Headroom entries in every config (2026-12-14, second pass)

Every config in `AGENTS.md` §8 now carries the same block, with no proxy argument (MCP-only mode):

```json
"headroom": { "command": "C:\\Users\\Yuvraj\\.local\\bin\\headroom.exe", "args": ["mcp", "serve"], "type": "stdio" }
```

Added in this pass: `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json`, `~/.codeium/windsurf/mcp_config.json` (JSON `mcpServers`) and `.kilo/kilo.json` (Kilo `mcp` form, `type: local`, command as an array). `~/.gemini/config/mcp_config.json`, `~/.claude.json`, `~/.codex/config.toml` and `~/.config/opencode/opencode.json` had a `.EXE` spelling; it was normalised to `.exe`. All 14 JSON configs re-parse. `headroom mcp status` reports all five registrars configured. The proxy is still not started, and no entry passes `--proxy-url`.

No duplicate registration exists: one `headroom` key per file.

---

## 2b. What the compression tools do with a large output — measured

Run: `node scripts/headroom-trial.mjs [file]`. Each run starts the real server, compresses, retrieves by hash, compares the retrieved text with the original, then reads stats.

Second pass (env `HEADROOM_TIKTOKEN_LOAD_TIMEOUT_SECONDS=30`):

| Input                                | Size     | Chars in → out     | Claimed tokens | Transform                     | Compress | Retrieve           |
| ------------------------------------ | -------- | ------------------ | -------------- | ----------------------------- | -------- | ------------------ |
| `package-lock.json`                  | 185 KiB  | 189,587 → 146,390  | 54,176 → 41,834 (**22.8%**) | `router:json_minifier:0.80` | 32 s first call | exact, 17 ms |
| `package.json`                       | 3 KiB    | 3,052 → 2,592      | 880 → 749 (**14.9%**) | `router:json_minifier:0.85` | 2.0 s | exact, 5 ms |
| RAG search reply (structured JSON)   | 17 KiB   | 17,382 → 17,382    | 0%             | `router:protected:recent_code` | 2.0 s    | exact, 2 ms |
| `planning/EXECUTION_TRACKER.md`      | 75 KiB   | 76,325 → 76,325    | 0%             | `router:noop`                 | 2.1 s    | exact, 12 ms |
| `git ls-files` output (1,573 lines)  | 66 KiB   | 67,916 → 67,916    | 0%             | `router:noop`                 | 2.1 s    | exact, 8 ms |
| `git log --stat -80` output          | 170 KiB  | 173,967 → 173,967  | 0%             | `router:noop`                 | 2.2 s    | exact, 27 ms |

`tools/list` reply for the three tools: **1,260 bytes** — the schema cost an agent pays once per session to see them.

First pass, for comparison:

| Input                          | Size      | Tokens (est.)     | Savings | Transform                    | Retrieve          |
| ------------------------------ | --------- | ----------------- | ------- | ---------------------------- | ----------------- |
| `package-lock.json`            | 185 KiB   | 54,176 → 41,834   | **22.8%** | `router:json_minifier:0.80` | exact match, 23 ms |
| `git log --stat -80` output    | 170 KiB   | 49,712 → 49,712   | 0%      | `router:noop`              | exact match, 30 ms |
| `git ls-files` output (1,573)  | 66 KiB    | 19,413 → 19,413   | 0%      | `router:noop`              | exact match, 8 ms  |

What this shows:

- **Only JSON is shrunk with no extra setup.** `headroom_compress` removed whitespace from `package-lock.json` and kept the same data; retrieve gave back the exact original bytes. That is a real, measured 22.8% token cut for JSON tool output.
- **Plain text, logs and file lists got no compression** (`router:noop`, 0%). The router chose no transform, so the tool returned the text unchanged. A saving is not guaranteed for every large output.
- **Each call costs about 12 s.** Almost all of it is a tiktoken load that times out (`WARNING: tiktoken encoding 'o200k_base' did not load within 10.0s ... falling back to token estimation`). The token counts above are therefore estimates, not exact counts; the percentage matches the character reduction, so the ratio is sound.
- **Retrieve is cheap and lossless** (8–56 ms, exact bytes). The original is kept in a local store (1000 entries max) and `headroom_stats` reports compressions, retrievals, tokens saved and an estimated cost saving (`$0.037` for the JSON run).
- **What it does not do:** the tools compress only the content you pass. They do not compact the conversation, and the call plus its result also use context. Automatic compression of every request needs `headroom proxy` and `ANTHROPIC_BASE_URL=http://127.0.0.1:8787`, which was not started and was not measured here.
- **Token counts are estimates, not model tokens.** The tokenizer never loaded, even with a 30 s budget: `WARNING: tiktoken encoding 'o200k_base' did not load`. A local `tiktoken` 0.14.0 is installed, but fetching the BPE file hung on this network. So 22.8% is a size ratio of the same text, not a measured cut in the tokens a model is billed for.
- **Retrieval has one form.** `headroom_retrieve` takes only a `hash`; there is no query filter in the MCP tool. Targeted retrieval means you read part of the returned text, and the whole original still crosses the tool boundary.
- **Policy from these numbers:** use Headroom only for large JSON (package locks, big API payloads). Do not call it for logs, file lists, Markdown or RAG replies: all measured 0%, and each call still costs about 2 s plus the tool result.

### Net saving of one Headroom call

A call adds the compressed text to the context and keeps the assistant turn that asked for it. For `package-lock.json` the cut is 43,197 characters, but the tool result also carries a ~208 KB copy when you retrieve it. Retrieve only when the compressed text lacks a detail. Net saving is real only when you do not retrieve, and it is never more than the compressed/original ratio of that one payload.

---

## 3. What ran through the GSD MCP

Tool: `npm run gsd:mcp` (`node scripts/gsd-mcp-run.mjs --plan`). One server session, several calls.

| Call                                                             | Result                                                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `gsd_read_state {"path":".planning/STATE.md"}`                   | ok, 1 ms — returned the real file                                              |
| `gsd_read_state {"path":".planning/ROADMAP.md"}`                 | ok, 1 ms — returned the real file                                              |
| `gsd_write_state` to `.planning/.mcp-write-check.md`             | ok, 3 ms — wrote and read back, then deleted                                   |
| `gsd_invoke_command {"family":"intel","subcommand":"status"}`    | ok — `disabled: true`                                                          |
| `gsd_invoke_command {"family":"audit-open"}`                     | ok — "All artifact types clear. Safe to proceed."                              |
| `gsd_invoke_command {"family":"graphify","subcommand":"status"}` | ok — `disabled: true`                                                          |
| `gsd_invoke_command {"family":"refactor","subcommand":"status"}` | ok — `disabled: true`                                                          |
| `gsd_invoke_command {"family":"audit-uat"}`                      | error — "No phases directory found in planning directory"                      |
| `gsd_invoke_command {"family":"scan-sessions"}`                  | error — "No Claude Code sessions found at ~/.claude/projects"                  |
| `gsd_invoke_command {"family":"claude-orchestration"}`           | usage text, needs `detect-backend`, `emit-workflow` or `resolve-wave-dispatch` |

`gsd_invoke_command` has 14 families. Each family needs its subcommand; a family called with no subcommand answers with the list of valid subcommands, which is how the names above were found.

### The real work done through the GSD MCP

`gsd_read_state` showed that `.planning/STATE.md` and `.planning/ROADMAP.md` were behind the tree:

- the ROADMAP header names HEAD `b12c4f8`; the tree is at `419c25a`;
- the Phase G line reports `recall@5 26/30`; `npm run rag:eval` measured 25/30 (83.3%) today.

`gsd_write_state` then appended a dated section to `.planning/STATE.md` with the skill-store, MCP and GSD results, and `gsd_read_state` read the file back to confirm the write. The ROADMAP header is unchanged and still needs one edit.

---

## 4. Version drift in GSD — fixed

| Component                                                     | Version before | Version now |
| ------------------------------------------------------------- | -------------- | ----------- |
| Project core (`.agents/gsd-core/VERSION`, `AGENTS.md` header) | 1.20.1         | 1.20.1      |
| Core started by the MCP entry (`npx -p @opengsd/gsd-core`)    | 1.25.0         | **1.20.1**  |

The entry is pinned as `npx -y -p @opengsd/gsd-core@1.20.1 gsd-mcp-server --no-prompts` in all 7 configs, so `npx` can no longer drift to `latest`.

Why 1.20.1 and not 1.25.0: the repository declares GSD Core 1.20.1 in `AGENTS.md` and carries 1.20.1 in `.agents/gsd-core`, and those files drive the skill and agent behaviour. One version is simpler than two. 1.20.1 exports the same three MCP tools as 1.25.0 (`gsd_read_state`, `gsd_write_state`, `gsd_invoke_command`), and both versions were probed on this machine.

To move later, change `GSD_VERSION` in `scripts/mcp-config-fix.mjs`, run `node scripts/mcp-config-fix.mjs --apply`, and update `.agents/gsd-core/VERSION` in the same commit.

---

## 5. Files changed

- `scripts/mcp-probe.mjs` — start a stdio server, handshake, list tools, optionally call one. `headroom` is a known target again; `gsd` is pinned.
- `scripts/headroom-trial.mjs` — new: compress a file, retrieve it, compare the round trip, print stats.
- `scripts/gsd-mcp-run.mjs` — run several GSD MCP calls in one session; `gsd` pinned.
- `scripts/mcp-config-fix.mjs` — one tool for three jobs: drop an entry whose program is missing (after backup), replace the `<user>` placeholder, and pin or add the `gsd` entry. Dry run by default.
- `ai/mcp-config-fix.json` — the record of this run: 10 entries dropped, 7 pinned, backup path.
- `.planning/STATE.md` — new dated section, written through the GSD MCP.
- `package.json` — `mcp:probe`, `mcp:fix`, `gsd:mcp`.
- `AGENTS.md` §8 — `gsd` row pinned, `headroom` row added with the measured result, `ai-council` row replaced by the decision and the restore steps.
- `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `~/.agents/mcp.json`, `~/.freebuff/mcp.json`, `~/.cursor/mcp.json` — `headroom` block added.

Backups: `~/.mcp-backups/mcp-fix-2026-12-14T05-17-02-854Z/` and `~/.mcp-backups/headroom-2026-12-14T12-44-26/`.
All configs were re-parsed as JSON after the write, and `npm run mcp:probe` reports 4 servers, 63 tools, 0 failures.

---

## 6. What is not verified

- `UNVERIFIED`: that each agent application shows the repaired server list. A config change needs an application restart. Only a fresh process can prove a client picked it up.
- `VERIFIED` on 2026-12-14: `headroom` handshake, all 3 tools, compress, retrieve and stats on 3 large real inputs (table in §2b).
- `UNVERIFIED`: that each agent application shows `headroom` in its tool list. The configs are written and valid, but each agent must restart to read them.
- `UNVERIFIED`: Headroom's proxy mode (`headroom proxy` on port 8787). It was not started, so no automatic, every-request compression was measured.
- `UNVERIFIED`: any `ai-council` tool call. Its program is absent.

---

## 7. Context7 — authenticated and version-tested (2026-12-14)

`ctx7 0.13.3`, `ctx7 whoami` → **Logged in**. Skill `find-docs` is one real folder at `~/.agents/skills/find-docs` (8,308 bytes). `~/.claude/skills` is a junction to the shared store, so it already sees it. `~/.cursor/skills/find-docs` and `~/.agent/skills/find-docs` are junctions to the same folder. `~/.config/opencode/skills`, `~/.gemini/skills` and `~/.kiro/skills` are junctions to the whole store.

Retrieval runs (`ctx7 docs <lib> <query> --tag <version>`), compared with `package.json`:

| Library  | Rexora needs | Tag asked | What came back                                          | Version fit                     |
| -------- | ------------ | --------- | ------------------------------------------------------- | ------------------------------- |
| Next.js  | `^15.5.29`   | `15.5.29` | `revalidatePath` Server Action snippet, source `v15.5.28` docs | 15.5.x line, fits           |
| React    | `^19.0.0`    | `19.0.0`  | `useOptimistic` + `startTransition` example             | CLI said 19.0.0 is not indexed, current docs served (React 19 content) |
| Supabase | not a dependency in `package.json` | `2.0.0` | RLS policy SQL example | CLI said 2.0.0 is not indexed; treat as general guidance |
| TypeScript | `^5.7.3`   | `5.7.3`   | `const` type parameters | exact version match             |
| Playwright | `^1.65.0`  | `1.65.0`  | `webServer` config table, source `v1.65.2` docs | patch ahead, fits            |

Two libraries answer with a version note instead of a silent mismatch, which is the behaviour you want. No MCP registration was added: the CLI plus the skill covers every agent.

---

## 8. Skills review — superpowers and anthropics/skills (2026-12-14)

Both repositories were cloned to a temp folder and inspected, not installed wholesale.

- `obra/superpowers` — MIT, 15 skills (TDD, systematic debugging, writing/executing plans, code review request/receive, git worktrees, verification before completion, subagent dispatch, writing skills). The repo also ships `hooks/` and an `index.js`; neither was installed.
- `anthropics/skills` — 19 skills (frontend-design, webapp-testing, mcp-builder, pdf, pptx, xlsx, doc-coauthoring, skill-creator, canvas-design and others).

Findings in the shared store (`~/.agents/skills`, 969 skills): `test-driven-development`, `systematic-debugging`, `requesting-code-review`, `writing-plans`, `executing-plans`, `verification-before-completion`, `using-superpowers`, `code-review`, `mcp-builder`, `webapp-testing` and `frontend-design` **already exist**. `test-driven-development` is byte-identical to upstream; `systematic-debugging` differs in one cross-reference line only. So no new copy was added and no duplicate was created.

`npm run skills:consolidate` → canonical 969 skills (382 MB), five junction stores, 0 merges, 0 conflicts, 0 B to reclaim. `~/.cursor/skills` is a real folder (549 KB) of links, not a full copy. Gravitas and GSD instructions stay on top; no superpowers hook or bootstrap file was enabled.

---

## 9. Repomix — selective CLI only (2026-12-14)

`npx repomix@latest` on the whole repo gives **13.2 MB** with `--compress`; that is far above any context budget. Narrow packs are usable:

| Pack                          | Files | Size    |
| ----------------------------- | ----- | ------- |
| `server/src` (`**/*.ts`)      | 92    | 150 KB  |
| `src` (`**/*.{ts,tsx}`)       | —     | 158 KB  |
| RAG `search_codebase` reply, 25 hits | 25 | 17 KB |

For a normal question the RAG reply is about nine times smaller than a packed subsystem and names exact lines. Decision: keep Repomix as a manual CLI for a one-off whole-subsystem study. No MCP server was added, and no sandbox MCP run was done.

---

## 10. Serena pilot — installed, handshake only (2026-12-14)

`uv tool install --python 3.13 serena-agent` → Serena 2.1.0 (`~/.local/bin/serena.exe`). Probe of `serena start-mcp-server --context ide-assistant --project <repo>`: **2 tools** (`initial_instructions`, `serena_repl`), 1.9 s, and `initial_instructions` answered. Not registered in any agent config, so it is not active in normal sessions.

`UNVERIFIED`: symbol lookup, cross-file navigation, reference search and safe refactoring. Those need the language server to index the project, which this pilot did not wait for.

---

## 11. Cleanup and disk (2026-12-14)

Nothing destructive was run. Removed only temp artefacts made in this pass: the two cloned skill repos, three Repomix packs and the trial outputs in `%TEMP%`. Kept: repository, history, reports, `.rag/`, skill store, GSD and Gravitas, `~/.mcp-backups/`, model configs, and both installed tools (headroom, serena).

| Item                              | Size    |
| --------------------------------- | ------- |
| Shared skill store `~/.agents/skills` | 382 MB |
| `~/.cursor/skills` (links)        | 549 KB  |
| Repomix whole-repo pack (temp, deleted) | 13.2 MB |
| Headroom + Serena tool envs (`~/AppData/Roaming/uv/tools`) | see `du` in the report |
- `BLOCKED`: Our Free Model on `127.0.0.1:18900`; no provider key in the shell.
