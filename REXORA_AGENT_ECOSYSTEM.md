# REXORA — Consolidated AI Agent Ecosystem Architecture

**Last Verified:** 2026-12-08  
**Control Plane:** T3 Code `0.1.14-nightly` (`http://127.0.0.1:3773`)  
**Free Model Gateway:** Our Free Model (`http://127.0.0.1:18900/v1`)

---

## 1. Unified Multi-Agent Hierarchy

1. **Governance Layer (Gravitas Core + GSD Core):**
   - `python .agents\skills\gravitas\scripts\doctor.py` enforces Core engineering rules (`gravitas_core_detected: true`).
   - `.planning/ROADMAP.md` & `.planning/STATE.md` track verified phase progress across Phases A–D.
2. **Primary Execution & Specialist Subagents (Antigravity):**
   - Main orchestrator executes scoped implementation, builds, and browser E2E verification.
   - Independent review via `code-reviewer` plugin subagent (CodeRabbit CLI review) and `research` subagent.
3. **Free Parallel Council + Local Coding CLI Layer:**
   - **T3 Code (`http://127.0.0.1:3773`)** provides the local GUI control plane connecting **OpenCode (`2.4.2`)** cleanly with **OFM (`http://127.0.0.1:18900/v1`)**.
   - **AI Council (`mcp-council/server.mjs` + `scripts/ai-council.mjs`)** queries multiple free models (`kilo-auto/free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-lightning:free`, plus headless OpenCode `ofm/kilo-auto/free`) in parallel without paid API spend.
4. **In-Product SaaS AI + MCP Layer:**
   - **Backend AI (`POST /api/v1/ai/assist` & `/api/v1/ai/free-agent`)** calls live OFM free models when configured while isolating tests deterministically.
   - **Rexora Product MCP (`POST /api/v1/mcp`)** exposes workspace-scoped RBAC-protected SaaS actions over JSON-RPC 2.0.
