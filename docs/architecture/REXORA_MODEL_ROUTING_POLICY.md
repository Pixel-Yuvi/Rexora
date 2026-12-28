# Rexora — Intelligent 4-Tier Model Routing & Privacy Policy

**Updated:** 2026-12-27  
**Registry:** [model-registry.json](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/config/ai/model-registry.json)  
**Router CLI:** [intelligent-model-router.mjs](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/scripts/intelligent-model-router.mjs)  
**Legacy Compatibility Preserved:** [model-routing.json](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/ai/model-routing.json) & [model-routing.mjs](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/scripts/model-routing.mjs) remain intact (`npm run ai-os:verify` continues `16 pass, 0 fail`).

---

## 1. Native Runtime vs. External CLI Bounded Wrapper

Keep these two control planes cleanly separated:

| Control Plane | Mechanism | Scope |
| :--- | :--- | :--- |
| **Native Antigravity / Swarm Model Control** | Antigravity picker (`agy.exe`) and swarm coordinator `swarm{action:"model"}` / `swarm{action:"add", model}` | Live IDE & swarm worker turns running on native Google Antigravity models (`gemini-4-hydrogen-*`, `gemini-helium-*`, `gemini-pro-orchestrator`). |
| **External CLI Bounded Wrapper (`scripts/intelligent-model-router.mjs`)** | Deterministic registry validation, confidentiality firewall, bounded retry/timeout policy (`registry`, `route`, `simulate-failover`, `audit`) | Repository-level automation, external CLI dispatch wrappers, and automated verification tests. Never replaces native `swarm` controls. |

---

## 2. Discovered Model Inventory (`VERIFIED FACT`, 2026-12-27)

### A. Live `agy.exe models` Output (`102` total entries)
- **9 Native Google Antigravity Models (`available: true`, confidential-safe):**
  - `gemini-4-hydrogen-low`, `gemini-4-hydrogen-medium`, `gemini-4-hydrogen-high`, `gemini-4-hydrogen-xhigh`
  - `gemini-helium-low`, `gemini-helium-medium`, `gemini-helium-high`, `gemini-helium-xhigh`
  - `gemini-pro-orchestrator`
- **8 FreeAI BYOM Models (`public` non-confidential only):**
  - `byom/cheaperinference-glyph-cluster`: **PASS** (`1,884 ms` JSON, `2,750 ms` tool, `2,123 ms` stream, `agy.exe` `plan`/`read_file`/`accept-edits` `EXIT 0`).
  - `byom/auto-chat:free`: **PASS** (`1,958 ms` JSON, `3,704 ms` tool, `1,371 ms` stream; resolves to `nemotron-3.5-lightning-free`).
  - `byom/auto-coding:free`: **PASS (slow tools)** (`2,297 ms` JSON, `8,770 ms` tool, `agy read_file` `EXIT 0`).
  - `byom/auto-reasoning:free`: **PARTIAL** (`1,625 ms` JSON, `4,939 ms` tool; hidden reasoning tokens).
  - `byom/cheaperinference-nemotron-3.5-lightning-free`: **EXCLUDED** (silently aliased to `beam-contributor`).
  - `byom/cheaperinference-beam-contributor`: **EXCLUDED** (`agy.exe` turn-2 `HTTP 400 INVALID_ARGUMENT`, `EXIT 3`).
  - `byom/cheaperinference-flint-v1.1`: **UNAVAILABLE/SLOW** (`4,673 ms`, untested in `agy`).
  - `byom/cheaperinference-toolcall`: **EXCLUDED** (`HTTP 400` on streaming and non-tool calls).
- **85 FreeLLMAPI BYOM Models (`byom/auto` … `byom/wicked-stuff-26b-a4b-v3.0-final`):**
  - **ALL 85 marked `available: false`** (`offline_127.0.0.1:31415` — FreeLLMAPI Desktop is not running; historical logs also showed misleading `claude-*-4-5` aliases and keyless `aihorde` exposure).

### B. Tested OpenCode CLI Models (`2026-12-27` — All Marked Unavailable)
| Model ID | Observed Result | Status |
| :--- | :--- | :--- |
| `opencode/big-pickle` | `15,007 ms ETIMEDOUT` | `available: false` |
| `nvidia/nvidia/nemotron-3.5-lightning-30b-a3b` | `15,004 ms ETIMEDOUT` | `available: false` |
| `nvidia/z-ai/glm-5.3-flash` | `30s+` hung / cancelled | `available: false` |
| `opencode/deepseek-v4.1-flash-free` | Historical `HTTP 429` rate limit | `available: false` |

### C. Legacy `ai/model-routing.json` Entries (`2026-12-13`)
- **7 OFM models** (`ofm/kilo-auto/free`, etc.): `available: false` (`127.0.0.1:18900` offline since 2026-12-13).
- **2 Beichen models** (`beichen/deepseek-v4.1-flash`, `beichen/deepseek-v4-pro`): `billing: "paid"`, `optInRequired: true`, blocked unless `--allow-paid`.

---

## 3. 4-Tier Classification

| Tier | Purpose | Native (Confidential-Safe) | Non-Confidential (`public` only) | Timeout |
| :--- | :--- | :--- | :--- | :---: |
| **`tier_1_fast`** | Low-latency lookups, docs, formatting | `gemini-4-hydrogen-low`, `gemini-helium-low` | `byom/auto-chat:free`, `byom/cheaperinference-glyph-cluster` | `25,000 ms` |
| **`tier_2_coding_tools`** | Multi-turn tool execution & implementation | `gemini-4-hydrogen-high`, `gemini-helium-high`, `gemini-4-hydrogen-medium`, `gemini-helium-medium` | `byom/cheaperinference-glyph-cluster` | `25,000 ms` |
| **`tier_3_reasoning`** | Architecture, security, complex debugging | `gemini-4-hydrogen-xhigh`, `gemini-helium-xhigh`, `gemini-pro-orchestrator` | None | `45,000 ms` |
| **`tier_4_heavy_architecture_audit`** | Multi-module audits & independent review | `gemini-helium-xhigh`, `gemini-4-hydrogen-xhigh` (cross-family split) | None | `45,000 ms` |

**Cross-Family Reviewer Split (`tier_4_heavy_architecture_audit`):**
- Implementation authored on `hydrogen` → independent review prefers `gemini-helium-xhigh`.
- Implementation authored on `helium` → independent review prefers `gemini-4-hydrogen-xhigh`.

---

## 4. Privacy Firewall (Hard Enforcement)

1. **`confidential` and `internal` tasks** (private Rexora `src/`, `server/`, `.env*`, OAuth tokens, security audits, customer data):
   - **ONLY** native Google Antigravity (`provider: "antigravity"`) models are eligible.
   - `byom/*`, `opencode/*`, `ofm/*`, `nvidia/*`, `beichen/*`, and `aihorde` are **strictly blocked** (`PRIVACY_FIREWALL_BLOCKED`).
2. **`public` tasks** (disposable prototypes, generic formatting, non-sensitive public docs):
   - Native Antigravity models remain eligible; verified reachable FreeAI models (`byom/cheaperinference-glyph-cluster`, `byom/auto-chat:free`) may serve as public-only fallbacks.
   - Offline FreeLLMAPI (`:31415`), unhealthy OpenCode (`ETIMEDOUT`/hung), and broken FreeAI (`beam-contributor`, `toolcall`) remain permanently excluded.

---

## 5. Bounded Failover & Supervisor Rules

- **Turn timeout:** `25,000 ms` (`tier_1_fast`, `tier_2_coding_tools`) or `45,000 ms` (`tier_3_reasoning`, `tier_4_heavy_architecture_audit`).
- **Max fallback attempts:** `2` (at most 1 primary + 2 healthy fallback models = 3 attempts total; never retries the same failed model).
- **Rate-limit storm circuit breaker:** `2` consecutive `429` / `RESOURCE_EXHAUSTED` failures abort immediately with `RATE_LIMIT_STORM` instead of burning quota in a retry loop.
- **Loud exhaustion:** If all candidates fail or no eligible model exists, throw `FAILOVER_EXHAUSTED` / `NO_ELIGIBLE_MODELS` with the structured attempt trace.
