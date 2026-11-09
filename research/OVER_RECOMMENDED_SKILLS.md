# REXORA — Evaluation of Over-Recommended Skills (Group A)

**Date:** 2026-11-09  
**Target:** 10 Frequently Hyped AI Coding Skills  
**Objective:** Eliminate duplication, minimize context bloat, eliminate conflicting execution loops, and isolate genuine engineering value.

---

## 1. Executive Summary

Many widely circulated agent skills suffer from severe capability overlap, heavy script dependencies, unvetted network calls, and monolithic instruction prompts that compete with modern orchestrators like GSD Core.

Rexora applies an uncompromising selection filter:
- **Selected as Primary Design Skill:** **UI UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`)
- **Selected for React Optimization:** **Vercel React Best Practices** (`vercel-labs/agent-skills`)
- **Maintained as Selective/Reference:** Impeccable, Frontend Design, Graphify, Understand Anything, Taste
- **Rejected:** Superdesign, Superpowers, gstack

---

## 2. In-Depth Comparative Matrix

| Skill | Primary Focus | Script / Runtime | Network / Egress | Overlap Target | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UI UX Pro Max** | 51 styles, 192 palettes, bento/dark mode, token generator | Local `search.py` (Python standard lib) | **Zero (Offline)** | Solves 95% of UI styling & token generation | **APPROVED: PRIMARY** |
| **Impeccable** | Micro-polish, craft critique, design systems | `npx impeccable` / bash scripts | Fetches on CLI execution | Overlaps heavily with UI UX Pro Max | **Selective Reference** |
| **Taste** | Editorial anti-slop guidelines | None (Markdown only) | Zero | Overlaps with Web Design Guidelines | **Optional Reference** |
| **Superdesign** | Tailwind components & presets | None | Zero | Overlaps with UI UX Pro Max | **REJECTED** |
| **Frontend Design** | Anthropic web UI design patterns | None | Zero | Overlaps with Vercel Web Design Guidelines | **Selective Reference** |
| **Superpowers** | Unbounded autonomous bash loops | High shell script reliance | Uncontrolled bash network | Conflicts directly with GSD Core SDD engine | **REJECTED** |
| **gstack** | Startup opinionated stack setup | Shell / custom CLI | Low | Stack mismatch (Ruby/Rails & fullstack assumptions) | **REJECTED** |
| **Graphify** | Visual dependency & knowledge graphs | Python / Graphviz | Local disk | Already built into GSD Core (`gsd-graphify`) | **Use via GSD Core** |
| **Understand Anything** | Codebase mental model builder | None | Zero | Overlaps with GSD codebase mappers | **Optional Reference** |
| **Vercel React Best Practices**| React 19 performance, RSC, hooks | None | Zero | High synergy with Vite + React 19 | **APPROVED: INSTALL** |

---

## 3. Why UI UX Pro Max Outperformed the Field

1. **Deterministic Local Intelligence:** Unlike skills that instruct the LLM to "imagine good design", UI UX Pro Max provides an indexed local BM25 database (`search.py`) containing 51 verified design styles, exact hex codes, contrast ratios, and typography pairings.
2. **Zero Network Footprint:** Runs 100% locally with Python's standard library. No external API keys, telemetry, or data egress.
3. **Master + Overrides Pattern:** Generates structured `design-system/<project>/MASTER.md` files that persist design tokens across all subsequent prompt executions.
4. **Dark Mode Alignment:** Native, pre-indexed support for `dark-mode-oled` and deep black palettes matching Rexora's visual requirements.

---

## 4. Rejection Rationale for Superpowers and gstack

### Superpowers
- **Conflict with GSD Core:** Superpowers attempts to implement its own autonomous execution loops and state machines. In an environment governed by GSD Core v1.20.1, multiple competing orchestrators lead to prompt thrashing, duplicate planning passes, and broken commit boundaries.
- **Security Hazard:** Allows unconstrained bash executions outside GSD's strict wave gates and guard hooks.

### gstack
- **Architecture Mismatch:** Garry Tan's gstack embeds assumptions regarding monolithic fullstack frameworks (Ruby on Rails, Next.js fullstack). Rexora deliberately separates the Vite + React SPA client from the modular Node.js/Express backend and Supabase infrastructure.
