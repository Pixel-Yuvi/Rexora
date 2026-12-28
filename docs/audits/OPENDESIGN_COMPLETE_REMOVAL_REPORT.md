# Complete OpenDesign Removal Report — Windows 11

**Date:** 2026-12-27  
**Status:** **VERIFIED FACT — Completely Removed**  
**Total Storage Reclaimed:** **1,369.69 MB (~1.34 GB)**

---

## 1. Summary

OpenDesign (`Powerformer.OpenDesign 0.27.4`), all of its AppData/projects/databases/logs/backups, its dedicated `OpenCodeCompat` shim, shortcuts, and uninstall registry entry have been completely removed. Zero backups of OpenDesign data were retained.

All approved development tools, shared skills, dev utilities, `Rexora`, and `website-cloner` remain completely untouched and verified working.

---

## 2. Removed Application, Data, Shim & Integrations

| Item | Pre-Removal Size | Files | Removal Method | Post-Removal Check |
|---|---|---|---|---|
| `Open Design` (`Powerformer.OpenDesign` `0.27.4`) | `1,278.15 MB` | `22,576` | `winget uninstall --id Powerformer.OpenDesign --silent` + cleanup | `EXISTS=False`; `winget`: not found |
| `C:\Users\Yuvraj\AppData\Roaming\Open Design` (configs, backups, `app.sqlite`, projects incl. `compat-verify-5903b235`, runs, logs, cache) | `91.52 MB` | `434` | `Remove-Item -Recurse -Force` | `EXISTS=False` |
| `C:\Users\Yuvraj\AppData\Local\OpenCodeCompat` (`opencode-shim.mjs`, `opencode.cmd`, `shim.log`) | `0.02 MB` | `3` | `Remove-Item -Recurse -Force` | `EXISTS=False` |
| `C:\Users\Yuvraj\Desktop\Open Design.lnk` | — | `1` | Uninstaller | `EXISTS=False` |
| `C:\Users\Yuvraj\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Open Design.lnk` | — | `1` | Uninstaller | `EXISTS=False` |
| `HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Open Design-release-stable-win` | — | — | Uninstaller | Removed |

**Verified Total Reclaimed:** **`1,369.69 MB (~1.34 GB)`**

---

## 3. Additional Windows Checks (None Found)

Verified **zero** remaining OpenDesign entries in:
- Running processes (`Open Design`, `open-design`, `opendesign`, `vela`): `0`
- Startup registry (`HKCU`/`HKLM Run`): none
- Scheduled tasks: none
- Windows services: none
- User/Machine `PATH`: none
- User environment variables (`OPENDESIGN`, `OPEN_DESIGN`, `OPENCODE_BIN`): none
- Protocol handlers (`HKCU:\Software\Classes`): none
- Top-level `C:\Users\Yuvraj\Desktop\Project\Rexora`: no OpenDesign-owned files

No administrator elevation was required; zero exceptions remain.

---

## 4. Approved Tools & Environment Verified Post-Removal

| Tool | Version / Status | Verification |
|---|---|---|
| Google Antigravity (`agy`) | `1.6.0` | **VERIFIED FACT — OK** |
| Gemini CLI | `0.74.1` | **VERIFIED FACT — OK** |
| Freebuff CLI | `0.2.39` | **VERIFIED FACT — OK** |
| OpenCode CLI | `opencode v2.6.7` | **VERIFIED FACT — OK** (real `@opencode/cli` untouched) |
| GitHub CLI (`gh`) | `2.108.0` | **VERIFIED FACT — OK** (`Pixel-Yuvi`, keyring authenticated) |
| Shared skills | `61` unique dirs | **VERIFIED FACT — OK** (`C:\Users\Yuvraj\.agents\skills`) |
| Dev utilities | `git 2.56.1.windows.2`, `node v26.12.1`, `npm 12.2.3`, `Python 3.15.3`, `uv 0.14.0` | **VERIFIED FACT — OK** |
| `Rexora` repo & `website-cloner` | `main...origin/main [ahead 1]`; `website-cloner` exists | **VERIFIED FACT — Intact** (note: unrelated uncommitted edits in `Rexora` belong to other work and were preserved untouched) |
