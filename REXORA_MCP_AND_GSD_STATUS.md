# REXORA — MCP and GSD Status

**Date:** 2026-12-14
**Method:** every server was started as a real stdio process and asked for its tool list. No claim here comes from a config file alone.

---

## 1. Result

| Server          | Where it is configured                                                                                                                                        | Probe result                             | State       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `rag`           | project and machine configs (15 files, audited by `npm run rag:verify`)                                                                                       | `rexora-ai-os 2.0.0`, 24 tools, 116 ms   | **works**   |
| `agent-browser` | project and machine configs                                                                                                                                   | `agent-browser 0.45.0`, 33 tools, 74 ms  | **works**   |
| `gsd`           | `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json`, `~/.freebuff/mcp.json`, `~/.config/opencode/opencode.json` | `gsd-core 1.25.0`, 3 tools, 1206–1944 ms | **works**   |
| `ai-council`    | project and machine configs                                                                                                                                   | cannot start                             | **BLOCKED** |
| `headroom`      | `~/.agents/mcp.json`                                                                                                                                          | cannot start                             | **BLOCKED** |

Probe commands:

```bash
npm run mcp:probe                         # rag, gsd, agent-browser, headroom
node scripts/mcp-probe.mjs gsd --schemas  # tool list and input schemas
```

---

## 2. Why the local servers did not work

### `ai-council` — the program is not on this machine

Every config held this argument:

```
C:\Users\<user>\.our-free-model\mcp-council\server.mjs
```

Two faults in one line. The folder name is a literal `<user>` placeholder, and `~/.our-free-model` does not exist on disk (`find` over the home folder found no `mcp-council` folder). `127.0.0.1:18900/v1/models` also refused a connection (`curl` exit 7, code `000`), so Our Free Model is not running.

**Fixed:** the placeholder now names the real profile in all 7 configs that held it.
**BLOCKED:** the server cannot start until `~/.our-free-model/mcp-council/server.mjs` exists. Install Our Free Model, or remove the `ai-council` entry.

### `headroom` — the binary is not on this machine

`~/.agents/mcp.json` points at `C:\Users\Yuvraj\.local\bin\headroom.EXE`. That file does not exist. `find` over `~/.local`, the npm global folder and `~/Tools` found no `headroom` binary.

**BLOCKED:** install the program, or remove the `headroom` entry from `~/.agents/mcp.json`.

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

## 4. Version drift in GSD itself

| Component                                                     | Version |
| ------------------------------------------------------------- | ------- |
| Installed project core (`.agents/gsd-core/VERSION`)           | 1.20.1  |
| Core started by the MCP entry (`npx -y -p @opengsd/gsd-core`) | 1.25.0  |

The MCP server runs a newer core than the files inside the repository. Both work, but the command families and state format come from 1.25.0 while the project's skill and agent files come from 1.20.1. `UNVERIFIED`: whether 1.25.0 reads every 1.20.1 skill without a mismatch. Pinning the entry to a version (`@opengsd/gsd-core@1.20.1`) removes the drift if you want one version.

---

## 5. Files changed

- `scripts/mcp-probe.mjs` — start a stdio server, handshake, list tools, optionally call one.
- `scripts/gsd-mcp-run.mjs` — run several GSD MCP calls in one session; also writes a `.planning` file from a local file.
- `scripts/mcp-config-fix.mjs` — replace the `<user>` placeholder and add the `gsd` entry; dry run by default.
- `ai/mcp-config-fix.json` — the record of the 8 placeholder fixes and 5 server additions.
- `.planning/STATE.md` — new dated section, written through the GSD MCP.
- `package.json` — `mcp:probe`, `mcp:fix`, `gsd:mcp`.

Every edited config was re-parsed as JSON afterwards, and these all passed:

```
npm run rag:verify   -> 18 pass, 0 fail, 0 skip
npm run ai-os:verify -> 32 pass, 0 fail
```

---

## 6. What is not verified

- `UNVERIFIED`: that each agent application shows the new `gsd` server. A config change needs an application restart. Only a fresh process can prove a client picked it up.
- `UNVERIFIED`: any tool call to `ai-council` or `headroom`. Both programs are absent, so neither was started.
- `BLOCKED`: Our Free Model on `127.0.0.1:18900`; no provider key in the shell.
