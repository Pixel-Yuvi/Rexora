---
name: secure-mcp-usage
description: Policy and operational standards for Model Context Protocol (MCP) integrations. Enforces least-privilege scoping, read-only defaults, and credential isolation.
---

# Secure MCP Usage Skill

This skill defines security standards and operational guardrails for connecting Model Context Protocol (MCP) servers in Rexora.

## 1. Core Principles
1. **Least Privilege:** Start with read-only tools and minimal permission scopes.
2. **Project Scoping:** Prefer project-level MCP configurations (`.agents/mcp_config.json`) over indiscriminate global installations.
3. **Zero Credentials in Git:** Never store access tokens, database URLs, or API keys in repository-tracked files. Use environment variables.
4. **Human Confirmation for Write Operations:** Require explicit user approval before executing destructive actions (e.g. database schema drops, production deploys).

## 2. Server-Specific Directives

### A. GitHub MCP (`github-mcp-server`)
- **Scope:** Read-only repository inspection (branches, commits, PRs, issues, workflow runs).
- **Prohibited:** Indiscriminate write operations, force pushes, repo deletion.

### B. Supabase MCP (`supabase/mcp`) — Scheduled for Prompt 09
- **Scope:** Connected only when Supabase project is provisioned.
- **Mode:** Read-only mode initially. Database introspection and schema documentation.
- **Environment:** Development and preview branches only. Never connect directly to production databases during feature development.
- **Write Operations:** Migration application requires human verification of generated SQL.

### C. Netlify MCP (`netlify/netlify-mcp`) — Scheduled for Prompt 15
- **Scope:** Site inspection, build log auditing, deploy preview management.
- **Guardrails:** Production deployment and production environment secret changes require explicit authorization.
