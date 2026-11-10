# Rexora Engineering System Plugin (`rexora-engineering`)

**Version:** 1.0.0  
**Scope:** Project-Level Antigravity Customization Bundle  
**Author:** Rexora Principal Architecture & Quality Engineering Team  

---

## 1. Overview

The `rexora-engineering` plugin establishes a permanent, repeatable engineering quality system across the entire Rexora development lifecycle. Designed to govern all subsequent development milestones (Backend Scaffolding, Supabase Schema, RBAC Authentication, Core APIs, Realtime Engine, Social Integrations, Publishing Scheduler, and Production Hardening), this bundle integrates:

1. **Independent Code Review Protocol:** CodeRabbit CLI integration + fallback independent subagent review matrix.
2. **Ralph Iterative Development Loops:** Controlled, bounded iteration loops (maximum 4–5 iterations) with measurable stopping conditions.
3. **Specialist Reviewer Agents:** 5 dedicated persona definitions covering Code Quality, Frontend Systems, Security, QA/E2E, and Architecture.
4. **Permanent Quality Gates:** Enforcement of the 7-stage milestone verification gate (Plan → Implement → Validate → Review → Refine → Verify → Ship).
5. **Least-Privilege MCP Operations:** Project-scoped configurations for GitHub, Supabase, and Netlify MCP servers.

---

## 2. Plugin Structure

```text
rexora-engineering/
├── plugin.json                       # Master plugin metadata and manifest
├── README.md                         # Architecture and usage documentation
├── rules/
│   └── AGENTS.md                     # Permanent 20 engineering rules
├── agents/
│   ├── code-reviewer.md              # Independent static analysis & bug hunter
│   ├── frontend-reviewer.md          # Component, CSS, layout, and rendering specialist
│   ├── security-reviewer.md          # OWASP, JWT, RLS, and secret exposure auditor
│   ├── qa-reviewer.md                # Playwright, E2E, and responsive matrix auditor
│   └── architecture-reviewer.md      # GSD lifecycle, dependency, and ADR conformance
├── skills/
│   ├── coderabbit-review/SKILL.md    # CodeRabbit CLI invocation, triage, and reporting
│   ├── ralph-iteration/SKILL.md      # Bounded Ralph Wiggum test-driven loop
│   ├── milestone-verification/SKILL.md # Quality gate verification checklists
│   ├── visual-quality-review/SKILL.md # Headless browser screenshot comparison
│   └── secure-mcp-usage/SKILL.md     # Scoped read-only MCP governance
├── mcp_config.json                   # Project-scoped MCP server declarations
└── hooks.json                        # Lifecycle automation hooks
```

---

## 3. Core Operational Principles

- **Single Source of Truth:** GSD Core remains the sole milestone orchestration authority.
- **Independent Verification:** The implementation agent never signs off on its own code without independent subagent or CodeRabbit review.
- **Bounded Loops:** Iterative fix cycles cannot exceed 5 iterations and must stop immediately on blocking dependency conditions.
- **Zero Placeholder Tolerance:** No milestone may ship with incomplete stub components or artificial mock passes.
