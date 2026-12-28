# AGY-BYOM Model Quality & Security Audit — Rexora Development Environment

**Date:** 2026-12-27  
**Environment:** Windows 11 · `agy-byom v1.5.13` · Antigravity Hub `2.43.1` · `agy.exe 1.6.0` · FreeAI `0.1.4` · FreeLLMAPI `0.16.87`  
**Scope:** Strictly read-only audit + synthetic non-sensitive probes + disposable temp workspace tests. **Zero private Rexora source code was sent to any free provider, zero credentials are printed, and zero Rexora source files were modified.**

---

## 1. Executive Summary

- **VERIFIED FACT — Loopback isolation is clean:** `agy-byom.exe` (`PID 7228`) binds strictly to `127.0.0.1:24180`; LAN probe to `http://10.128.244.24:24180/v1/models` returned `CONN_FAIL`. Zero Windows Firewall rules expose ports `24180` or `31415`.
- **VERIFIED FACT — Critical dependency:** **FreeLLMAPI (`127.0.0.1:31415`) is currently NOT running** (`connectex: connection refused`), so **85 of the 93 configured models (91%) are currently unavailable**.
- **VERIFIED FACT — Security finding (plaintext vault):** `C:\Users\Yuvraj\AppData\Roaming\agy-byom\config.json` stores both `freeai` (`len=36`) and `freellmapi` (`len=59`) API keys in **plaintext JSON** (not OS keyring / DPAPI). NTFS ACLs properly restrict access to `NT AUTHORITY\SYSTEM`, `BUILTIN\Administrators`, and `DESKTOP-MN35E0B\Yuvraj`.
- **VERIFIED FACT — Global env redirect:** Four User environment variables (`CLOUD_CODE_URL`, `GOOGLE_GEMINI_BASE_URL`, `AICODE_ENDPOINT_URL`, `AGY_BYOM_USER_ENV`) point to `http://127.0.0.1:24180` (`GEMINI_API_KEY` set, `len=14`).
- **VERIFIED FACT — Only 1 of 8 FreeAI models passed full multi-turn `agy.exe` agent testing cleanly:** **`cheaperinference/glyph-cluster`** (`plan`, `read_file`, `accept-edits` write all `EXIT=0`). **`cheaperinference/beam-contributor`** passed raw single-turn probes but **failed turn 2 inside `agy.exe`** with `HTTP 400 INVALID_ARGUMENT` after executing tools.
- **VERIFIED FACT — Silent model aliasing & privacy risk:**
  - FreeLLMAPI's `freeapi.log` shows `req=claude-opus-4-5` routed to `ovh - Qwen3.8-27B` and `req=claude-sonnet-4-5` fell back from `kilo - nvidia/nemotron-3-ultra-550b-a55b:free` (`404`) to `ovh - Qwen3.5-397B-A17B`. **These are NOT Anthropic Claude models.**
  - FreeAI's `auto/*` aliases all resolved to `nemotron-3.5-lightning-free`; `cheaperinference/nemotron-3.5-lightning-free` resolved to `beam-contributor` during the JSON probe.
  - FreeLLMAPI auto-enabled 9 keyless providers including **`aihorde`** (volunteer crowd-sourced GPUs — **unsafe for private code**).
  - **Privacy verdict:** Do **NOT** send private Rexora source code, secrets, `.env*`, or customer data to any FreeAI/FreeLLMAPI free-tier endpoint. Use **native Google Antigravity models** (or paid zero-retention endpoints) for confidential work, and restrict free BYOM models to disposable experiments, docs, or non-sensitive boilerplate.

---

## 2. Recommended Small Working Model Stack (Non-Confidential Tasks Only)

| Role | Recommended Model ID | Provider | Status | Evidence |
|---|---|---|---|---|
| **Primary coding & agentic** | `cheaperinference/glyph-cluster` | FreeAI | **VERIFIED — PASS** | Raw JSON `1,884 ms`, tool `2,750 ms`, stream `2,123 ms`; `agy.exe` `plan` `EXIT=0`, `read_file` `42` (`EXIT=0`), `accept-edits` wrote `OK_GLYPH` (`EXIT=0`). |
| **Reasoning / planning** | `auto/reasoning:free` *(or `cheaperinference/glyph-cluster`)* | FreeAI | **PARTIAL / PASS** | `auto/reasoning:free` (`1,625 ms`, tool `4,939 ms`, stream `1,086 ms`) silently routes to `nemotron-3.5-lightning-free`; uses hidden reasoning tokens so needs generous `max_tokens`. Use `glyph-cluster` when strict JSON or predictable multi-turn tool calls matter. |
| **Tool-calling (agent loop)** | `cheaperinference/glyph-cluster` | FreeAI | **VERIFIED — PASS** | Only tested FreeAI model verified to complete multi-turn Antigravity tool-result round trips cleanly (`EXIT=0`). |
| **Fast / lightweight chat** | `auto/chat:free` *(non-tool)* or `cheaperinference/glyph-cluster` *(tool-capable)* | FreeAI | **VERIFIED — PASS** | `auto/chat:free`: `1,958 ms`, stream `1,371 ms`, tool `3,704 ms`. |
| **Backup** | `auto/coding:free` | FreeAI | **VERIFIED — PASS (slow tools)** | Passed `agy.exe` `read_file` (`42`, `EXIT=0`), but tool probe latency hit `8,770 ms` and silently routes to `nemotron-3.5-lightning-free`. |
| **Confidential / Production Rexora** | **Native Google Antigravity models** | Google | **Required** | FreeAI / FreeLLMAPI free tiers do **not** guarantee zero-training / ZDR across rotating fallback upstreams. |

> [!WARNING]
> **Do NOT use `cheaperinference/beam-contributor` for multi-turn `agy` agent loops** (it executes tools then fails turn 2 with `HTTP 400 INVALID_ARGUMENT`), and **do NOT use `cheaperinference/toolcall`** in Antigravity (returns `HTTP 400` on streaming and non-tool calls).

---

## 3. Gateway Security Audit

| Check | Result | Evidence |
|---|---|---|
| `agy-byom` binary & version | `agy-byom v1.5.13` (Go `1.26.12`, amd64, VCS `ccb37b83a24d...`) | `updateAvailable: false` |
| Gateway bind address (`24180`) | **PASS — Loopback only** | `Get-NetTCPConnection`: `127.0.0.1:24180` (`PID 7228`); `config.json`: `server.host = "127.0.0.1"` |
| LAN accessibility (`10.128.244.24:24180`) | **PASS — Blocked** | `CONN_FAIL` (unable to connect) |
| Local unauthenticated `GET /v1/models` on `24180` | `HTTP 405 Method Not Allowed` | Gateway speaks Cloud Code / Gemini endpoints, not OpenAI `GET /v1/models` |
| Windows Firewall rules (`24180`, `31415`) | **PASS — None** | Zero matching allow rules |
| FreeLLMAPI port `31415` | **OFFLINE (loopback when running)** | Current probe: `CONN_FAIL`; historical `freeapi.log`: `FreeLLMAPI running on http://127.0.0.1:31415` |
| `agy-byom` credential storage | **WARNING — Plaintext JSON** | `config.json` stores `freeai` (`len=36`) and `freellmapi` (`len=59`) keys unencrypted. Protected by NTFS ACLs (`SYSTEM`, `Administrators`, `Yuvraj` only). |
| FreeLLMAPI credential storage | **WARNING — Local dev encryption key** | `freeapi.db` encrypted with `.encryption-key` (`64 B`), ACLs restricted to same 3 principals. Log warns: `No ENCRYPTION_KEY set — generated a local dev key`. |
| `logPrompts` in `agy-byom` | **PASS — `false`** | Verified in `config.json` `server.logPrompts` |
| Guardrails | Configured | `maxRequestsPerMinute: 120`, `maxConcurrent: 12`, `breakerFailureLimit: 5`, `breakerCooldownSec: 30`, `maxRetries: 1` |
| `antigravity` sync & backups | **PASS — In sync (93/93)** | Both `C:\Users\Yuvraj\.gemini\antigravity\settings.json` and `C:\Users\Yuvraj\.gemini\antigravity-cli\settings.json` have `.agy-byom.bak` backups |
| BYOM Studio plugin | Not installed | `C:\Users\Yuvraj\.gemini\config\plugins\agy-byom` absent (`installed: false`) |
| `Orchestrator` unlock | Enabled | `antigravity.unlockOrchestrator: true` (note: multi-agent Orchestrator runtime not separately invoked with live quota) |

---

## 4. Verified Model Registry

### A. FreeAI (`https://www.freeai.com/api/v1`) — 8 Models Individually Probed

| # | Exact Model ID | Resolved Upstream | Chat / HTTP | JSON Latency | Strict JSON | Tool Call (`echo`) | Stream | Classification |
|---|---|---|---|---:|---|---|---|---|
| 1 | `auto/coding:free` | `nemotron-3.5-lightning-free` | OK (`200`) | `2,297 ms` | Fail* | OK (`8,770 ms`) | OK (`11` chunks, `5,004 ms`) | Backup / Slow tool calling (`agy read_file` **PASS**) |
| 2 | `auto/chat:free` | `nemotron-3.5-lightning-free` | OK (`200`) | `1,958 ms` | Fail* | OK (`3,704 ms`) | OK (`10` chunks, `1,371 ms`) | Fast chat / Alias |
| 3 | `auto/reasoning:free` | `nemotron-3.5-lightning-free` | OK (`200`) | `1,625 ms` | Fail* | OK (`4,939 ms`) | OK (`11` chunks, `1,086 ms`) | Reasoning / Alias |
| 4 | `cheaperinference/nemotron-3.5-lightning-free` | `beam-contributor` (alias!) | OK (`200`) | `3,572 ms` | **PASS** | OK (`1,769 ms`) | OK (`11` chunks, `1,525 ms`) | Aliased — verify multi-turn before use |
| 5 | `cheaperinference/glyph-cluster` | `glyph-cluster` | OK (`200`) | `1,884 ms` | **PASS** | OK (`2,750 ms`) | OK (`5` chunks, `2,123 ms`) | **Primary Coding + Tool-Calling + Planning (ALL `agy` tests PASS)** |
| 6 | `cheaperinference/beam-contributor` | `beam-contributor` | OK (`200`) | `1,310 ms` | **PASS** | OK (`1,581 ms`) | OK (`7` chunks, `3,581 ms`) | **Unreliable in `agy`** (turn-2 `HTTP 400 INVALID_ARGUMENT`) |
| 7 | `cheaperinference/flint-v1.1` | `flint-v1.1` | OK (`200`) | `4,673 ms` | Fail* | OK (`4,857 ms`) | OK (`19` chunks, `4,012 ms`) | Slow reasoning |
| 8 | `cheaperinference/toolcall` | — | **FAIL (`400`)** | `301 ms` | Fail | Not run | Fail | **Incompatible** (`requires nonstreaming request with function tools enabled`) |

*\*`Fail*` = `finishReason: "length"` with empty `content` because hidden reasoning tokens exhausted the `64`-token synthetic probe cap.*

### B. FreeLLMAPI (`http://127.0.0.1:31415/v1`) — 85 Configured Entries

- **Current live probe status:** **ALL 85 entries `UNAVAILABLE`** (`connectex: No connection could be made` — FreeLLMAPI Desktop `0.16.87` is not running).
- **Historical evidence from `freeapi.log` (when previously running):**
  - `auto` → routed to `ovh - Qwen3.8-27B` (`1,749 ms`) and `kilo - nvidia/nemotron-3.5-lightning:free` (`1,249 ms`)
  - `claude-opus-4-5` → **misleading alias**, routed to `ovh - Qwen3.8-27B` (`1,286 ms`)
  - `claude-sonnet-4-5` → **misleading alias**, `kilo - nvidia/nemotron-3-ultra-550b-a55b:free` returned **`404`**, fell back to `ovh - Qwen3.5-397B-A17B` (`1,999 ms`)
  - `qwen3.8-flash-next` → **routing exhausted** (`aihorde` lacks tool-calling support; `electronhub`/`radeon` unconfigured)
  - `nemotron-3.5-lightning` → `kilo - nvidia/nemotron-3.5-lightning:free` (`1,451 ms`)
- **Quality triage of the 85 catalog entries (for future cleanup if you ever restart FreeLLMAPI):**
  - **Candidate serious coding/reasoning aliases (test after launching FreeLLMAPI):** `auto`, `qwen3.8-27b`, `qwen3.5-397b`, `qwen3.6-35b-a3b`, `qwen3.6-27b`, `qwen3-14b`, `nemotron-3.5-lightning`, `nemotron-3.5-super-vl`, `nemotron-3-ultra-550b-a55b`, `gpt-oss-120b`, `gpt-oss-20b`, `llama-3.3-70b`, `mistral-small-3.2-24b`, `deepseek-v4.1-flash-1017`, `lfm-3-coder-claude-distill`.
  - **RP / uncensored / NSFW / KoboldCPP / tiny toy models (NOT recommended for software engineering — ~50+ entries):** e.g., `pythia-70m-deduped`, `cerebras-gpt-111m-instruct`, `qwen3-0.6b*`, `qwen3.5-0.8b`, `llama-3.2-1b*`, `koboldcpp*`, `*stheno*`, `*lumimaid*`, `*behemoth*`, `*cydonia*`, `*skyfall*`, `*magidonia*`, `*forgotten-safeword*`, `*impish-bloodmoon*`, `*violet-lotus*`, `*rocinante*`, `*thea-rp*`, `*nymphaea-rp*`, `*uncensored*`, `*heretic*`, `*wicked-stuff*`.
  - **Misleading Anthropic aliases (rename or hide to prevent confusion):** `claude-opus-4-5`, `claude-sonnet-4-5`, `claude-haiku-4-5` (do not hit Anthropic APIs).
  - **Multimodal candidates (untested while offline):** `qwen2.5-vl-72b`, `qwen3-vl-30b-a3b`, `nemotron-3.5-super-vl`, `nemotron3-omni-30b`.

---

## 5. Real-World Antigravity Agent-Mode Test Results (`agy.exe 1.6.0`, Disposable Folder)

| Model | Mode / Task | Exit Code | Result |
|---|---|---:|---|
| `cheaperinference/beam-contributor` | Normal `read_file` (`hello.txt` → `42`) | **`3` (FAIL)** | `HTTP 400 INVALID_ARGUMENT` from upstream FreeAI on turn 2 |
| `cheaperinference/beam-contributor` | `accept-edits` (`out.txt` → `OK_BYOM`) | **`3` (FAIL)** | Created `out.txt` with `OK_BYOM`, then crashed turn 2 with `HTTP 400 INVALID_ARGUMENT` |
| `cheaperinference/glyph-cluster` | `plan` mode (no file edits) | **`0` (PASS)** | Concise plan returned cleanly |
| `cheaperinference/glyph-cluster` | Normal `read_file` (`hello.txt` → `42`) | **`0` (PASS)** | Returned `42` cleanly |
| `cheaperinference/glyph-cluster` | `accept-edits` (`out.txt` → `OK_GLYPH`) | **`0` (PASS)** | Created `out.txt` containing `OK_GLYPH`, completed turn 2 cleanly |
| `auto/coding:free` | Normal `read_file` (`hello.txt` → `42`) | **`0` (PASS)** | Returned `42` cleanly |
| Orchestrator / Executor subagent dispatch | Live multi-model spawn | **UNVERIFIED** | Not run end-to-end against FreeAI to avoid rate-limit burn; native Gemini Helium XHigh subagents previously returned `429 RESOURCE_EXHAUSTED` during an earlier parallel swarm burst. |

---

## 6. Privacy & Data-Handling Classifications

| Provider / Upstream | Training / Retention Policy (Verified Public Info) | Safe for Private Rexora Code? |
|---|---|---|
| **FreeAI (`freeai.com`)** | States it does not sell data, **explicitly warns some free upstream providers may train on submitted prompts** and advises *"Do not paste secrets."* Runs on Vercel + Supabase (US). | **NO** — non-sensitive/public tasks only |
| **CheaperInference** | States prompts processed in-memory and not trained on by CheaperInference directly; however, **free/experimental routed models (`glyph-cluster`, `beam-contributor`) carry upstream training/fallback disclaimers** on FreeAI. | **NO (via FreeAI free tier)** — treat as potentially logged/trained |
| **OVHcloud AI Endpoints** | Published GDPR/ISO 27001/SOC 2 Type II policy: **inputs/outputs are not reused to train models**, EU residency (Gravelines). Free tier has low RPM without key. | **Conditional** — safest *free* upstream **only if called directly** rather than via auto-fallback |
| **Kilo Gateway (`kilo.ai`)** | OpenAI-compatible gateway; free `:free` routes inherit underlying model provider terms (some train/log). | **NO** unless upstream model explicitly guarantees ZDR |
| **AI Horde (`aihorde`)** | Volunteer crowd-sourced inference network. **Zero confidentiality guarantee.** | **STRICTLY NO — disable in FreeLLMAPI** |
| **Native Google Antigravity** | Uses your authenticated Google workspace/account terms. | **YES** (standard approved environment) |

---

## 7. Provider Dependencies & Rollback Procedure

### Current Dependencies
- **All 93 picker entries** require `agy-byom.exe serve` running on `127.0.0.1:24180`.
- **85 FreeLLMAPI entries** additionally require `FreeLLMAPI.exe` (`C:\Users\Yuvraj\AppData\Local\Programs\freellmapi-desktop\FreeLLMAPI.exe`) running on `127.0.0.1:31415`.
- **8 FreeAI entries** depend on `https://www.freeai.com/api/v1` and upstream `cheaperinference` availability/quotas.
- **Native Google models, OpenCode (`v2.6.7`), Freebuff (`0.2.39`), and Gemini CLI (`0.74.1`)** were left completely untouched (note: `GOOGLE_GEMINI_BASE_URL` User env var routes Gemini CLI through `127.0.0.1:24180` while set).

### Clean Rollback (Back to Pure Native Google Antigravity)
1. Remove synced BYOM entries and restore `.agy-byom.bak` backups:
   ```powershell
   & "$env:LOCALAPPDATA\agy-byom\bin\agy-byom.exe" sync-antigravity --remove
   ```
2. Clear the 5 User environment variables set by `agy-byom` (if you want Antigravity / Gemini CLI to bypass `127.0.0.1:24180` completely):
   ```powershell
   foreach ($k in 'CLOUD_CODE_URL','GOOGLE_GEMINI_BASE_URL','AICODE_ENDPOINT_URL','AGY_BYOM_USER_ENV','GEMINI_API_KEY') {
     [Environment]::SetEnvironmentVariable($k, $null, 'User')
   }
   ```
3. Uninstall background service (add `--purge` only if you also want to delete `config.json` and certs):
   ```powershell
   & "$env:LOCALAPPDATA\agy-byom\bin\agy-byom.exe" uninstall --keep-settings
   ```
4. Restart Antigravity and any open terminals. (To keep `FreeAI` + `FreeLLMAPI` untouched, simply skip step 3 and stop `agy-byom.exe` when needed.)

---

## 8. Recommended Next Actions (Not Applied — Preserving Current Config)

1. **Hide noise models** in `agy-byom` (`agy-byom settings --hide freellmapi/<model>`) — especially `cheaperinference/toolcall`, `cheaperinference/beam-contributor`, RP/uncensored/0.6B entries, and misleading `claude-*-4-5` aliases.
2. **Disable `aihorde`** inside FreeLLMAPI if you ever launch FreeLLMAPI again.
3. **Keep native Google models selected** for private Rexora source/credentials; use `cheaperinference/glyph-cluster` for non-sensitive BYOM experiments.
