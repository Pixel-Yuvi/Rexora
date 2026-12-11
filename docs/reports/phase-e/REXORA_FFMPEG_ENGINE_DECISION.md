# REXORA — FFmpeg & Creative Media Engine Architecture Decision (Phase E1)

**Date:** 2026-12-09  
**Scope:** Creative Studio (Local Video Clipper + Auto-Clipper v2 + Voice Studio + Motion Export)  
**Host Check:** Native `ffmpeg` / `ffprobe` / `blender` binaries = **NOT FOUND** on host PATH; stale `dist/ffmpeg/` & `.netlify/static/ffmpeg/` (`@ffmpeg/core@0.12.10`, `GPL-2.0-or-later`) removed cleanly in E1.

---

## 1. Engine Comparison Matrix

| Criterion | Mode A: Browser WebCodecs + `mp4-muxer@5.2.2` + Web Audio API *(Chosen Primary)* | Mode B: User-Supplied Local Native FFmpeg Companion *(Optional Recipe/External Only)* | Mode C: Self-Hosted LGPL FFmpeg WASM (`--disable-gpl`, OpenH264 BSD) *(Deferred)* | Rejected: Upstream `@ffmpeg/core@0.12.10` WASM |
|---|---|---|---|---|
| **License** | **MIT** (`mp4-muxer`) + W3C Browser APIs + **OFL** fonts | LGPL-2.1+ or GPL-2.0+ depending on **user's own** local binary (never bundled by Rexora) | **LGPL-2.1-or-later** + BSD OpenH264 (requires dynamic relink/source notice) | **`GPL-2.0-or-later`** (links `libx264`; MIT JS wrapper does not waive GPL) |
| **Browser Compatibility** | Chrome/Edge 94+, Safari 16.4+, Electron/WebView2 (`MediaRecorder` + WAV fallback everywhere else) | N/A in sandboxed browser without user-installed local daemon | Requires WASM + COOP/COEP (`SharedArrayBuffer` for `-mt`) | Chrome/Firefox WASM (slow single-threaded without COOP/COEP) |
| **Processing Speed** | Hardware-accelerated GPU `VideoEncoder` (~5–10× faster than single-thread WASM) | Native CPU/GPU maximum throughput | Software WASM (~1×–0.3× real-time) | Software WASM (~0.2×–0.8× real-time) |
| **Memory Usage** | Moderate (streaming `VideoFrame` disposal + chunked muxing) | OS process RAM (handles >2 GB files) | High (`100–400 MB` WASM linear heap limit) | High (`32.2 MB` binary + WASM heap ceiling) |
| **Supported Formats** | Import: MP4, MOV, WebM, M4V (browser MSE/decode); Export Video: MP4 (H.264/VP9 + AAC) & Motion WebM; Export Audio: **WAV (PCM 16-bit), WebM Opus/Audio** | Virtually all codecs/containers (if installed by user) | VP8/VP9 WebM, OpenH264 MP4 (omits `libx264`/`libfdk_aac`) | H.264 MP4 (`libx264`), ASS burn-in |
| **Bundle Payload** | **`~50 KB`** JS (`mp4-muxer`) | `0 KB` in web bundle | `~18–25 MB` static WASM download | `32.34 MB` (`ffmpeg-core.wasm` + `.js`) |
| **Offline Capability** | Yes (zero external runtime downloads) | Yes (local machine only) | Yes once cached | Yes once cached |
| **Distribution Risk** | **None (Proprietary SaaS safe)** | **None** (user explicitly installs local FFmpeg & runs exported CLI recipe) | Moderate (LGPL-2.1 relinking + source offer compliance burden) | **High / Blocking** (GPL copyleft triggers on static SaaS distribution) |

---

## 2. Final Architectural Decision

1. **Mode A — Primary Browser-Local Processing (`SELECTED & EXPANDED`):**
   - **Video Clipper:** Browser `WebCodecs` (`VideoEncoder` / `AudioEncoder`) + `mp4-muxer@5.2.2` (**MIT**) + Canvas2D compositor + Web Audio API 100ms speech/silence analysis + pure-JS Web Worker / non-blocking chunked pipeline + MediaRecorder WebM fallback when `VideoEncoder` is unavailable.
   - **Voice Studio:** Browser `MediaDevices.getUserMedia` + `MediaRecorder` + Web Audio API (`AudioContext`, `OfflineAudioContext`, `GainNode`, `BiquadFilterNode`, `DynamicsCompressorNode`) + pure TypeScript **16-bit PCM RIFF `.wav` encoder** + `MediaRecorder` `.webm` audio export (never falsely claiming WebCodecs MP3 encoding).
2. **Mode B — Local Native FFmpeg Recipe Bridge (`DOCUMENTED EXTERNAL OPTION`):**
   - Creative Studio retains an inspectable, copyable **FFmpeg Filtergraph CLI Recipe** generator (`-ss`, `-t`, crop/pad/blur, `.ass` subtitles, `xfade`) so users who install FFmpeg locally on their own workstation can execute batch/heavy lossless/HEVC jobs offline — without Rexora bundling any GPL binary or exposing an RCE shell endpoint.
3. **Mode C — Self-Hosted LGPL WASM (`DEFERRED`):**
   - Not bundled in Phase E because Mode A satisfies hardware MP4/AAC + WAV/WebM export at `~50 KB` MIT weight without LGPL relinking complexity.
