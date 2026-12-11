# REXORA — Beichen Provider Setup

**Provider Name:** `Beichen`  
**Base URL:** `https://api.beichenapi.com/v1`  
**Protocol:** OpenAI-compatible (`/v1/models`, `/v1/chat/completions`)  
**Credential Env Var:** `BEICHEN_API_KEY` (stored in Windows User Environment `HKCU\Environment`, never committed or logged)  
**Pricing Classification:** `paid_explicit_opt_in` (not labeled free; never used as an automatic fallback for free models)

---

## 1. Credential Storage

`BEICHEN_API_KEY` was stored securely in the Windows User environment via masked PowerShell input (`Read-Host -AsSecureString` -> `[Environment]::SetEnvironmentVariable("BEICHEN_API_KEY", ..., "User")`).

- No API key is stored in `scripts/ai-council.mjs`, `C:\Users\Yuvraj\.our-free-model\mcp-council\server.mjs`, `C:\Users\Yuvraj\.config\opencode\opencode.json`, or any `.env` file in the Rexora repository.
- Automated verification confirmed `key in file == False` across all three modified files.

---

## 2. Connected Integrations

### A. AI Council MCP (`C:\Users\Yuvraj\.our-free-model\mcp-council\server.mjs`)
- Added `resolveBeichenApiKey()` (reads `process.env.BEICHEN_API_KEY` or Windows `HKCU\Environment`), `fetchBeichenModels()`, and `callBeichenChat()`.
- `ofm_list_models` returns both OFM free models (reporting cleanly if `127.0.0.1:18900/v1` is offline) and Beichen models prefixed `beichen/` with `pricingTier: "paid_explicit_opt_in"`.
- `ofm_subagent` and `ai_council_parallel` route `beichen/<model>` explicitly to `https://api.beichenapi.com/v1/chat/completions` with `max_tokens >= 512` (required so reasoning-capable models do not exhaust `max_tokens` before emitting text).
- **Fallback Guardrail:** Free models never silently fall back to Beichen, and Beichen never silently falls back to third-party endpoints.

### B. Rexora AI Council CLI (`scripts/ai-council.mjs`)
- Default `npm run council` runs **only free models** (`nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-lightning:free`, `kilo-auto/free`).
- Passing `--beichen` explicitly adds `beichen/deepseek-v4.1-flash` (or `AI_COUNCIL_BEICHEN_MODEL`) as an opt-in panelist.

### C. OpenCode (`C:\Users\Yuvraj\.config\opencode\opencode.json`) & T3 Code
- Added `"beichen"` provider under `"providers"` using `@ai-sdk/openai-compatible`, `baseURL: "https://api.beichenapi.com/v1"`, and `"apiKey": "{env:BEICHEN_API_KEY}"`.
- **T3 Code:** Reads OpenCode (`v2.4.2`) providers automatically via its enabled `opencode` driver in `C:\Users\Yuvraj\.t3\userdata\settings.json`. Restarting or refreshing the OpenCode provider in T3 Code updates its cached model list (`C:\Users\Yuvraj\.t3\caches\opencode.json`) to expose `beichen/deepseek-v4.1-flash` and `beichen/deepseek-v4-pro`.
- **Antigravity:** Existing Antigravity model configuration was left untouched; Antigravity accesses Beichen explicitly via the `ai-council` MCP (`ofm_list_models`, `ofm_subagent`, `ai_council_parallel`).
