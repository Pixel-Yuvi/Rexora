# REXORA — Beichen Integration Test Report

**Date:** 2026-12-09  
**Endpoint:** `https://api.beichenapi.com/v1`  
**Security:** `BEICHEN_API_KEY` read solely from Windows User environment (`HKCU\Environment`); verified `0` secret occurrences in repo and config files.

---

## 1. Direct API Verification

| Check | Target | HTTP Status | Latency | Observed Result |
|---|---|---:|---:|---|
| Model Discovery | `GET /v1/models` | `200` | — | Returned 2 models: `deepseek-v4.1-flash`, `deepseek-v4-pro` |
| Billing / Balance Endpoints | `/v1/dashboard/billing/*`, `/api/user/self` | `404` | — | Not exposed via API; check balance/pricing on Beichen dashboard |
| Text + Usage (`max_tokens: 24`) | `deepseek-v4.1-flash` | `200` | `6080ms` | `content: ''`, `usage`: 38 prompt + 24 reasoning = 62 total tokens |
| Text + Usage (`max_tokens: 24`) | `deepseek-v4-pro` | `200` | `6380ms` | `content: 'BEICHEN_OK'`, `usage`: 38 prompt + 23 completion (18 reasoning) = 61 total |
| Streaming (`stream: true`) | `deepseek-v4.1-flash` | `200` | `4186ms` | 10 SSE `data:` chunks ending with `data: [DONE]` |
| Tool Calling (`tools`) | `deepseek-v4.1-flash` | `200` | `5257ms` | Returned valid `tool_calls` (`ping`, args `{"msg": "ok"}`) |
| Error Handling | `nonexistent-beichen-model` | `404` | `3260ms` | Clean JSON error: `model_not_found` (`invalid_request_error`) |

---

## 2. End-to-End Agent & Council Verification

| Integration Path | Command / Tool | Outcome | Latency / Output |
|---|---|---|---|
| **AI Council MCP (`ofm_list_models`)** | `node C:\Users\<user>\.our-free-model\mcp-council\server.mjs` | **PASS** (`rc=0`) | Listed both `beichen/*` models (`paid_explicit_opt_in`) & handled offline OFM (`127.0.0.1:18900`) cleanly |
| **AI Council MCP (`ofm_subagent`)** | `beichen/deepseek-v4.1-flash` (`maxTokens: 512`) | **PASS** (`rc=0`) | `4395ms`, `content: "MCP_BEICHEN_FLASH_OK"`, `usage`: 109 total tokens |
| **AI Council CLI (`--beichen`)** | `node scripts/ai-council.mjs --beichen ...` | **PASS** (`rc=0`, 4/4 panelists) | Free panelists (`nemotron-3-ultra`, `nemotron-3.5-lightning`, `kilo-auto/free`) + `beichen/deepseek-v4.1-flash` (`6714ms`) all responded |
| **OpenCode CLI (temp workspace)** | `opencode-cli.exe run --standalone --model beichen/deepseek-v4.1-flash` | **PASS** (`rc=0`) | `14848ms`, output: `OPENCODE_BEICHEN_OK` (`> build · deepseek-v4.1-flash`) |
| **T3 Code (`opencode` driver)** | Configured via OpenCode `opencode.json` | **READY (Cache Refresh Needed)** | OpenCode `v2.4.2` is enabled in T3 Code; reopen/refresh OpenCode provider in T3 Code UI to update `.t3\caches\opencode.json` |

---

## 3. Compatibility & Pricing Notes

1. **Reasoning Token Budget:** Both discovered Beichen models emit reasoning tokens. Low `max_tokens` limits (`< 128`) can result in empty `content` on `deepseek-v4.1-flash`. Our AI Council MCP and CLI enforce `max_tokens >= 512` for Beichen calls.
2. **Our Free Model Desktop (`127.0.0.1:18900`):** Was not running during this test (`fetch failed` handled gracefully); free council panelists fell back to `api.kilo.ai` while Beichen ran explicitly only when requested.
3. **No Silent Paid Usage:** Default `npm run council` and free `ofm_*` calls never fall back to Beichen. Monitor your Beichen dashboard balance before running high-volume workloads.
