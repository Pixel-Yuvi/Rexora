# REXORA — Our Free Model (OFM) Setup & Smoke Tests

**Endpoint:** `http://127.0.0.1:18900/v1`  
**Credential Handling:** Stored in Windows User environment (`OFM_API_KEY` present; never committed or logged).

---

## 1. Repaired Components

1. **Global MCP Server (`C:\Users\Yuvraj\.our-free-model\mcp-council\server.mjs`):** Fixed empty-completion handling & updated default panelists to live verified free models (`nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-lightning:free`, `kilo-auto/free`).
2. **Workspace AI Council (`scripts/ai-council.mjs`):** Synchronized panelists and `--opencode` flag using `ofm/kilo-auto/free`.
3. **Rexora Backend Integration (`server/src/services/aiAssistantService.ts`):** Opt-in live routing via `env.OFM_BASE_URL` + `env.OFM_API_KEY` for both `/api/v1/ai/free-agent` and `/api/v1/ai/assist` (workspace `brand_voice` aware), with clean deterministic fallback when offline or in unit tests.

---

## 2. Live Model Benchmark & Smoke Test Results (2026-12-08)

| Model ID | Direct OFM Probe | Observed Latency / Status |
| :--- | :--- | :--- |
| `kilo-auto/free` | **PASS** | `1457ms` (also `1423ms` in council run) |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | **PASS** | `1538ms` (also `3265ms` in council run) |
| `nvidia/nemotron-3.5-lightning:free` | **PASS** | `1969ms` (also `2945ms` in council run) |
| `openrouter/free` | **PASS** | `19307ms` |
| `deepseek-v4.1-flash-free` / `big-pickle` / `mimo-v2.6-flash-free` | **HTTP 429** | Upstream free-tier rate limit at test time |
| `combo:recommended-free` | **HTTP 502** | Upstream gateway error at test time |
| `gemma-4-31b-it:free` / `super-vl` / `nano-omni` / `muse-ember` / `flint` | **Timeout (>20s)** | Timed out under 20s probe ceiling |

### End-to-End Integration Checks (`Verified`)
- **OpenCode + OFM Tool Test:** `rc=0` in disposable temp directory (`REXORA_SMOKE_TEST_LINE`, `NEMOTRON_OPENCODE_OK`).
- **Council + OpenCode Run (`node scripts/ai-council.mjs --opencode "Reply strictly with: COUNCIL_PLUS_OPENCODE_OK"`):** `rc=0` across all 4 panelists (`nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-lightning:free`, `kilo-auto/free`, `opencode-cli ofm/kilo-auto/free`).
- **MCP Council Protocol Check:** `MCP_OFM_OK` returned cleanly via repaired stdio JSON-RPC.
