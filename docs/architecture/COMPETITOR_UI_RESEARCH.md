# REXORA — Commercial Competitor UI/UX Research

**Audit Date:** 2026-11-29  
**Evidence Location:** `C:\Users\<user>\Desktop\Project\Rexora-Research\evidence\` (`ux-audit.json`, `*-desktop.png`, `*-mobile.png`)  
**Scope:** Public marketing surfaces, interactive feature previews, documented workflows, and responsive DOM telemetry (no paid-account bypassing).

---

## 1. Visual & Structural Audit of Commercial Benchmarks

| Product | Primary UX Strength | Navigation & IA | Composer & Content Flow | Calendar & Analytics | Extracted Principle for Rexora |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Buffer** (`buffer-desktop.png`) | Radical simplicity, zero visual noise, clearest mental model for fast publishing. | Flat top-level split: `Create -> Publish -> Insights -> Community -> Collaborate -> AI Assistant`. | Clean single-column baseline draft with per-channel override tabs and inline char/media counters. | Queue-slot concept ("auto-fill next slot") alongside exact timestamp scheduling; concise post metrics. | Adopt Buffer's clean **Per-Platform Override Tabs** & unambiguous publishing/queue states inside Content Studio. |
| **FeedHive v2.0** (`feedhive-desktop.png`) | Explicit convergence of **Human + AI Agents** in one workspace (`Plus Jakarta Sans` + `Inter`). | Product tabs spotlight: `Composer`, `AI Assistant`, `Automation`, `Post Conditions`, `Smart Scheduling`, `Recycle Suggestions`, `MCP & API`. | Predictive score + conditional follow-ups + AI rewriting directly inside the composer. | Smart recycling queues & predicted engagement indicators clearly labeled as AI estimates. | Position Rexora's AI Assistant + Creative Studio as a first-class workflow helper that always respects human approval gates. |
| **Sprout Social** (`sproutsocial-desktop.png`) | Enterprise clarity under high data density; crisp KPI callouts & approval accountability. | Clear separation: `Engagement` (inbox), `Publishing`, `Analytics`, `Listening`. | Structured campaign tagging, assignee routing, and multi-tier approval checkpoints. | Deep executive summaries, sentiment trends, and exportable client decks. | Keep Rexora's sticky **Contextual Detail Drawer** & strict **Approval Gateway** traceability (`draft -> pending_approval -> approved -> scheduled`). |
| **Ocoya** (`ocoya-desktop.png`) | Near-black OLED aesthetic (`rgb(9, 9, 11)`) with `Plus Jakarta Sans` + `Inter` pairing. | Minimal 4-group header + inline status pill (`LIVE ...`) without heavy chrome. | Unifies visual card creation + caption AI generation before scheduling. | Combined visual marketing pipeline without leaving the app. | Validates Rexora's **Sovereign Dark (`#05090B`)** direction paired with `Inter` / `Plus Jakarta Sans` & restrained teal/cyan contrast. |
| **Metricool** (web/docs audit; site timed out at 15s) | Analytics-first comparison between organic & paid metrics per brand. | Left rail brand/competitor switcher + network sub-tabs. | Compact multi-network validation + hashtag/best-time heatmaps. | Side-by-side platform breakdown cards + instant PDF/CSV reporting. | Clear **per-network tab deep-dives** + explicit data-source badges (`Demo Fixture` vs `Live Provider` — never mix fake numbers silently). |
| **Later** (web/docs audit; screenshot timed out) | Media-first grid curation for Instagram/visual brands. | Left rail (`Media`, `Calendar`, `Analytics`, `Link in Bio`). | Drag asset from Media Library directly onto Calendar slot -> opens composer pre-attached. | Visual grid preview + month/week toggle + drag-and-drop rescheduling. | Bridge **Media Library <-> Creative Studio <-> Calendar** so assets & animated clips flow directly into scheduled posts. |
| **Hootsuite** (web/docs audit; site timed out at 15s) | Multi-account governance & high-volume channel filtering. | Multi-column workspace streams + centralized composer modal. | Bulk CSV/queue workflows & strict team permission boundaries. | Scheduled multi-network metrics with team SLA summaries. | Avoid Hootsuite's heavy legacy clutter; adopt only its crisp **channel status health pills** (`active`, `expiring_soon`, `revoked`). |

---

## 2. Motion & Video Tool UX Takeaways (`evidence/jitter-desktop.png`, `creatomate-desktop.png`, `rive-desktop.png`)

* **Jitter:** Clean visual layer timeline (`IN / LOOP / OUT`) and preset counter/text animations that feel effortless for marketers.
* **Creatomate:** Clean 3-tab workflow (`Create a template -> Automate with your apps -> Integrate with the API`) using declarative JSON parameters (`modifications`) to swap headlines, metrics, and brand colors cleanly.
* **Rive:** Brutally sharp dark-canvas framing (`rgb(0, 0, 0)`) with a 4-step AI+Human creative loop (`Start with prompt -> Watch it build -> Give notes -> Shape by hand`) — ideal UX pattern for Rexora's modular **Creative Studio**!
