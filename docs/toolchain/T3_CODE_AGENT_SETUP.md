# REXORA — T3 Code Agent Setup Guide

**Last Verified:** 2026-12-08  
**T3 Code Binary:** `T3Tools.T3Code` Nightly `0.1.14-nightly.20261202.5611` (`C:\Users\Yuvraj\AppData\Local\Programs\t3code`)

---

## 1. Purpose & Architecture Role

**T3 Code** acts strictly as the **local control plane GUI** (`http://127.0.0.1:3773`) for coding agents — NOT as a source of free AI tokens. Free token routing is supplied by **Our Free Model (OFM)** (`http://127.0.0.1:18900/v1`) via OpenCode and the AI Council MCP.

---

## 2. Installed Agents & Providers Inside T3 Code

| Provider | Detected Version | T3 Code Status | Notes |
| :--- | :--- | :--- | :--- |
| **T3 Code App** | `0.1.14-nightly.20261202.5611` (MIT; `0.1.15` upgrade available via `winget`) | Running on `http://127.0.0.1:3773/` (HTTP `200`, `23591` bytes) | Existing installation reused cleanly (zero duplicate installs). |
| **OpenCode CLI** | `2.4.2` | `status: "ready"` (`540` models indexed in `C:\Users\Yuvraj\.t3\caches\opencode.json`) | Configured globally at `C:\Users\Yuvraj\.config\opencode\opencode.json` with `ofm` provider. |
| **Antigravity IDE** | `1.5.25` | `status: "warning"` (*Sign in with Google to use Antigravity*) | Requires user interactive Google sign-in inside Antigravity / T3 Code if invoked directly from T3 Code. |

---

## 3. Connected MCP & Multi-Agent Bridge

1. Global Antigravity MCP config (`C:\Users\Yuvraj\.gemini\antigravity\mcp_config.json`) exposes:
   - `gsd`: `@opengsd/gsd-core` (`gsd-mcp-server`)
   - `ai-council`: `node C:\Users\Yuvraj\.our-free-model\mcp-council\server.mjs` (`OFM_BASE_URL=http://127.0.0.1:18900/v1`)
2. Workspace CLI orchestrator (`scripts/ai-council.mjs`) fans out parallel queries across verified OFM free models plus optional `--opencode` headless verification via `ofm/kilo-auto/free`.
