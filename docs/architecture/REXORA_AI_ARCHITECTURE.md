# Rexora — AI Architecture & LangChain Decision

**Updated:** 2026-12-25  
**Decision Status:** **ACCEPTED — Direct Typed Provider Abstraction (NO LangChain / NO LangGraph for current phase)**

---

## 1. Strict Separation of Two AI Systems

| System | Purpose | Runtime Location | Dependencies |
| :--- | :--- | :--- | :--- |
| **A. Rexora Product AI** | Customer-facing copy drafting, platform adaptation, hook generation, transcript cleanup, chapter markers | `server/src/services/aiAssistantService.ts` (+ deterministic on-device `LeoiBot.tsx` helper) | Zero external AI framework packages; typed adapter + Zod validation + explicit opt-in provider env vars |
| **B. Development Agent Environment** | Engineering workflow orchestration | Antigravity, Freebuff, OpenCode (CLI), `~/.agents/skills` | Never bundled into `package.json`, `server/package.json`, or production runtime |

Development tools (skills, MCP configs, local model routers, CLI orchestrators) must **never** enter Rexora's production dependency graph.

---

## 2. Current Implementation Audit (`server/src/services/aiAssistantService.ts`)

Verified findings from reading `aiAssistantService.ts` (699 lines):
1. **Uncontracted external data egress (CRITICAL FIX REQUIRED):** `generateFreeAgentDraft()` lines 192-203 sent user prompts and `contextCaption` drafts directly to `https://api.kilo.ai/api/gateway/chat/completions` without authentication, API key, opt-in flag, or DPA whenever `NODE_ENV !== 'test'`.
2. **Fragile output parsing:** Raw `fetch()` + regex stripping of ```` ```json ```` fences + unchecked `JSON.parse()` with `as` type assertions instead of Zod runtime schema validation.
3. **Good existing controls to preserve:** Prompt-injection regex gate (`assertNoPromptInjection`), control-character output sanitization (`sanitizePlainTextOutput`), role-restricted paid opt-in (`BEICHEN_API_KEY` owner/admin only), request timeouts (`AbortSignal.timeout`), honest `provenance` field (`llm_live` vs `sandbox_heuristic` vs `deterministic_local`), and honest `translate_transcript` non-fabrication notice.

---

## 3. Framework Evaluation: LangChain vs. LangGraph vs. Direct Typed Adapter

| Criterion | LangChain JS | LangGraph JS | Direct Provider Adapter + Zod *(Chosen)* |
| :--- | :--- | :--- | :--- |
| **Current Rexora use cases** | Over-abstracted for single-turn copy/script transforms | Built for cyclic, stateful multi-agent graphs — no such product workflow exists yet | Exact fit for single-turn structured drafting, adaptation, and deterministic fallback |
| **Bundle / cold-start impact** | Heavy (`@langchain/*` dependency tree inflates serverless cold starts) | Heavy + requires persistent checkpoint store (Postgres/Redis) | **0 KB new dependencies** (`zod` is already installed in `server/`) |
| **Debuggability & security** | Deep wrapper stack hides exact HTTP payloads sent to external hosts | Good graph visualization, higher operational complexity | Single inspectable `fetch` boundary, explicit allowlist, exact prompt logging control |
| **Vendor lock-in** | Medium (abstraction churn across LangChain minor versions) | Medium-High (graph state schema coupling) | **Zero** — OpenAI-compatible interface swaps cleanly to Anthropic, Gemini, OpenAI, or self-hosted Ollama |
| **Testing** | Requires mock LLM runnables | Requires graph checkpoint fixtures | Standard Jest `fetch` mocks + Zod contract tests |
| **Token cost & latency** | Hidden chain/prompt overhead on small requests | Multi-node calls multiply latency/tokens | Single HTTP round-trip, strict `max_tokens` ceiling |

---

## 4. Final Decision

> **Decision: Use direct provider HTTP/SDK calls behind a small internal typed abstraction (`AiProviderAdapter`) with Zod runtime validation. DO NOT install LangChain or LangGraph.**

**Re-evaluation trigger (when LangGraph would be reconsidered):** Only when Rexora introduces a genuinely multi-step, resumable, human-in-the-loop product workflow (e.g., autonomous campaign research -> multi-draft -> brand-compliance check -> revision loop with durable checkpointing across hours/days).

---

## 5. Target Product AI System Diagram

```mermaid
flowchart LR
    UI["Content / Creative Studio"] --> Route["/api/v1/ai/* (Auth + Rate Limit + RBAC)"]
    Route --> Guard["Prompt-Injection & Length Guard"]
    Guard --> Router["Typed AI Provider Router"]
    Router -->|"Explicitly configured OFM_BASE_URL + OFM_API_KEY"| OFM["Opt-in OpenAI-Compatible Endpoint"]
    Router -->|"Owner/Admin + explicit BEICHEN_API_KEY"| Paid["Explicit Paid Provider"]
    Router -->|"No provider configured"| Local["Deterministic Local Transform (Honest Provenance)"]
    OFM --> Zod["Zod Schema Validator + Sanitizer"]
    Paid --> Zod
    Local --> Out["Typed Response w/ Provenance Badge"]
    Zod --> Out
```

---

## 6. Security & Privacy Boundaries

1. **Zero unauthenticated public endpoints:** `https://api.kilo.ai/...` is removed from `aiAssistantService.ts`.
2. **Untrusted input isolation:** Draft text is length-capped and wrapped as data with explicit anti-override instructions + `assertNoPromptInjection`.
3. **Paid provider guard:** Paid inference requires both explicit caller selection AND `owner`/`admin` role AND configured backend API key.
4. **Honest provenance:** Every response labels `provenance` / `providerUsed` honestly (`ofm_local_live`, `beichen_explicit`, `deterministic_local`, `sandbox_heuristic`). No fake AI translations or fabricated metrics.
5. **No secrets logged:** API keys stay exclusively in server environment variables; request/response logs never include Authorization headers or raw customer draft bodies.
