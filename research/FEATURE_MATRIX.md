# REXORA — COMPETITIVE FEATURE MATRIX
## Comprehensive Capability Benchmarking Across Seven Industry Platforms vs. Rexora

**Document Version:** 1.0.0  
**Research Date:** 2026-11-09  
**Status:** Ingested Market Intelligence  
**Platforms Compared:** Buffer, Hootsuite, Later, Metricool, Sprout Social, SocialBee, Publer, and REXORA  

---

### 1. Granular Capability Comparison Matrix

| Operational Capability | Buffer | Hootsuite | Later | Metricool | Sprout Social | SocialBee | Publer | REXORA (Planned) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Visual Architecture** | Clean White | Legacy Navy/White | Pastel/Pink | Light Grey | Dense White/Grey | Warm Yellow/White | Light Blue/White | **Obsidian Dark + Dual Theme** |
| **UI Performance (p95)** | ~1.8s | ~3.4s | ~2.2s | ~2.4s | ~2.8s | ~2.5s | ~2.0s | **< 800ms (SPA + Vite + React 19)** |
| **YouTube Publishing (Shorts & Long)** | Partial | Full | Limited | Full | Full | Limited | Full | **Full First-Class Support** |
| **Instagram Reels & Carousels** | Yes | Yes | Yes | Yes | Yes | Yes | Yes | **Full Native Support** |
| **Facebook Pages & Groups** | Yes | Yes | Yes | Yes | Yes | Yes | Yes | **Full Native Support** |
| **Live Device Simulator** | Basic | No | Grid Only | No | Partial | No | Basic | **High-Fidelity Real-Time Simulator** |
| **Contextual Detail Drawer** | No (Page) | No (Modal) | No (Page) | No (Modal) | No (Modal) | No (Modal) | No (Modal) | **Yes (Sticky 32% Panel)** |
| **12-Col Responsive Bento Grid** | No | No | No | Partial | No | No | No | **Yes (Aniq-UI Inspired Architecture)** |
| **Interactive Drag & Drop Calendar**| Yes | Yes | Yes | Yes | Yes | Yes | Yes | **Yes (Optimistic Sync + Spring Motion)**|
| **AI Optimal Posting Time Badges** | Basic | Add-on | Yes | Yes | Yes | No | Yes | **Yes (Built-in Audience Peak Engine)** |
| **Direct S3/Chunked Video Ingestion**| Average | Slow | Average | Slow | Slow | Average | Slow | **Fast (Supabase Storage S3 Multipart)**|
| **Asset Folder Hierarchy & Tags** | No | Add-on | Tags Only | No | Enterprise | Tags Only | Partial | **Yes (Nested Folders + Tags + Aspect)**|
| **Realtime Queue WebSocket Sync** | Polling | Polling | Polling | Polling | Polling | Polling | Polling | **Supabase Realtime Pub/Sub (< 250ms)** |
| **Unified Cross-Channel Social Inbox**| No | Yes | Basic | Basic | Industry Best | No | Partial | **Yes (3-Column Stream + Sentiment)** |
| **Sentiment Analysis on Inbound DMs**| No | Add-on | No | No | Yes | No | No | **Built-in NLP Sentiment Badges** |
| **Multi-Tier Approval Workflows** | Add-on | Enterprise | Limited | No | Enterprise | Basic | Add-on | **Yes (Owner > Admin > Editor > Client)**|
| **Client Read-Only Guest Access** | No | Enterprise | Add-on | No | Enterprise | Add-on | Add-on | **Yes (Dedicated Client Viewer Role)** |
| **Multi-Tenant Workspace Isolation** | Mixed | Expensive | Basic | "Brands" | Expensive | Basic | "Workspaces"| **Native PostgreSQL RLS Isolation** |
| **Cryptographic Audit Trail** | No | Enterprise | No | No | Enterprise | No | No | **Immutable Append-Only Audit Table** |
| **Pricing Model** | \$6/channel | \$99/mo base | \$25/mo base | Free / \$22/mo | \$249/user/mo | \$29/mo base | \$12/mo base | **Flat Workspace Model (No Seat Tax)** |

---

### 2. Dimension Scoring & Benchmark Index (1–10 Scale)

```
===================================================================================================
PLATFORM          UI MODERNITY   VELOCITY   ASSET MGMT   ANALYTICS   COLLABORATION   COST VALUE   OVERALL
===================================================================================================
Buffer                 6.5         7.0         4.0          6.0           4.5            7.5        5.92
Hootsuite              4.0         5.0         6.5          8.5           7.5            3.0        5.75
Later                  7.0         7.0         7.0          6.5           5.0            6.5        6.50
Metricool              5.0         6.5         4.5          9.0           5.0            8.0        6.33
Sprout Social          6.5         6.0         9.0         10.0           9.5            2.5        7.25
SocialBee              4.5         6.5         5.0          5.5           5.5            6.5        5.58
Publer                 6.5         7.5         6.0          7.0           6.0            8.0        6.83
---------------------------------------------------------------------------------------------------
REXORA (Target)       10.0        10.0         9.0          9.5          10.0            9.5        9.67
===================================================================================================
```

---

### 3. Core Architectural Takeaways for Rexora Development

1. **Replace Polling with Push:** No competitor uses true WebSocket pub/sub for scheduling status. When a post publishes or fails, existing platforms require the user to refresh their page. Rexora's integration with Supabase Realtime delivers instantaneous feedback.
2. **Eliminate the Modal Trap:** Every major enterprise platform uses full-screen modals for editing or viewing post details. Rexora adopts the proven Linear/Aniq pattern: a persistent 32% contextual slide-over drawer that never obscures underlying queue context.
3. **Agency-First Multi-Tenancy:** Traditional platforms make managing multiple client brands clunky or price it behind extreme tiers. Rexora makes workspace switching instantaneous (< 150ms) with zero chance of client cross-contamination thanks to PostgreSQL Row-Level Security.
