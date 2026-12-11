# REXORA — Creative Studio License Compliance Report (Phase E)

**Audit Date:** 2026-12-09  
**Outcome:** **ZERO GPL/AGPL BINARIES OR CODE BUNDLED**

---

## 1. Verified Dependency & Build Hygiene

- **Previous `@ffmpeg/core@0.12.10` Removal Complete:** Verified `package.json` contains **zero** `@ffmpeg/*` packages (`FFMPEG_IN_ROOT_DEPS: False`), and deleted leftover `dist/ffmpeg/` & `.netlify/static/ffmpeg/` static copies (`REMAINING_FFMPEG_CORE_IN_BUILD_OR_PUBLIC: []`).
- **Active Muxer Dependency:** `mp4-muxer@^5.2.2` (**MIT** license verified via npm registry metadata).
- **Audio Engine (`voiceStudioAudio.ts`):** Original Rexora TypeScript using browser Web Audio API + custom 44-byte RIFF PCM16 WAV header writer (zero third-party copyleft DSP/encoder dependencies).
- **Fonts (`public/fonts/`):** `Montserrat`, `Anton`, `Bebas Neue`, `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, `Oswald` (**SIL Open Font License 1.1**).

---

## 2. Reference Repository Boundary Enforcement

| Repository | Verified License | Reuse Boundary Enforced |
|---|---|---|
| `debpalash/VoiceStudio` (`554b34f`) | **AGPL-3.0-only** | Inspected workflow structure only; **0 lines copied** |
| `OpenMontageInc/OpenMontage` (`ba0f204`) | **AGPL-3.0** | Inspected timeline UX only; **0 lines copied** |
| `bangtutorial/bang-motion` (`.agents/skills/bang-motion`) | **MIT** | Compatible HTML5/GSAP promo templates & patterns reused |
| `heygen-com/hyperframes` (`0.9.106`) | **Apache-2.0** | `window.__hf` seekable contract reused cleanly |
| `HKUDS/CLI-Anything` (`34f5195`) | **Apache-2.0** | Agent harness reference patterns only |
| `ffmpegwasm/ffmpeg.wasm` (`@ffmpeg/core@0.12.10`) | **GPL-2.0-or-later** | **Rejected / Purged** — MIT JS wrapper does not waive GPL binary obligations; local native FFmpeg remains user-supplied recipe-only |
