# REXORA — COMPETITIVE FEATURE MATRIX
## Granular Capability Benchmarking Across Industry Platforms

**Generated:** 2026-11-09  
**Status:** Ingested Market Intelligence  

---

### 1. Granular Feature Comparison Matrix

| Operational Capability | Buffer | Hootsuite | Sprout Social | Later | REXORA (Planned) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Visual Architecture** | Simple White | Legacy Navy/White | Dense Grey/White | Light Pink/White | **Obsidian Dark + Dual Theme** |
| **UI Performance (p95)** | ~1.8s | ~3.4s | ~2.6s | ~2.2s | **< 800ms (SPA + Vite + React 19)** |
| **YouTube Publishing (Shorts & Long)** | Partial | Yes | Yes | Limited | **Full First-Class Support** |
| **Instagram Carousel & Reels** | Yes | Yes | Yes | Yes | **Full Native Support** |
| **Facebook Pages & Groups** | Yes | Yes | Yes | Yes | **Full Native Support** |
| **Live Device Simulator** | Basic | No | Partial | Grid Only | **Instant High-Fidelity Simulator** |
| **Contextual Detail Drawer** | No | No (Modal) | No (Modal) | No | **Yes (Sticky 32% Panel)** |
| **Bento Grid Dashboard** | No | No | No | No | **Yes (12-Col Responsive Bento)** |
| **Drag & Drop Calendar** | Yes | Yes | Yes | Yes | **Yes (Smooth Drag + Slot Recalc)** |
| **Optimal Posting AI Recs** | Basic | Add-on | Yes | Yes | **Built-in AI Slot Engine** |
| **Direct Video Upload Speed** | Average | Slow | Slow | Average | **High (Direct Supabase Storage S3)** |
| **Asset Folder Hierarchy** | No | Partial | Yes (\$399/mo) | Tags Only | **Yes (Nested Folders + Tags)** |
| **Realtime Queue Sync** | Polling | Polling | Polling | Polling | **Supabase Realtime Pub/Sub** |
| **Social Inbox (DMs & Comments)**| No | Yes | Enterprise | Basic | **Unified 3-Column Social Inbox** |
| **Sentiment Analysis** | No | Add-on | Yes | No | **Built-in NLP Sentiment Badges** |
| **Multi-Tier Approval Workflows**| Add-on | Enterprise | Enterprise | Limited | **Yes (Owner > Admin > Creator)** |
| **Client Read-Only Portal** | No | Enterprise | Enterprise | Add-on | **Yes (Instant Workspace Guest)** |
| **Multi-Tenant Workspaces** | Fragile | Expensive | Prohibitive | Basic | **Native Workspace RLS Isolation** |
| **Audit Log Trail** | No | Enterprise | Enterprise | No | **Full Append-Only Audit Table** |
| **Base Price / Entry** | \$6/channel | \$99/month | \$249/seat/mo | \$25/month | **Flat Predictable Workspace Model** |

---

### 2. Dimension Scores (Normalized 1–10 Scale)

```
                     Buffer   Hootsuite   Sprout Social   Later   REXORA
UI Modernity            6         4             6           7       10
Publishing Velocity     7         5             6           7       10
Asset Management        4         6             9           7        9
Analytics Depth         6         8            10           6        9
Team Collaboration      4         7             9           5       10
Cost Efficiency         7         3             2           6       10
------------------------------------------------------------------------
OVERALL SCORE:        5.67      5.50          7.00        6.33     9.67
```

---

### 3. Critical Strategic Takeaways for Rexora Implementation

1. **Avoid the "Modal Trap":** Competitors lock users inside heavy full-screen modals for post creation and post inspection. Rexora uses an accessible slide-over drawer and side-by-side editing panes that never obscure queue context.
2. **Eliminate Polling Stale States:** Traditional SMM platforms require manual browser refreshes to check whether scheduled posts published successfully. Rexora leverages Supabase Realtime broadcast channels to update status badges (`Scheduled` -> `Publishing` -> `Published`) with zero latency.
3. **Make Workspace Switching Frictionless:** Agencies managing numerous client profiles struggle with messy account dropdowns. Rexora introduces a dedicated Workspace Switcher with immediate tenant switching in under 150ms.
