# REXORA — Product Strategy & Competitive Positioning

**Date:** 2026-11-29  
**Vision:** Position **Rexora** as the Sovereign, AI-Ready Social Media Operations & Creative Command Platform for creators, growth teams, and agencies.

---

## 1. Competitive Gap & Rexora Opportunity

| Market Segment | Existing Pain Point | Rexora Advantage |
| :--- | :--- | :--- |
| **Enterprise Suites (Sprout Social, Hootsuite)** | $199–$499/user/mo pricing, dated clutter, weak AI-native creative generation. | Transparent workspace multi-tenancy, 5-tier RBAC (`owner`, `admin`, `editor`, `analyst`, `viewer`), approval workflows, and sub-second Sovereign Dark Bento UX. |
| **Simple Schedulers (Buffer, Later)** | Weak team audit trails, minimal analytics depth, no built-in motion/promo video creator. | Unified queue + interactive calendar + cross-platform telemetry + **Creative Studio** that renders animated promos directly into Media Library. |
| **Self-Hosted FOSS (Postiz AGPL, Mixpost MIT)** | AGPL restricts proprietary SaaS distribution (Postiz); Mixpost Lite omits YouTube, Instagram, workspaces, approvals & AI. | Clean proprietary React 19 + Express + Supabase PostgreSQL + RLS architecture supporting YouTube, Instagram, and Facebook first-class, with future MCP agent parity. |

---

## 2. Core Product Pillars (Target Release)

1. **Trustworthy Multi-Tenant Core:** Real Supabase Auth (plus explicit isolated Demo Sandbox mode for zero-friction evaluation), workspace persistence, RBAC + RLS parity, and audited invitation/chat isolation.
2. **Intelligent Content & Creative Studio:** Single master draft with per-platform variations (`youtube`, `instagram`, `facebook`), platform capability validation, device preview simulator, and a lazy-loaded **Creative Studio** built on Bang Motion + HyperFrames HTML seek protocol.
3. **Real Calendar, Queue & Durable Publishing:** Real dynamic Month/Week/List calendar with timezone awareness (`Asia/Kolkata` + workspace settings), atomic Postgres job claiming (`FOR UPDATE SKIP LOCKED`), idempotent target execution, and fixed Netlify cron execution.
4. **Honest Telemetry & AI Readiness:** Clear provenance distinction between Live Database/Provider analytics and Sandbox Demo data, plus clean internal service abstractions prepared for AI assistant & MCP tool exposure that always obey workspace approval rules.
