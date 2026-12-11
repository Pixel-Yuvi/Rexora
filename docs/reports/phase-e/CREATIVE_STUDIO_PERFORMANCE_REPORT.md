# REXORA — Creative Studio Performance & Resource Telemetry Report (Phase E)

**Measurement Date:** 2026-12-09 (Post-final-edit production build `next build` + `next start`)  
**Environment:** Headless Google Chrome `158.0.0.0` (`channel: 'chrome'`, `Windows NT 10.0; Win64; x64`, `1440×900` desktop viewport) against local `http://127.0.0.1:4174`  
**Route Bundle Verification:** `next build` output confirms `/app/[workspaceSlug]/creative-studio` entry route JS is **`1.42 kB`** (**`104 kB`** First Load JS, barely `+1 kB` over the **`103 kB`** shared app baseline) because `CreativeStudioPage` and its editors are dynamically code-split via `next/dynamic` (`ssr: false`).

---

## 1. Measured End-to-End Runtime Timings

All timings below were measured directly in production build Chrome (`bench_phase_e3.cjs`):

| Operation | Measured Duration | Output / Payload | Memory & Resource Notes |
|---|---:|---|---|
| **Creative Studio Route Load (`creative-studio`)** | **`795 ms`** | Initial interactive shell + lazy chunk | Dashboard sidebar/overview impact: **0 ms** (route lazy-loaded) |
| **Synthetic WebM Generation + Worker Audio Analysis** | **`10,630 ms`** | `1.57 MB`, `8.52s`, `960×540`, `2ch @ 48000Hz` | Offloads 100ms RMS envelope extraction via `mediaAnalyzer.worker.ts` transferables |
| **WebCodecs 9:16 H.264/AAC MP4 Render (720p + Burned Subtitles)** | **`14,210 ms`** | **`1.12 MB`** (`4.4s` segment, `Hormozi Impact` sweep) | Real-time progress + `AbortController` cancel + `VideoFrame.close()` in `finally` |
| **Voice Studio Local WAV Import & Decode** | **`83 ms`** | `1.4s` `16 kHz` PCM WAV decoded | `decodeAudioData` decoded on-device with zero network upload |
| **Voice Studio `OfflineAudioContext` DSP + 48 kHz PCM16 Export** | **`163 ms`** | **`131.3 KB`** (`audio/wav`, `48 kHz Mono`) | Synchronous 44-byte RIFF PCM header writer; instant blob URL playback |
| **Post-Suite JS Heap Footprint (`performance.memory`)** | — | **`17.13 MB`** used / **`27.52 MB`** total heap | Measured after both video WebCodecs export & audio OfflineAudioContext export |

---

## 2. Resource Leak & Browser Ceiling Safeguards

1. **Object URL Lifecycle Management:** Transient recording/render `blob:` URLs are tracked in `exportHistoryUrlsRef` and `committedUrlsRef` / `committedVaultUrlsRef` and revoked automatically on replacement, history eviction (`>20` items), retake, or panel unmount unless saved cleanly into workspace Media Vault.
2. **Media Stream & AudioContext Termination:** `VoiceStudioPanel.cleanupRecordingHardware()` stops every `MediaStreamTrack` (`track.stop()`), cancels `requestAnimationFrame` meter loops, clears intervals, and closes both live `AnalyserNode` monitor and playback `AudioContext` instances on Stop or component unmount.
3. **VideoFrame & Worker Hygiene:** `localAutoClipperWebCodecs.ts` closes every `VideoFrame` immediately after `encoder.encode()`, enforces configurable browser safety ceilings (`500 MB` file cap / duration caps), and terminates `mediaAnalyzer.worker.ts` workers when analysis settles or aborts.
4. **No Main-Thread Stall on Normal Routes:** Lazy-loading `CreativeStudioPage` with `ssr: false` keeps `/login`, `/app/*/overview`, `/analytics`, and `/studio` free of WebCodecs / muxer / DSP initialization code.
