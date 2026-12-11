# REXORA — Reusable Templates & Code Reuse Attribution Report

**Last Verified:** 2026-12-08  
**Governance Basis:** `OPEN_SOURCE_LICENSE_AUDIT.md` — strict license compliance (no AGPL-3.0 / GPL-3.0 / unlicensed code copied into proprietary Rexora sources).

---

## 1. Reused Patterns & Permitted Components

| Source Project | Verified License | Applied Reuse in Rexora | Compliance Safeguards |
| :--- | :--- | :--- | :--- |
| **`Gravitas`** | **MIT** | Mandatory governance rules & `doctor.py` diagnostic check (`Gravitas/`, `.agents/skills/gravitas/`) | MIT copyright preserved; isolated dev/governance runtime |
| **`mixpost` (Lite)** | **MIT** | Architectural pattern inspiration for per-platform post variations (`PostVersionsTab`) and timezone-safe calendar slots (`CalendarPage`) | Proprietary TypeScript/React implementation; commercial Pro features excluded |
| **`hyperframes`** | **Apache-2.0** | Reference HTML-to-motion frame determinism patterns (`public/rexora-motion.html`, `MotionGeneratorPanel`) | Original MIT/Rexora implementation without copyleft dependency |
| **`assistant-ui`** | **MIT** | Threaded composer UX patterns in `src/components/composer/StudioAssistantPanel.tsx` | Clean-room React/Tailwind UI primitives |
| **`puck`** | **MIT** | Typed JSON block composer UX pattern inside `src/features/settings/SettingsPage.tsx` | Clean-room implementation using Rexora components |
| **`dsh-wb-free-model` & `dsh-opencode-free-model`** | **MIT** | Free-tier OpenAI-compatible routing (`reasoning.effort: "none"`) powering `server/src/services/aiAssistantService.ts` | Opt-in OFM routing via `OFM_BASE_URL` / `OFM_API_KEY` |
| **`mp4-muxer`** | **MIT** | Browser-native MP4 H.264/VP9/AAC muxing in `src/services/localAutoClipperWebCodecs.ts` | Replaces GPL-2.0 `@ffmpeg/core` cleanly (`package.json`) |
| **`oh-ashen-one/blender-agent-skills`** | **MIT** | Cloned to `reference-downloads/blender-agent-skills/` & synced to global skills | `LICENSE` verified MIT; isolated skill reference only |
| **`zq940222/blender-mcp-skill`** | **Apache-2.0** | Cloned to `reference-downloads/blender-mcp-skill/` & synced to global skills | `LICENSE` & `NOTICE` preserved cleanly |

---

## 2. Explicitly Excluded Copyleft / Unlicensed Codebases

- **`postiz-app` (AGPL-3.0):** Pattern study only (OAuth refresh locking, two-phase async publishing); zero code copied.
- **`trypost` (AGPL-3.0):** Pattern study only (permission-inherited MCP actions, `pending_approval` gate); zero code copied.
- **`Socioboard-5.0` (GPL-3.0):** Rejected — zero code reused.
- **`getlago/lago` (AGPL-3.0):** Metering schema concept only; zero code copied.
- **`remiehneppo/blender-skills` (No License):** Rejected before download.
- **`@ffmpeg/core@0.12.10` (`GPL-2.0-or-later`):** Replaced by pure MIT **WebCodecs + Canvas2D + `mp4-muxer`** and scheduled for uninstall once full suite passes.
