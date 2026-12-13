# CLAUDE.md — Claude Code & Cross-Agent Entrypoint

@./SOUL.md
@./AGENTS.md

## Available Reference Plugins, Skills & Tools (`reference-downloads/`)

When operating in this repository on any machine, all 11 downloaded reference repositories and their skills are available:

- **Superpowers** (`reference-downloads/superpowers/skills/`) — 15 engineering workflow skills (`brainstorming`, `test-driven-development`, `systematic-debugging`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `verification-before-completion`, etc.).
- **Understand Anything** (`reference-downloads/Understand-Anything/understand-anything-plugin/skills/`) — 9 knowledge-graph skills (`understand`, `understand-dashboard`, `understand-chat`, `understand-diff`, `understand-onboard`, etc.) + MCP binary (`packages/mcp/bin/understand-anything-mcp.mjs`).
- **CLI-Anything** (`reference-downloads/CLI-Anything/skills/` & `cursor-plugin/skills/`) — `cli-hub-meta-skill`, `cli-anything-generator`, and 69 `cli-anything-*` app harnesses.
- **OpenMontage** (`reference-downloads/OpenMontage/.agents/skills/`) — 92 video/motion/GSAP/FFmpeg/Hyperframes/3D/audio skills.
- **Paperclip** (`reference-downloads/paperclip/skills/`, `.agents/skills/`, `packages/plugins/plugin-llm-wiki/skills/`) — 55 agent-company orchestration & wiki skills.
- **OpenMAIC** (`reference-downloads/OpenMAIC/skills/`) — 27 AI classroom, curriculum, and slide-craft skills.
- **VoiceStudio** (`reference-downloads/VoiceStudio/skills/` & `.agents/skills/`) — 4 local voice-cloning/dubbing/API skills + `backend/mcp_server.py`.
- **Vibe-Trading** (`reference-downloads/Vibe-Trading/agent/src/skills/`) — 92 market research, strategy, and backtesting skills + `agent/mcp_server.py`.
- **Coolify** (`reference-downloads/coolify/.agents/skills/`) — 10 Laravel/Tailwind/MCP/testing skills.
- **Dyad** (`reference-downloads/dyad/`) & **Saasfly** (`reference-downloads/saasfly/`) — Desktop AI app builder & Next.js SaaS starter kit.
- **Karpathy Guidelines** (`reference-downloads/andrej-karpathy-skills/skills/karpathy-guidelines/`) — Think Before Coding, Simplicity First, Surgical Changes, Goal-Driven Execution.
- **Security Audit** (`reference-downloads/cloudflare-security-audit-skill/skills/security-audit/`) — Trust-boundary & API/client security auditing workflows.
- **Hallmark** (`reference-downloads/hallmark/`) & **M3 Expressive** (`reference-downloads/google-m3-expressive-design-skill/skills/m3-expressive/`) — Anti-slop craft gates & Material 3 Expressive motion physics.
- **Fast Anything** (`reference-downloads/fast-anything/`), **Pollinations** (`reference-downloads/pollinations/.claude/skills/`), & **Free-Model Lanes** (`dsh-wb-free-model`, `dsh-opencode-free-model`, `.agents/skills/dsh-free-model/`) — Keyless AI drafting & rapid skill automation.
- **Nod & Automation** (`reference-downloads/nod/`, `n8n-skills/`, `mcollina-skills/`) — Nod personal agent vault, official n8n node skills, and Node.js core/OAuth/Fastify skills.
- **Official Mega-Star Packs** (`anthropics-skills/`, `vercel-agent-skills/`, `marketing-skills/`, `farmage-opencode-skills/`, `unslop-skill/`, `web-quality-skills/`, `cloudflare-skills/`, `trailofbits-skills/`) — Synced across all 6 global AI agent skill folders.

Run `scripts/setup-agents.ps1` (Windows) or `scripts/setup-agents.sh` (macOS/Linux) to link these skills into `~/.claude/skills/`, `~/.gemini/config/`, `~/.codex/skills/`, `~/.cursor/skills/`, and `~/.agents/skills/` across devices.
