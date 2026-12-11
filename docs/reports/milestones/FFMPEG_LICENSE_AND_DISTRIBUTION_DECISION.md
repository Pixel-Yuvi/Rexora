# REXORA — FFmpeg Licensing & Browser Distribution Decision

**Audit Date:** 2026-12-06  
**Target Assets:** `@ffmpeg/core@0.12.10`, `@ffmpeg/ffmpeg@0.12.15`, `@ffmpeg/util@0.12.2`, [`public/ffmpeg/ffmpeg-core.js`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/public/ffmpeg/ffmpeg-core.js), [`public/ffmpeg/ffmpeg-core.wasm`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/public/ffmpeg/ffmpeg-core.wasm), [`src/services/localAutoClipper.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/services/localAutoClipper.ts)

---

## 1. Provenance & License Verification Evidence

- **Exact NPM Package Metadata (`node_modules/@ffmpeg/core/package.json`):**
  - Name/Version: `@ffmpeg/core@0.12.10` (`ffmpegwasm/ffmpeg.wasm`)
  - Declared SPDX License: **`GPL-2.0-or-later`** (due to upstream prebuilt WASM linking GPL codecs including `--enable-gpl` / `libx264`).
  - Wrapper Packages (`@ffmpeg/ffmpeg@0.12.15`, `@ffmpeg/util@0.12.2`): **MIT**.
- **Production Binary Provenance Check:**
  - `public/ffmpeg/ffmpeg-core.js` (`111,804` bytes) matches `node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js` **byte-for-byte** (`SHA-256` identical).
  - `public/ffmpeg/ffmpeg-core.wasm` (`32,232,419` bytes, `SHA-256: 9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7`) is shipped directly inside Netlify's `public/` static root and loaded locally by `localAutoClipper.ts` in user browsers during Creative Studio export.
  - Because Netlify serves `ffmpeg-core.wasm` directly to users over HTTPS as part of the proprietary Rexora SaaS client, **GPL-2.0 distribution obligations attach if shipped unchanged**.

---

## 2. Commercial-Safe Alternative Evaluation

| Option | License | Technical Capabilities vs Clipper v2 | Payload & Perf | Feasibility |
| :--- | :--- | :--- | :--- | :--- |
| **A. Current `@ffmpeg/core@0.12.10` static WASM** | **`GPL-2.0-or-later`** | Supports `libx264`, `libass` subtitle burning, `xfade`, crop/blur filters | `32.2 MB` cold load, software CPU WASM | Requires GPL source compliance OR commercial `x264` / custom build — **unsafe unmitigated for proprietary SaaS**. |
| **B. Browser `WebCodecs` (`VideoEncoder`/`VideoDecoder`) + `mp4-muxer`** | **MIT** (`mp4-muxer`) / W3C Browser API | Hardware-accelerated frame slicing, Canvas2D overlay/subtitles & MP4 muxing | `~50 KB` JS, **5–10× faster** than single-thread WASM | **Recommended primary engine** for trimming, crop, captions & MP4 export in modern Chrome/Edge/Safari/WebViews without GPL WASM binaries. |
| **C. Custom-Built LGPL-2.1 FFmpeg WASM (`--disable-gpl`, OpenH264 BSD / VP8-VP9)** | **LGPL-2.1-or-later** + BSD OpenH264 | Retains full FFmpeg `filter_complex` / `xfade` pipeline cleanly under LGPL dynamic/WASM relink rules | `~18–25 MB` WASM | Viable fallback if preserving `filter_complex` & ASS subtitle burning without GPL. |

---

## 3. Formal Classification & Recommendation (Phase A5 Decision)

- **Classification:** **Replace with a verified compatible alternative (or isolate/build LGPL-only before commercial SaaS GA)** *(Zero existing Clipper files deleted during Phase A stability work per policy).*
- **Recommended Action Plan (Scheduled for Creative Studio Compliance Milestone):**
  1. Build a **WebCodecs + Canvas2D + `mp4-muxer` (MIT)** primary browser render pipeline inside `localAutoClipper.ts` for trimming, 9:16/1:1/4:5 framing, transitions, and stylized burned captions (~50 KB, MIT-safe, faster hardware encoding).
  2. If FFmpeg WASM filters remain required, replace `@ffmpeg/core@0.12.10` with a verified, reproducibly built **`--disable-gpl` LGPL-2.1** WASM build (omitting GPL `libx264`/`libx265`) and record complete source/relink attribution inside `OPEN_SOURCE_LICENSE_AUDIT.md`.
  3. Until Option B or C ships, restrict `@ffmpeg/core` to internal/prototype builds or disclose GPL-2.0 component availability explicitly before public SaaS monetization.
