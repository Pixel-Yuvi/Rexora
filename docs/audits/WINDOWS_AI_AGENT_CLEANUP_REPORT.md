# Windows 11 System-Wide AI Agent Cleanup Report

**Date:** 2026-12-27  
**Workspace:** `C:\Users\Yuvraj\Desktop\Project\Rexora`  
**Recovery Manifest:** [cleanup-manifest.json](file:///C:/Users/Yuvraj/.gemini/antigravity/brain/089d36f1-295a-40b0-b7ec-17e2dd902d71/scratch/cleanup-manifest.json)

> [!NOTE]
> **Recovery Checkpoint:** Process was not running elevated (`IsAdmin: False`), so `Checkpoint-Computer` was skipped. A non-secret JSON manifest of all uninstalled packages and removed directories was saved to the path above before deletion.

---

## 1. Executive Summary

- **VERIFIED FACT — Total disk space reclaimed (measured directories + uv tools + CC Switch app):** **~2,027.30 MB (~1.98 GB)**, plus the `Anthropic.Claude` MSIX package (`20.3155.1.0`).
  - `uv tool uninstall` (`aider-chat`, `headroom-ai`, `serena-agent`): **1,046.36 MB**
  - Removed leftover directories, stale skill copies, and caches: **921.81 MB**
  - `CC Switch` desktop app uninstall (`farion1231.CC-Switch` `4.0.61`): **59.13 MB**
  - `Claude` MSIX uninstall (`Anthropic.Claude` `20.3155.1.0`): uninstalled cleanly via `winget`
- **VERIFIED FACT — Approved tools intact:** Google Antigravity (`agy.exe 1.6.0` + desktop app + `stitch` plugin), OpenDesign (`v0.27.4` + `app-config.json` with `agentId: "opencode"` + Rexora project intact), Freebuff (`0.2.39` + desktop app), OpenCode (`v2.6.7` + active `.local\share\opencode` data), GitHub CLI (`gh 2.108.0`, logged in as `Pixel-Yuvi`).
- **VERIFIED FACT — Canonical skills intact:** `61` real skill directories in `C:\Users\Yuvraj\.agents\skills`, with all 5 directory junctions intact.
- **VERIFIED FACT — Retained MCP configs valid:** All 5 retained JSON configuration files parsed cleanly with zero syntax errors.
- **BLOCKED (minor, 0.01 MB):** `C:\ProgramData\Claude` returned `Access to the path is denied.` (requires Administrator elevation to remove).

---

## 2. Approved Agents & Tools Verified Post-Cleanup

| Tool | Status | Evidence |
|---|---|---|
| Google Antigravity | **VERIFIED FACT — OK** | `C:\Users\Yuvraj\.gemini\bin\agy.exe` → `1.6.0`; desktop app present; `stitch` plugin (`1.2.6`) present |
| Gemini CLI | **VERIFIED FACT — Not on PATH** | `gemini` executable was not present before or after cleanup; `C:\Users\Yuvraj\.gemini` preserved intact |
| OpenDesign | **VERIFIED FACT — OK** | `Open Design.exe` (`0.27.4`) present; `app-config.json` valid (`agentId: "opencode"`); Rexora project `43ddb523-246c-4d31-a060-96877fc905e8\index.html` intact |
| Freebuff | **VERIFIED FACT — OK** | `freebuff --version` → `0.2.39`; desktop app present |
| OpenCode | **VERIFIED FACT — OK** | `opencode --version` → `opencode v2.6.7`; `C:\Users\Yuvraj\.local\share\opencode` (`593.98 MB`) preserved |
| GitHub CLI | **VERIFIED FACT — OK** | `gh --version` → `2.108.0`; `gh auth status` → logged in to `github.com` account `Pixel-Yuvi` (keyring) |
| Ordinary Dev Tools | **VERIFIED FACT — OK** | `git 2.56.1.windows.2`, `node v26.12.1`, `npm 12.2.3`, `Python 3.15.3`, `uv 0.14.0` |

---

## 3. Unapproved Agents & Tools Uninstalled

| Package / Tool | Manager | Pre-Removal Size | Result |
|---|---|---|---|
| `Anthropic.Claude` (`20.3155.1.0`) | `winget` (MSIX) | MSIX package | **Successfully uninstalled** (confirmed absent) |
| `farion1231.CC-Switch` (`4.0.61`) | `winget` (MSI) | `59.13 MB` | **Successfully uninstalled** (confirmed absent) |
| `aider-chat` (`v0.86.2`) | `uv tool uninstall` | `489.44 MB` | **Uninstalled** (`aider`) |
| `headroom-ai` (`v0.46.0`) | `uv tool uninstall` | `464.59 MB` | **Uninstalled** (`headroom`, `headroom-cache-ttl`) |
| `serena-agent` (`v2.1.0`) | `uv tool uninstall` | `92.33 MB` | **Uninstalled** (`serena`, `serena-agent`, `serena-hooks`) |

`uv tool list` now reports: `No tools installed`.

---

## 4. Directories, Caches, Histories & Logs Removed

| Path | Size (MB) | Category | Status |
|---|---|---|---|
| `C:\Users\Yuvraj\.cc-switch` | `362.97` | Unapproved app data + **1,007 stale duplicate skills** | Removed |
| `C:\Users\Yuvraj\AppData\Roaming\rune-opencode.stable` | `265.72` | Unofficial OpenCode fork data | Removed |
| `C:\Users\Yuvraj\.cache\kilo` | `163.86` | Kilo Code cache | Removed |
| `C:\Users\Yuvraj\AppData\Local\Claude-Data` | `40.14` | Claude app data | Removed |
| `C:\Users\Yuvraj\AppData\Local\com.ccswitch.desktop` | `37.84` | CC Switch desktop cache | Removed |
| `C:\Users\Yuvraj\AppData\Roaming\t3code-v2` | `34.29` | t3code leftover data | Removed |
| `C:\Users\Yuvraj\AppData\Local\token-optimizer` | `14.99` | Removed Token Optimizer data/sessions | Removed |
| `C:\Users\Yuvraj\.local\share\omnirush` | `0.65` | OmniRush leftover data | Removed |
| `C:\Users\Yuvraj\AppData\Local\openbot-updater` | `0.51` | OpenBot updater leftover | Removed |
| `C:\Users\Yuvraj\AppData\Local\orca-updater` | `0.43` | Orca updater leftover | Removed |
| `C:\Users\Yuvraj\AppData\Local\@omnirushdesktop-updater` | `0.20` | OmniRush updater leftover | Removed |
| `C:\Users\Yuvraj\.copilot` | `0.12` | Copilot config (incl. obsolete MCP refs) | Removed |
| `C:\Users\Yuvraj\AppData\Local\Claude` | `0.06` | Claude local data | Removed |
| `C:\Users\Yuvraj\AppData\Local\rune-opencode.stable` | `0.01` | Unofficial OpenCode fork local data | Removed |
| `C:\Users\Yuvraj\.mcp-backups` | `0.01` | Obsolete MCP backup (2026-12-19) | Removed |
| `C:\Users\Yuvraj\AppData\Roaming\com.ccswitch.desktop` | `0.00` | CC Switch roaming dir | Removed |
| `C:\Users\Yuvraj\AppData\Local\Claude-3p` | `0.00` | Empty Claude leftover | Removed |
| `C:\Users\Yuvraj\.cache\claude` | `0.00` | Empty Claude cache | Removed |
| `C:\Users\Yuvraj\.cache\gsd` | `0.00` | Empty GSD cache | Removed |
| `C:\Users\Yuvraj\.cache\omnirush` | `0.00` | Empty OmniRush cache | Removed |
| `C:\Users\Yuvraj\AppData\Local\t3code-updater` | `0.00` | Empty t3code updater dir | Removed |
| `C:\Users\Yuvraj\AppData\Local\coderabbit` | `0.00` | CodeRabbit CLI leftover | Removed |
| `C:\Users\Yuvraj\AppData\Local\jcode` | `0.00` | jcode leftover | Removed |
| `C:\Users\Yuvraj\AppData\Local\cloud-code` | `0.00` | cloud-code leftover | Removed |
| `C:\Users\Yuvraj\AppData\Local\ms-playwright-mcp` | `0.00` | Empty Playwright MCP leftover | Removed |
| `C:\Users\Yuvraj\.adal` | `0.00` | Empty leftover | Removed |
| `C:\Users\Yuvraj\.minimax` | `0.00` | Empty leftover | Removed |
| `C:\ProgramData\Claude` | `0.01` | Claude ProgramData leftover | **BLOCKED** (`Access denied`; needs Admin) |

**Total removed from directories:** **`921.81 MB`**

---

## 5. Agent-Only Skills Removed vs. Shared Skills Preserved

- **Removed:** `1,007` stale, non-junction duplicate skill folders inside `C:\Users\Yuvraj\.cc-switch\skills` (removed with `.cc-switch`; confirmed `LinkType` was `null` before deletion).
- **Preserved:** **`61` canonical unique skills** in `C:\Users\Yuvraj\.agents\skills`.
- **All 5 junctions verified intact:**
  - `C:\Users\Yuvraj\.gemini\skills` → `C:\Users\Yuvraj\.agents\skills`
  - `C:\Users\Yuvraj\.gemini\config\skills` → `C:\Users\Yuvraj\.agents\skills`
  - `C:\Users\Yuvraj\.freebuff\skills` → `C:\Users\Yuvraj\.agents\skills`
  - `C:\Users\Yuvraj\.config\opencode\skills` → `C:\Users\Yuvraj\.agents\skills`
  - `C:\Users\Yuvraj\Desktop\Project\Rexora\.agents\skills` → `C:\Users\Yuvraj\.agents\skills`

---

## 6. MCP Configuration Entries Removed & Retained

- **Removed:** `C:\Users\Yuvraj\.copilot\mcp-config.json` (contained obsolete references to removed servers: `agent-browser`, `context-mode`, `engram`, `gsd`) and `C:\Users\Yuvraj\.mcp-backups`.
- **Retained (all verified valid JSON):**
  - `C:\Users\Yuvraj\.agents\mcp.json` (empty)
  - `C:\Users\Yuvraj\.gemini\antigravity\mcp_config.json` (empty)
  - `C:\Users\Yuvraj\.config\opencode\opencode.json` (empty `mcp`)
  - `C:\Users\Yuvraj\.freebuff\mcp.json` (empty `servers`)
  - `C:\Users\Yuvraj\.gemini\config\mcp_config.json` (`Roblox_Studio` — **retained**, see Section 7)

---

## 7. Uncertain / Ambiguous Items Retained Untouched (For Owner Review)

Per instructions, ambiguous or potentially user-wanted tools were **not** deleted:

| Item | Size | Why Retained |
|---|---|---|
| `Zed` (`ZedIndustries.Zed` `1.33.0` + MSIX `1.0.0.0`) | `~473.60 MB` | General code editor (also has AI features); confirm whether you still use it |
| `Roblox_Studio` MCP (`mcp_config.json` + running `StudioMCP.exe`) | active | `Roblox Studio for Yuvraj` is installed on this PC |
| `HyperFrames` (`AppData\Local\Programs\HyperFrames`) | `732.65 MB` | HeyGen video/creative editor; may be used for promo/media |
| `MotionCLI` (`AppData\Local\Programs\MotionCLI`, in Startup) | `94.11 MB` | Motion/video CLI tool |
| `com.leo.assistant` (`AppData\Local\com.leo.assistant`) | `65.41 MB` | Assistant WebView cache; confirm purpose before removing |
| `C:\Users\Yuvraj\.amr` | `17.75 MB` | Contains `opencode-cache` and `opencode-sessions`; kept to protect OpenCode data |
| `C:\Users\Yuvraj\.impeccable` | `26.92 MB` | Design tool/skill cache |
| `C:\Users\Yuvraj\AppData\Roaming\tellnova` | `10.17 MB` | Unknown app data |
| `C:\Users\Yuvraj\AppData\Roaming\llmfit` / `ZCode` / `reasonix` | `0.29 MB` | Small leftover folders; confirm before removing |
| `C:\Users\Yuvraj\.agent-browser` | `0.00 MB` | Used by Rexora's `npx -y agent-browser` QA rule |

---

## 8. Rexora & Project Integrity

- No Rexora source files, Git history, uncommitted changes, PHANTOM baseline tags, Supabase migrations, `.env*` files, `website-cloner`, or `promo/` files were modified or deleted.
- No secrets, API keys, or authentication tokens were printed or saved to this report.
