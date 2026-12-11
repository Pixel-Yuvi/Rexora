# REXORA — MCP Servers, Plugins & Browser Automation Report

**Audit Date:** 2026-12-08  
**Classification Standard:** Strict separation between *Not available*, *Available but not configured*, *Configured but unauthenticated*, *Authenticated*, *Successfully callable*, and *Actually used in Rexora*.

---

## 1. MCP Integrations Live Verification Matrix

| MCP Server | Category | Observed Connection & Auth State | Directly Tested Call (Today) | Used in Rexora? | Current Status (Sec 5) | Remaining Action |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **`gsd`** | Planning / State (`@opengsd/gsd-core`) | **Authenticated & Successfully Callable** | `gsd_read_state(".planning/STATE.md")` succeeded (`rc=0`) | Yes (state & roadmap tracking) | **VERIFIED AND WORKING** | Keep `.planning/ROADMAP.md` & `STATE.md` synced |
| **`supabase_mcp`** | Database / Schema Inspection | **Authenticated & Successfully Callable** | `list_projects()` returned `kndyzyvzsflqywygqgep` (`rexora`, `ap-south-1`, `ACTIVE_HEALTHY`, Postgres `17.12`) | Yes (read-only audit of migrations `001`–`007` & empty `storage.buckets`) | **VERIFIED AND WORKING** | Require explicit user authorization before running `apply_migration` (`008`/`009`) |
| **`netlify_netlify`** | Hosting & Deploy Telemetry | **Authenticated & Successfully Callable** | `get-user` returned `Yuvraj Verma` (`CoderBuddy-ops`) | Yes (site `rexora-app` & deploy telemetry) | **VERIFIED AND WORKING** | Do not trigger deploy until user authorizes release |
| **`figma_figma`** | Design-to-Code | **Authenticated & Successfully Callable** | `whoami()` returned `Yuvraj Verma`, `code_layers_enabled: true` | **No** (screenshots came from `design/references/` & `evidence/`) | **AVAILABLE — NOT USED** | Use `get_design_context` if importing new Figma frames |
| **`ai-council`** | Multi-Model Free Counsel (`server.mjs`) | **Available & Successfully Callable** (`27` models on `127.0.0.1:18900`) | `ofm_list_models()` (`27` models) + repaired stdio JSON-RPC `ofm_subagent` returned `MCP_OFM_OK` (`984ms`) | Yes (security checklist & review counseling) | **VERIFIED AND WORKING** | Restart Antigravity MCP host so running desktop process reloads fixed `server.mjs` |
| **`context7_context7`** | Library Docs MCP | **Available on Disk — Tools Disabled in Session** | Calling `resolve-library-id` returned `tool resolve-library-id is not enabled` | No | **CONFIGURED — NOT AUTHENTICATED** / Disabled | Enable `context7_context7` tools in Antigravity Plugin Manager if live doc lookups needed |
| **`gemini-api_gemini-api-docs`** | Gemini SDK Docs MCP | **Available on Disk — Tools Disabled in Session** | Calling `gemini_search_docs` returned `tool gemini_search_docs is not enabled` | No | **AVAILABLE — NOT USED** *(tools disabled)* | Optional for Gemini features; not needed for Rexora core |
| **`firebase-mcp-server`** | Firebase / Dev Knowledge | Available in `<mcp_servers>` | Not probed (`firebase` not in Rexora stack) | No | **NOT APPLICABLE** | Ignore (`rexora` uses Supabase, not Firebase) |
| **`dart-mcp-server` / `flutter_dart-mcp-server`** | Mobile Dart/Flutter | Available in `<mcp_servers>` | Not probed | No | **NOT APPLICABLE** | Ignore (Rexora mobile blueprint uses React Native / Expo) |
| **`rexora-engineering_github-readonly`** | GitHub Repository MCP | **Configured — Unauthenticated** (`${GITHUB_TOKEN}` unset; `gh auth status` = not logged in) | Historical `Bad credentials`; `gh auth status` `rc=1` | No | **CONFIGURED — NOT AUTHENTICATED** | Set `GITHUB_TOKEN` / run `gh auth login` |
| **`vercel-plugin_vercel`** | Vercel Hosting MCP | **Configured — Unauthenticated** (`list_plugin_accounts`: waiting on sign-in) | Checked via `list_plugin_accounts` | No | **NOT APPLICABLE** *(Rexora hosts on Netlify)* | Do not connect unless switching away from Netlify |

---

## 2. Installed Antigravity Plugins (`20` Global + `1` Project-Local)

Inspecting `C:\Users\Yuvraj\.gemini\config\plugins\` and `.agents\plugins\`:

| Plugin Category | Installed Plugins | Relevance to Rexora | Auth / Health Status | Action Needed |
| :--- | :--- | :--- | :--- | :--- |
| **Core Workflow & Review** | `rexora-engineering` (local & global), `coderabbit`, `ponytail` | **High** (Governance, CodeRabbit review personas, minimal-diff rules) | Active & used | Sync minor line-ending drift; authenticate GitHub token if using `github-readonly` |
| **Infra & Platform** | `supabase`, `netlify`, `chrome-devtools-plugin`, `context7`, `figma`, `modern-web-guidance-plugin` | **High** (DB, deploy, frontend audit, design systems) | `supabase`, `netlify`, `figma` authenticated; `context7` tools disabled | Re-enable `context7` tools if desired |
| **Non-Applicable / Personal Productivity** | `gcalendar`, `gdocs`, `gdrive`, `gsheets`, `gslides`, `firebase`, `flutter`, `android-cli-plugin`, `gemini-api`, `google-antigravity-sdk`, `vercel-plugin` | **Low / Optional** for Rexora SaaS dev | Google Workspace 5 plugins & `vercel-plugin` **not connected** (`list_plugin_accounts`) | Keep unconnected unless integrating Google Drive media import later |
| **Superpowers (via `plugins.json`)** | `~/Desktop/Project/Rexora/reference-downloads/superpowers` | **Medium/High** (TDD, systematic debugging, verification) | Registered via `plugins.json` | Ready for engineering workflows |

---

## 3. Browser Automation & Visual Verification Status

| Requested item | Requested purpose | Installed/configured? | Actually used? | Evidence | Current status | Remaining action |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Antigravity `browser` Subagent** | Live authenticated walkthroughs, visual checks & OAuth UI verification | Yes | Yes | 8 browser subagent runs (`browser_evidence/*/final_step_*.png`) | **VERIFIED AND WORKING** | None |
| **Playwright (`@playwright/test@1.65.0`) + Local Chrome** | Headless E2E (`e2e/*.spec.ts`), visual PNG captures, console audit, mobile responsive tests | Yes (`npx playwright --version` -> `1.65.0`) | Yes | Latest run (`task-9248`): `50 passed, 6 failed, 2 skipped (6.3m)` | **PARTIALLY IMPLEMENTED** | Fix the 6 failing E2E assertions in `phase-b-vertical-slice`, `phase-c-modules`, and `visual-quality` (`01-dark`/`02-light` timeout) |
| **Visual Regression Screenshots** | Reference parity (`1440×900` desktop & `390×844` mobile) | Yes | Yes | `design/screenshots/playwright/*.png` + `e2e/visual-quality.spec.ts` | **PARTIALLY IMPLEMENTED** | Diagnose `/` timeout on `visual-quality.spec.ts` (`networkidle` / animation wait) |
| **Browser Console & Security Header Checks** | Zero console errors & CSP/`X-Frame-Options` check | Yes | Yes | `e2e/security-headers.spec.ts` passed cleanly; `phase-b` caught real `401` console noise | **VERIFIED AND WORKING** | Fix route mocks & auth probe edge cases causing `401` noise |
