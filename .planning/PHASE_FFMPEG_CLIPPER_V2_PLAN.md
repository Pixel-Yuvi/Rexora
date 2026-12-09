# GSD Phase Plan: FFmpeg Auto-Clipper v2 (Long-Form -> Short-Form Studio)

**Milestone:** FFmpeg Skill v2 & Precision Long-Form -> Short-Form Auto-Clipper  
**Governance:** GSD Core (`DISCUSS -> PLAN -> EXECUTE -> VERIFY -> SHIP`) + GRAVITAS + Bounded Ralph Loop (max 4 iterations)  
**License Compliance:** Strictly original Rexora TypeScript + bundled OFL `.ttf` fonts (`public/fonts/`) + `@ffmpeg/core@0.12.10` (`MEMFS`). Inspired architecturally by MIT/Apache-2.0 tools (`imgly/videoclipper` MIT, `artbyjazi/autoclip` MIT, `openshorts` MIT, `HyperFrames` Apache-2.0); zero GPL/AGPL code copied (`OPEN_SOURCE_LICENSE_AUDIT.md`).

---

## 1. Objectives & Acceptance Criteria

1. **FFmpeg Auto-Clipper v2 Skill (`.agents/skills/ffmpeg-auto-clipper-v2/SKILL.md`):**
   - Documents `@ffmpeg/core@0.12.10` MEMFS font mounting, `libass` (`\kf` / `\k` karaoke subtitle chasing), `xfade`/`acrossfade` multi-segment transition stitching, 100ms RMS/onset/silence-snapping highlight detection, and WYSIWYG Safe-Zone framing presets.
2. **Precision Long-Form -> Short-Form Highlight Engine (`src/services/localAutoClipper.ts`):**
   - Upgrades analysis from 0.5s coarse bins to **0.1s (100ms) high-resolution audio envelope + spectral flux / speech onset detection + pause boundary snapping** (`snapToSpeechBoundary`) so clips start cleanly on vocal onset and avoid abrupt mid-sentence cutoffs.
   - Multi-duration target presets (`15s`, `30s`, `45s`, `60s`), configurable **Max Clips (`3 / 5 / 8`)**, optional **Transcript / Hook Keyword Scorer**, and **Multi-Moment Transition Compilation** (stitch Top Selected Moments cleanly with real transitions).
   - Multi-aspect reframing: `9:16 Smart Crop` (with horizontal subject focus bias `left / center / right`), `9:16 Blur Stack`, `9:16 Split Reaction`, `4:5 Portrait`, `1:1 Square`, and `16:9 Widescreen`.
3. **Auto-Font Typography Engine + Bundled OFL Fonts (`public/fonts/` + `src/styles/globals.css`):**
   - `auto` intelligent font & color matcher (selects best creator typography by clip energy/genre profile) + 7 selectable OFL `.ttf` presets (`Montserrat ExtraBold`, `Anton`, `Bebas Neue`, `Plus Jakarta Sans`, `Inter Bold`, `JetBrains Mono`, `Oswald Bold`).
   - Size scale (`sm` / `md` / `lg` / `xl`), position (`bottom` / `center` / `top`), casing (`upper` / `title` / `natural`), outline + glow intensity.
4. **Word-by-Word Subtitle Chasing Engine (Live WYSIWYG Preview + Real `.ASS`/`.SRT`/`.VTT` + FFmpeg Burn-In):**
   - Interactive timed transcript / word cue builder anchored to speech energy cadence or user script/transcript lines.
   - **6 Subtitle Chasing Modes**: `Karaoke Sweep`, `Active Pill Pop`, `Bounce Word`, `Underline Chase`, `Rapid 1-Word Punch`, and `Dual-Line Clean`.
   - Real synchronized live `<canvas>` / overlay playback preview directly over the trimmed source video + toggleable **9:16 Social UI Safe-Zone Guide** (YouTube Shorts / Reels / TikTok safe margins).
   - Real FFmpeg WASM burn-in via `ass=subs.ass:fontsdir=/fonts` with resilient `drawtext` / video-only fallback, plus 1-click `.ASS`, `.SRT`, and `.VTT` export.
5. **Transition Suite (`xfade` + `acrossfade` & Intro/Outro Motion):**
   - **8 Video Transitions**: `Hard Punch Cut`, `Crossfade`, `Zoom Punch (zoomin)`, `Whip Slide Left`, `Whip Slide Up`, `Flash White`, `Radial Wipe`, `Glitch Pixelize`, configurable transition duration (`0.25s – 0.8s`), applied both in Multi-Clip Highlight Reels and single-clip Hook Intro/Outro polish.
6. **Creative Studio v2 UI (`src/features/creative/CreativeStudioPage.tsx`):**
   - Preserves Sovereign Dark Teal visual system, Anime.js staggered panels, real-time FFmpeg filtergraph inspector ("FFmpeg Skill v2 Recipe" copyable command preview), batch selection for Multi-Moment Compilation, and seamless handoff to Content Studio + Media Vault.

---

## 2. Bounded Ralph Loop Verification Protocol (Max 4 Iterations)

After implementing Phase 2 & Phase 3:
- **Gate 1 (Static):** `npm run typecheck` (`tsc --noEmit` = 0 errors) & `npm run lint` (`--max-warnings 0` = 0 issues).
- **Gate 2 (Production Build):** `npm run build` clean exit.
- **Gate 3 (Real Headless Chromium WASM Render Test):** Playwright test clicks `Generate Test Video`, selects highlight(s), toggles Auto-Font + Subtitle Chasing + Transition, invokes `Render Short via FFmpeg (.mp4)` in headless Chrome, and asserts non-empty playable `.mp4` + `.ass`/`.srt`/`.vtt` downloadability with zero uncaught page errors.
- **Gate 4 (Visual & E2E Suite + GRAVITAS Doctor):** Full `npx playwright test --reporter=list` pass across Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`390x844`), visual screenshot audit of `13-creative-studio.png`, and `python .agents/skills/gravitas/scripts/doctor.py` exit 0.
- **Stop Criteria:** Fix root causes inside loop iterations `1..4`; if all 4 gates pass after the final edit, promote to **SHIP**.
