# REXORA — AI Media Capabilities Report (Phase E4)

**Status:** **VERIFIED WORKING** (Server Jest integration tests & Desktop/Mobile Playwright AI Creation tests passing)  
**Primary Modules:**  
- Backend: [aiAssistantService.ts](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/aiAssistantService.ts), [aiAssistantController.ts](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/controllers/aiAssistantController.ts), [aiRoutes.ts](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/routes/aiRoutes.ts)  
- Frontend: [AiCreationPanel.tsx](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/creative/AiCreationPanel.tsx)

---

## 1. Provider Routing & Spend Controls

- **Free Default Routing:** `POST /api/v1/ai/creative-assist` defaults strictly to `provider: "free"` (routes via workspace-configured `OFM_BASE_URL` free model or offline deterministic analyzer `deterministic_local`, never silently spending paid credits).
- **Explicit Beichen Opt-In:** Users can explicitly toggle `provider: "beichen"` (`deepseek-v4.1-flash` / `deepseek-v4-pro`). When `BEICHEN_API_KEY` is unconfigured in backend env, the API rejects explicitly with `400 BEICHEN_UNCONFIGURED` rather than silently falling back or pretending.
- **Capability Guard:** Protected by `authMiddleware`, `requireRole(['owner', 'admin', 'editor'])`, and `requireCapability('use_ai_studio')`.
- **Capability Honesty:** Text models (`DeepSeek`, `Nemotron`, `Kilo`) are strictly used for text generation (`voiceover_script`, `transcript_polish`, `chapter_markers`, `podcast_summary`, `cleanup_suggestions`, `translate_transcript`). No voice cloning, impersonation, or fake TTS file export exists; browser `SpeechSynthesis` is explicitly labeled **Speak Preview** only.

---

## 2. Browser Speech-to-Text, Transcripts & Studio Bridges

- **Live Browser Dictation:** Uses `SpeechRecognition` / `webkitSpeechRecognition` only on explicit click, showing a clear unsupported state when unavailable.
- **Transcript Import & Filler Detection:** Parses `.srt`, `.vtt`, and `.txt` files, counts filler tokens (`um`, `uh`, `er`, `ah`, `you know`, `basically`, `actually`), and offers 1-click local filler cleanup.
- **Workflow Handoffs:** Send polished script directly into **Video Clipper Captions**, load it into the **Voice Studio Teleprompter**, or export `.SRT` / `.VTT` caption files.
