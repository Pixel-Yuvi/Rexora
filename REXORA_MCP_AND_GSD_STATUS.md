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

Probe commands:

```bash
npm run mcp:probe                         # rag, gsd, agent-browser
node scripts/mcp-probe.mjs gsd --schemas  # tool list and input schemas
```

`ai-council` and `headroom` are **not configured**. Their programs are not on this machine, so an entry would only make each agent wait for a server that cannot start. Section 2 holds the decision and the way back.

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

### `headroom` — the program is not installed

`~/.agents/mcp.json` and `~/.claude.json` pointed at `C:\Users\Yuvraj\.local\bin\headroom.EXE`. That file does not exist, and neither does `~/.local/bin`. Two more prerequisites are absent: `uv` (not found) and Python 3.13 (`py -3.13` fails; only Python 3.15.1 is installed).

**Decision: entry removed** from 2 config files. A dead entry on every start is worse than no entry. Headroom was never tested, so no compression result is claimed.

**To install (not done here, it needs a new package manager):**

```bash
winget install --id astral-sh.uv -e          # adds `uv`
uv tool install --python 3.13 "headroom-ai[mcp]"
uv tool list                                  # confirm the installed version
```

Then add an entry that runs the installed `headroom` with `mcp serve`, and probe it with `node scripts/mcp-probe.mjs --command "headroom mcp serve"`. Use the executable path that `Get-Command headroom` reports.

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

- `scripts/mcp-probe.mjs` — start a stdio server, handshake, list tools, optionally call one. `headroom` is no longer a known target; `gsd` is pinned.
- `scripts/gsd-mcp-run.mjs` — run several GSD MCP calls in one session; `gsd` pinned.
- `scripts/mcp-config-fix.mjs` — one tool for three jobs: drop an entry whose program is missing (after backup), replace the `<user>` placeholder, and pin or add the `gsd` entry. Dry run by default.
- `ai/mcp-config-fix.json` — the record of this run: 10 entries dropped, 7 pinned, backup path.
- `.planning/STATE.md` — new dated section, written through the GSD MCP.
- `package.json` — `mcp:probe`, `mcp:fix`, `gsd:mcp`.
- `AGENTS.md` §8 — `gsd` row pinned, `ai-council`/`headroom` rows replaced by the decision and the restore steps.

Backup of every config this run touched: `~/.mcp-backups/mcp-fix-2026-12-14T05-17-02-854Z/`.
All 13 configs were re-parsed as JSON after the write. `npm run rag:verify` → 18 pass, 0 fail.

---

## 6. What is not verified

- `UNVERIFIED`: that each agent application shows the repaired server list. A config change needs an application restart. Only a fresh process can prove a client picked it up.
- `UNVERIFIED`: any tool call to `ai-council` or `headroom`. Both programs are absent, so neither was started. No compression saving is claimed.
- `BLOCKED`: Our Free Model on `127.0.0.1:18900`; no provider key in the shell.
