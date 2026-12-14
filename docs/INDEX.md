# Documentation

Start with [README](../README.md) if you only want to run Rexora. This page is the map for everything else.

## Using Rexora

- [GETTING_STARTED.md](./user/GETTING_STARTED.md), [APPEARANCE_AND_THEMES.md](./user/APPEARANCE_AND_THEMES.md), [FAQ](../FAQ.md)

## Architecture and design

- [ARCHITECTURE.md](./architecture/ARCHITECTURE.md) and [BACKEND_ARCHITECTURE.md](./architecture/BACKEND_ARCHITECTURE.md), [FRONTEND_ARCHITECTURE.md](./architecture/FRONTEND_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./architecture/DATABASE_SCHEMA.md), [DATABASE_MIGRATIONS.md](./architecture/DATABASE_MIGRATIONS.md)
- [API_REFERENCE.md](./architecture/API_REFERENCE.md), [ANALYTICS_ARCHITECTURE.md](./architecture/ANALYTICS_ARCHITECTURE.md), [REALTIME_ARCHITECTURE.md](./architecture/REALTIME_ARCHITECTURE.md)
- [DESIGN_SYSTEM.md](./architecture/DESIGN_SYSTEM.md), [DESIGN_DIRECTION.md](./architecture/DESIGN_DIRECTION.md), [COMPETITOR_UI_RESEARCH.md](./architecture/COMPETITOR_UI_RESEARCH.md)

## Security and governance

- [AGENTS.md](../AGENTS.md), [PROJECT.md](../PROJECT.md), [PROJECT_RULES.md](../PROJECT_RULES.md), [SECURITY_POLICY.md](../SECURITY_POLICY.md), [LEGAL.md](../LEGAL.md), [ASSET_LICENSES.md](../ASSET_LICENSES.md)
- [ASVS_VERIFICATION_MATRIX.md](./security/ASVS_VERIFICATION_MATRIX.md), [OAUTH_SECURITY.md](./security/OAUTH_SECURITY.md), [SECRETS_MANAGEMENT.md](./security/SECRETS_MANAGEMENT.md), [OPEN_SOURCE_LICENSE_AUDIT.md](./security/OPEN_SOURCE_LICENSE_AUDIT.md)
- [Cloudflare security assessment](./audits/CLOUDFLARE_SECURITY_AUDIT.md)
- [Decision log](../planning/DECISION_LOG.md), [execution tracker](../planning/EXECUTION_TRACKER.md), [bug tracker](../REXORA_BUG_FIX_TRACKER.md)

## Integrations and operations

- [YOUTUBE_INTEGRATION.md](./integrations/YOUTUBE_INTEGRATION.md), [INSTAGRAM_INTEGRATION.md](./integrations/INSTAGRAM_INTEGRATION.md), [FACEBOOK_INTEGRATION.md](./integrations/FACEBOOK_INTEGRATION.md)
- [PUBLISHING_ENGINE.md](./integrations/PUBLISHING_ENGINE.md), [BACKGROUND_JOBS.md](./integrations/BACKGROUND_JOBS.md)
- [NETLIFY_DEPLOYMENT.md](./integrations/NETLIFY_DEPLOYMENT.md), [CI_CD_DOCUMENTATION.md](./integrations/CI_CD_DOCUMENTATION.md), [OPERATIONS_RUNBOOK.md](./integrations/OPERATIONS_RUNBOOK.md)

## Reports and history

- Phase E: [execution](./reports/phase-e/CREATIVE_STUDIO_EXECUTION_REPORT.md), [verification](./reports/phase-e/CREATIVE_STUDIO_VERIFICATION_REPORT.md), [performance](./reports/phase-e/CREATIVE_STUDIO_PERFORMANCE_REPORT.md), [licences](./reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md), [reference inventory](./reports/phase-e/CREATIVE_STUDIO_REFERENCE_INVENTORY.md), [FFmpeg decision](./reports/phase-e/REXORA_FFMPEG_ENGINE_DECISION.md), [clipper](./reports/phase-e/VIDEO_CLIPPER_IMPLEMENTATION_REPORT.md), [voice studio](./reports/phase-e/VOICE_STUDIO_IMPLEMENTATION_REPORT.md), [AI media](./reports/phase-e/AI_MEDIA_CAPABILITIES_REPORT.md), [media library](./reports/phase-e/MEDIA_LIBRARY_INTEGRATION_REPORT.md)
- Earlier phases: [phase A](./reports/phase-a/), [phase B](./reports/phase-b/), [milestones](./reports/milestones/)

## Tools and local setup

- [T3_CODE_AGENT_SETUP.md](./toolchain/T3_CODE_AGENT_SETUP.md), [OUR_FREE_MODEL_SETUP_AND_TESTS.md](./toolchain/OUR_FREE_MODEL_SETUP_AND_TESTS.md), [BEICHEN_PROVIDER_SETUP.md](./toolchain/BEICHEN_PROVIDER_SETUP.md)
- [REXORA_TOP_20_SKILLS.md](./toolchain/REXORA_TOP_20_SKILLS.md), [REXORA_MCP_TOOL_COLLECTION.md](./toolchain/REXORA_MCP_TOOL_COLLECTION.md), [REXORA_BLENDER_AGENT_SETUP.md](./toolchain/REXORA_BLENDER_AGENT_SETUP.md)
- [AGENT_FACTORY.md](./toolchain/AGENT_FACTORY.md) — the shared verify loop: agents submit work and check each other.

## AI operating system

- [SOUL.md](../SOUL.md) — the shared engineering standard: principles, anti-hallucination rules, evidence words
- [REXORA_AGENT_INSTRUCTION_COMPATIBILITY.md](../REXORA_AGENT_INSTRUCTION_COMPATIBILITY.md) — which agent reads the standard, by which mechanism, and what was verified
- [REXORA_MULTI_AGENT_OPERATING_STANDARD.md](../REXORA_MULTI_AGENT_OPERATING_STANDARD.md) — lifecycle, roles, handoff, review and model tiers
- [REXORA_RAG_QUALITY_AND_SAFETY_REPORT.md](../REXORA_RAG_QUALITY_AND_SAFETY_REPORT.md) — measured retrieval quality, known misses, safety tests
- [REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md](../REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md) — the one user-wide skill store, the five junctions and the measured before/after
- [REXORA_MCP_AND_GSD_STATUS.md](../REXORA_MCP_AND_GSD_STATUS.md) — which MCP server starts, which one cannot, the GSD tool results and the broken entries
- [REXORA_REPOSITORY_CLEANUP_REPORT.md](../REXORA_REPOSITORY_CLEANUP_REPORT.md) and [REXORA_CLEANUP_MANIFEST.md](../REXORA_CLEANUP_MANIFEST.md) — the measured inventory and every cleanup decision
- [REXORA_CURRENT_PROJECT_STATE.md](../REXORA_CURRENT_PROJECT_STATE.md) — the current state, with the command behind every number
- [REXORA_AGENT_SYSTEM_VERIFICATION.md](../REXORA_AGENT_SYSTEM_VERIFICATION.md) — every check and its exact result
- [REXORA_COMPLETE_PROJECT_HISTORY.md](../REXORA_COMPLETE_PROJECT_HISTORY.md) — the project, phase by phase, with evidence
- [REXORA_AI_AGENT_INVENTORY.md](../REXORA_AI_AGENT_INVENTORY.md) — which agent is used, configured, available or unavailable
- [REXORA_TOOL_SKILL_MCP_OPERATING_MANUAL.md](../REXORA_TOOL_SKILL_MCP_OPERATING_MANUAL.md) — how to run each tool
- [REXORA_MODEL_ROUTING_GUIDE.md](../REXORA_MODEL_ROUTING_GUIDE.md) — models, capabilities, cost gate
- [REXORA_RAG_ARCHITECTURE.md](../REXORA_RAG_ARCHITECTURE.md) — index, metadata, exclusions, maintenance
- [REXORA_CEO_WORKER_ORCHESTRATION.md](../REXORA_CEO_WORKER_ORCHESTRATION.md) — roles, lifecycle, concurrency
- [REXORA_AGENT_COMMUNICATION_PROTOCOL.md](../REXORA_AGENT_COMMUNICATION_PROTOCOL.md) — delegation and handoff records
- [REXORA_SKILL_MCP_ROUTING_MATRIX.md](../REXORA_SKILL_MCP_ROUTING_MATRIX.md) — task → agent → skill → tool → check
- [REXORA_AGENT_AUTOMATION_SETUP.md](../REXORA_AGENT_AUTOMATION_SETUP.md) — what was installed and what needs a restart
- [REXORA_ORCHESTRATION_PILOT_REPORT.md](../REXORA_ORCHESTRATION_PILOT_REPORT.md) — the first queued task, end to end
- [REXORA_AI_OPERATING_SYSTEM_VERIFICATION.md](../REXORA_AI_OPERATING_SYSTEM_VERIFICATION.md) — the 26 checks and their results

## Notes on this map

Most of these pages were written during the build and carry the date of the phase they belong to. Where a page and the code disagree, the code wins and the page gets fixed. If you find one that is out of date, open an issue with the path.
