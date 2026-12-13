# REXORA — Model Routing Guide

**Written:** 2026-12-13
**Machine record:** `ai/model-routing.json` (this page explains it; the file is the source of truth)
**Rule:** free is the default, paid needs an explicit opt-in, and a capability counts only when a probe record says `verified`.

---

## 1. What is enforced by code

`scripts/model-routing.mjs` returns a plan; it does not call a provider.

| Rule | Behaviour | Where |
| :-- | :-- | :-- |
| Free provider is the default | every task in `ai/model-routing.json` names a provider and a model | `route()` |
| Paid provider blocked | a task on a `billing: "paid"` provider throws `PAID_PROVIDER_BLOCKED` unless `allowPaid` is true | `route()` |
| No silent capability claim | a task that needs `tool_calling`, `coding`, `reasoning`, `streaming` or `long_context` fails when that capability is `unverified` on the chosen model | `route()` |
| No silent fallback to paid | the fallback field never names a paid provider; the block happens before any fallback is read | `route()` |
| Record stays honest | `doctor` refuses a paid provider without `optIn: true` and a task whose model the provider does not list | `doctor` |

Commands:

```bash
npm run models -- list                     # providers, models, capability states, tasks
npm run models -- doctor                   # consistency check, exit 1 on a problem
npm run models -- route implementation     # the plan for one task
npm run models -- route paid_deep_implementation              # blocked
npm run models -- route paid_deep_implementation --allow-paid # allowed, and the report must say so
```

MCP form: `model_route({ task, allowPaid })`.

---

## 2. Providers

| Provider | Billing | Status on 2026-12-13 | Base URL | Key |
| :-- | :-- | :-- | :-- | :-- |
| `ofm` (Our Free Model) | free | **offline** — `GET /v1/models` returned no connection (`http=000`) | `http://127.0.0.1:18900/v1` | `OFM_API_KEY`, **not set in this shell** |
| `opencode` | free | installed, not probed today | local CLI | `OFM_API_KEY` |
| `beichen` | **paid** | configured, not called today | `https://api.beichenapi.com/v1` | `BEICHEN_API_KEY`, **not set in this shell** |

Because no gateway answered and no key was present, **this pass made zero live model calls**. Every model line below is a probe record from 2026-12-08, not a result from today.

---

## 3. Capability catalogue

`verified` = a probe observed it. `unverified` = nobody measured it. Nothing is guessed from a model name.

| Provider / model | text | streaming | tool calling | coding | reasoning | long context | Probe |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `ofm` / `kilo-auto/free` | verified | unverified | unverified | unverified | unverified | unverified | completion, 1457 ms |
| `ofm` / `nvidia/nemotron-3-ultra-550b-a55b:free` | verified | unverified | unverified | unverified | unverified | unverified | completion, 1538 ms |
| `ofm` / `nvidia/nemotron-3.5-lightning:free` | verified | unverified | unverified | unverified | unverified | unverified | completion, 1969 ms |
| `ofm` / `openrouter/free` | verified | unverified | unverified | unverified | unverified | unverified | completion, 19307 ms (slow) |
| `ofm` / `deepseek-v4.1-flash-free` | unverified | — | — | — | — | — | HTTP 429 free-tier limit |
| `ofm` / `big-pickle`, `mimo-v2.6-flash-free` | unverified | — | — | — | — | — | HTTP 429 |
| `opencode` / `ofm/kilo-auto/free` | verified | unverified | unverified | unverified | unverified | unverified | `COUNCIL_PLUS_OPENCODE_OK` |
| `beichen` / `deepseek-v4.1-flash` (paid) | verified | verified | **verified** | unverified | unverified | unverified | completion, SSE stream, tool call |
| `beichen` / `deepseek-v4-pro` (paid) | verified | unverified | unverified | unverified | unverified | unverified | completion |

Context length is not listed anywhere because no probe measured it. A model page is not a probe.

---

## 4. Task table

| Task | Provider / model | Needs | Note |
| :-- | :-- | :-- | :-- |
| `quick_edit` | ofm / `kilo-auto/free` | text | small advice; the IDE agent makes the change |
| `implementation` | ofm / `kilo-auto/free` | text | coding quality is unmeasured; verify with typecheck, lint and tests |
| `docs_draft` | ofm / `nemotron-3.5-lightning:free` | text | draft only; check every claim against the repository |
| `review_second_opinion` | ofm / `nemotron-3-ultra-550b-a55b:free` | text | not a replacement for the factory gate |
| `bulk_summarise` | ofm / `openrouter/free` | text | about 19 s per reply |
| `opencode_edit` | opencode / `ofm/kilo-auto/free` | text | can edit files; give it a worktree |
| `paid_deep_implementation` | beichen / `deepseek-v4.1-flash` | tool_calling | **paid**, opt-in only |

---

## 5. How to verify a capability (then record it)

1. Start the gateway (Our Free Model on `127.0.0.1:18900`, or use Beichen with its key set).
2. Send a probe that fails without the capability. For tool calling, send one tool definition and a question that needs it; the reply must contain a tool call.
3. Record the date, the exact model id and the observed result in `ai/model-routing.json` under that model's `capabilities` and `observed`.
4. Run `npm run models -- doctor` and `npm run ai-os:verify`.

Do not change `unverified` to `verified` because a model README says it works.

---

## 6. Assignment policy

| Need | Use |
| :-- | :-- |
| Small edit advice, fast | `quick_edit` (free) |
| Implementation advice | `implementation` (free), then the checks decide |
| Architecture reasoning | no model has a verified reasoning capability, so the CTO role works from the decision log and the code, and records its reasoning in `planning/DECISION_LOG.md` |
| Independent review | the factory gate (real commands) plus `review_second_opinion` when a gateway is up |
| Private or sensitive text | no external provider; use the local index and direct reading. Never send a `.env`, a token or customer text to a gateway |
| Paid, deep work | only after the owner says yes; note the opt-in in the handoff and the report |

---

## 7. Known limits

1. The capability table is thin because the free gateway was offline. Most entries say `unverified`, and the router refuses tasks that need those capabilities.
2. Latency figures are from 2026-12-08 and are not a today measurement.
3. The routing record does not know about rate limits or quota. A 429 is a runtime failure, not a routing decision.
