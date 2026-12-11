# REXORA — Beichen Model Catalog

**Discovery Endpoint:** `GET https://api.beichenapi.com/v1/models` (`HTTP 200`)  
**Billing / Balance API Status:** `GET /v1/dashboard/billing/subscription`, `/v1/dashboard/billing/credit_grants`, and `/api/user/self` all returned `HTTP 404` (balance and per-token pricing are managed in the Beichen web dashboard at `https://beichenapi.com` rather than exposed via public API).

---

## Discovered Models (`2` Total)

| Model ID (API) | Council / OpenCode ID | `owned_by` | Observed Capabilities | Notes & Limitations |
| :--- | :--- | :--- | :--- | :--- |
| `deepseek-v4.1-flash` | `beichen/deepseek-v4.1-flash` | `openai` | Text generation, SSE streaming (`stream: true`), OpenAI function/tool calling (`tools`), reasoning tokens, `usage` reporting | Emits `reasoning_tokens` before text; tiny `max_tokens` (e.g. `24`) yields empty `content` (`''`). Use `max_tokens >= 512` in council/agent calls. |
| `deepseek-v4-pro` | `beichen/deepseek-v4-pro` | `openai` | Text generation, reasoning tokens, `usage` reporting (`cached_tokens` / `cache_creation_tokens` details) | Verified text generation (`BEICHEN_OK`); not separately probed for streaming/tool-calling to conserve quota. |
