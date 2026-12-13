# GEMINI.md — Google Antigravity 2.0 & Gemini CLI Entrypoint

@./SOUL.md
@./AGENTS.md
@./reference-downloads/superpowers/GEMINI.md

## Installed Reference Skills & Plugins (Workspace-Portable)

This workspace automatically registers cross-agent skills and plugins via `.agents/skills.json` and `.agents/plugins.json`:

- **Superpowers** (`reference-downloads/superpowers/`) — Native `.antigravity-plugin` + 15 engineering workflow skills (`brainstorming`, `test-driven-development`, `systematic-debugging`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `verification-before-completion`, etc.).
- **Understand Anything** (`reference-downloads/Understand-Anything/`) — 9 codebase knowledge-graph skills (`understand`, `understand-dashboard`, `understand-chat`, `understand-diff`, `understand-domain`, `understand-explain`, `understand-figma`, `understand-knowledge`, `understand-onboard`) and MCP server (`understand-anything-plugin/packages/mcp/bin/understand-anything-mcp.mjs`).
- **CLI-Anything** (`reference-downloads/CLI-Anything/`) — `cli-hub-meta-skill`, `cli-anything-generator`, and 69 agent-native CLI skills (`cli-anything-*`).
- **OpenMontage** (`reference-downloads/OpenMontage/`) — 92 video/motion/audio/animation agent skills (`.agents/skills/`: `hyperframes`, `hyperframes-animation`, `gsap-*`, `ffmpeg`, `framer-motion`, `create-video`, etc.).
- **Paperclip** (`reference-downloads/paperclip/`) — AI company & multi-agent orchestration (`skills/` + `.agents/skills/` + `packages/plugins/plugin-llm-wiki/skills/`).
- **OpenMAIC** (`reference-downloads/OpenMAIC/`) — 27 interactive AI classroom & curriculum skills (`skills/`).
- **VoiceStudio** (`reference-downloads/VoiceStudio/`) — Local voice cloning/dubbing/transcription (`skills/` + `.agents/skills/` + `backend/mcp_server.py`).
- **Vibe-Trading** (`reference-downloads/Vibe-Trading/`) — 92 trading/research/backtesting skills (`agent/src/skills/` + `agent/mcp_server.py`).
- **Coolify** (`reference-downloads/coolify/`) — 10 Laravel/Tailwind/MCP/testing skills (`.agents/skills/`).

To register these globally for Antigravity 2.0 and other AI agents on any new Windows, macOS, or Linux device, run:

- Windows: `powershell -ExecutionPolicy Bypass -File scripts/setup-agents.ps1`
- macOS / Linux: `bash scripts/setup-agents.sh`
