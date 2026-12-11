# REXORA — Our Free Model Integration Report

**Last Verified:** 2026-12-08  
**Integration Scope:** Global AI Council MCP + OpenCode CLI + Rexora Express Backend (`/api/v1/ai/*`)

---

## 1. Architecture Wiring

1. **Global Agent Tooling (`C:\Users\Yuvraj\.gemini\antigravity\mcp_config.json` & `C:\Users\Yuvraj\.config\opencode\opencode.json`):**
   - Antigravity accesses `ai-council` (`ofm_list_models`, `ofm_subagent`, `ai_council_parallel`, `opencode_subagent`) backed by `http://127.0.0.1:18900/v1`.
   - OpenCode `v2.4.2` connects to the `ofm` provider cleanly with `OFM_API_KEY` resolved from Windows User environment variables (zero secrets committed in config files or git).
2. **Backend Application Integration (`server/src/services/aiAssistantService.ts`):**
   - `POST /api/v1/ai/assist` loads the workspace's persistent `brand_voice` from `workspaceRepository.getSettings()` and routes live JSON adaptation requests through `nvidia/nemotron-3.5-lightning:free` when `OFM_BASE_URL` & `OFM_API_KEY` are configured in non-test environments, returning `provenance: 'llm_live'`.
   - `POST /api/v1/ai/free-agent` routes through `kilo-auto/free` / `nvidia/nemotron-3.5-lightning:free` with rate-limiting (`freeAiRateLimiter`) and deterministic offline fallback.

---

## 2. Security & Quota Controls

- `OFM_API_KEY` is never logged, returned in API payloads, or committed to the repository (`server/.env*` ignored cleanly in `.gitignore`).
- All tests under `NODE_ENV === 'test'` short-circuit external network calls cleanly so CI remains deterministic and offline-safe.
