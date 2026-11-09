# REXORA — Skill Security & Threat Analysis Audit

**Date:** 2026-11-09  
**Auditor:** Principal Engineering Orchestrator (Antigravity 2.0)  
**Scope:** 20 Evaluated Agent Skills across Groups A & B

---

## 1. Threat Modeling Framework

Agent skills execute within the AI pair-programming environment and possess the ability to suggest terminal commands, alter file content, and trigger subprocesses. To ensure zero supply chain compromise or accidental credential leakage, every skill was evaluated across six threat vectors:

1. **Script Execution Hazard:** Does the skill bundle uncompiled binaries, opaque minified code, or arbitrary shell scripts?
2. **Network Egress & Telemetry:** Does the skill phone home, emit telemetry, upload source files, or request external API credits?
3. **Credential Handling:** Does the skill attempt to read `.env`, SSH keys, or cloud credentials?
4. **Filesystem Permissiveness:** Does the skill overwrite configuration outside the project root (`~/.bashrc`, user profiles)?
5. **Orchestration Hijacking:** Does the skill attempt to override GSD Core's guard hooks or bypass Git verification gates?
6. **Hallucination / Dependency Poisoning:** Does the skill reference deprecated, malicious, or non-existent npm/pip packages?

---

## 2. Threat Analysis of Evaluated Skills

| Skill | Executable Artifacts | Network Egress | Credential Access | Threat Rating | Mitigation / Decision |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **UI UX Pro Max** | `scripts/search.py` | **Zero** | None | **LOW** | Code audited. Pure Python standard library BM25 search. Zero socket/HTTP calls. Safe. |
| **Impeccable** | `npx impeccable` / bash | Potential CLI fetch | None | **MODERATE** | Large file footprint (4,400+ files). Kept as read-only reference. |
| **Taste** | None (Markdown) | Zero | None | **LOW** | Static guidance. Zero execution threat. |
| **Superdesign** | None | Zero | None | **LOW** | Static guidance. |
| **Frontend Design** | None | Zero | None | **LOW** | Static guidance. |
| **Superpowers** | Shell script loops | High bash automation | Shell env | **HIGH** | **REJECTED.** Unconstrained execution loops conflict with GSD guard hooks. |
| **gstack** | CLI wrappers | Low | None | **MODERATE** | **REJECTED.** Stack mismatch and unnecessary shell tooling. |
| **Graphify** | Python scripts | Zero | None | **LOW** | Managed via GSD Core's native graphify hook. |
| **Understand Anything** | None | Zero | None | **LOW** | Static guidance. |
| **Vercel React Best Practices** | None (Markdown) | Zero | None | **LOW** | Static guidance. Safe. |
| **Supabase** | None (SDK patterns) | Configured DB URL | Project env vars | **LOW** | Official patterns. Adheres to `.env` token protection. |
| **Supabase Postgres Best Practices** | None | Zero | None | **LOW** | Static DDL and RLS patterns. |
| **Playwright CLI** | `playwright-cli.js` | Headless browser localhost | None | **MODERATE** | Sandboxed local Chromium browser. Safe for local UI testing. |
| **Web Design Guidelines** | None | Zero | None | **LOW** | Static guidance. Safe. |
| **API and Interface Design** | None | Zero | None | **LOW** | Static guidance. Safe. |
| **Security and Hardening** | None | Zero | None | **LOW** | Actively mitigates OWASP Top 10 vulnerabilities. |
| **Accessibility** | None | Zero | None | **LOW** | Static WCAG 2.2 AA guidance. Safe. |
| **PostgreSQL Table Design** | None | Zero | None | **LOW** | Static schema guidance. Safe. |
| **Database Migration** | None | Zero | None | **LOW** | Static expand-contract SQL guidance. Safe. |
| **Review Animations** | None | Zero | None | **LOW** | Static craft rubric. Safe. |

---

## 3. Mandatory Security Guardrails

1. **Active GSD Guard Hooks:**
   - Secret read guard: Prohibits unapproved reading or outputting of `.env` or secret keys.
   - Catastrophic shrink guard: Aborts edits that eliminate >50% of code lines without explicit verification.
   - Read-before-edit guard: Enforces full file reads before applying targeted edits.
2. **Local Project Boundary:** All installed skills reside strictly within `C:\Users\Yuvraj\Desktop\Rexora-GroundUp\.agents\skills/`. No system-wide paths or global registries are polluted.
3. **No External Generation Credits:** No external LLM API keys or subscription services are required to run design or test skills.
