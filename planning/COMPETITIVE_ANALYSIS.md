# Rexora Competitive Analysis — Feature Gap Matrix

**Generated:** 2026-12-12  
**Competitors Analyzed:** 10 (Postiz, BrightBean, Postmill, Buffer, Hootsuite, Later, Metricool, Sprout Social, SocialBee, Publer)  
**Rexora Baseline:** Luxury dark theme + motion system (Thanor.ai spec), React 19 + TypeScript + Vite + Tailwind

---

## 1. Feature Coverage Matrix

| Feature Category | Rexora | Postiz | BrightBean | Postmill | Buffer | Hootsuite | Later | Metricool | Sprout Social | SocialBee | Publer |
|------------------|--------|--------|------------|----------|--------|-----------|-------|-----------|---------------|-----------|--------|
| **Scheduling & Publishing** | | | | | | | | | | | |
| Visual calendar (month/week/list) | ⚠️ Basic | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Drag-drop reschedule | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Multi-platform composer | ⚠️ Partial | ✅ 34 | ✅ 11 | ✅ 45+ | ✅ 13+ | ✅ 20+ | ✅ 8 | ✅ 10+ | ✅ Unlimited | ✅ 10+ | ✅ 10+ |
| Per-channel customization | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bulk scheduling (CSV) | ❌ | ❌ | ✅ | ✅ | ✅ 100 | ✅ 350 | ❌ | ✅ | ✅ | ✅ | ✅ 500 |
| Queue/auto-slot scheduling | ❌ | ✅ | ✅ Named queues | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ Category queues | ✅ Auto-schedule |
| Recurring/evergreen posts | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Autolists | ❌ | ✅ **Core feature** | ✅ Recycle |
| First comment scheduling | ❌ | ❌ | ❌ | ✅ | ✅ LinkedIn | ✅ FB/LI/IG | ❌ | ✅ | ✅ | ✅ | ✅ |
| Universal posting (non-API) | ❌ | ❌ | Manual composer | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ **Unique** | ❌ |
| **AI Content Generation** | | | | | | | | | | | |
| AI caption/writing assistant | ❌ | ✅ MCP/Claude/ChatGPT | ✅ Agentic (Claude/Codex) | ✅ 31 providers, BYOK | ✅ AI Assistant | ✅ OwlyWriter | ✅ Caption Writer | ✅ AI Assistant + prompts | ✅ Generate/Enhance by AI | ✅ AI Copilot + 1000 prompts | ✅ **Brand Voices + analytics-fueled** |
| AI image generation | ❌ | ❌ | ❌ | ✅ 21+ providers | ❌ | Canva/Adobe Express | ❌ | ❌ | ❌ | ❌ | ✅ VistaCreate |
| AI video generation | ❌ | ❌ | ❌ | ✅ 19+ providers (Sora, Runway, Veo) | ❌ | Adobe Express video | ❌ | ❌ | ❌ | ❌ | ✅ Video editor |
| AI hashtag suggestions | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ + analytics |
| AI best time to post | ❌ | ❌ | ❌ | ❌ | ✅ Recommended times | ✅ | ✅ | ✅ | ✅ Optimal send times | ✅ Based on performance | ✅ Graph + hover-to-add |
| AI content repurposing | ❌ | ❌ | ❌ | ✅ Multi-platform rewrite | ❌ | ❌ | ❌ | ❌ | ✅ Free-text prompts | ❌ | ❌ |
| Brand voice/custom AI personas | ❌ | ❌ | Brand context learning | ✅ Multi-brand kits | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ **Brand Voices (customizable)** |
| MCP/agent integration | ❌ | ✅ **MCP server** | ✅ Agent skills | ❌ | ❌ | ❌ | ❌ | ✅ **MetriLAB (Claude MCP)** | ✅ ChatGPT integration | ❌ | ✅ **API + MCP** |
| **Creative Suite / Design Tools** | | | | | | | | | | | |
| Visual feed planner/grid preview | ❌ | ❌ | ❌ | ❌ | ✅ Instagram Grid | ❌ | ✅ **Core feature** | ✅ Preview | ❌ | ✅ Grid view | ❌ |
| In-app image editor | ❌ | ❌ | ❌ | ✅ Photoshop-style canvas | ✅ Basic resize/filter | Canva/Adobe Express | ✅ Crop/filter | ✅ Adobe Express | Canva/Adobe Express | ✅ Basic edit/alt text | ✅ **Photo & video editor** |
| In-app video editor (timeline) | ❌ | ❌ | ❌ | ✅ **5-track timeline** | ❌ | Adobe Express | ❌ | ❌ | ❌ | ✅ Custom thumbnails | ✅ **New video editor** |
| Brand kits (colors, fonts, logos) | ❌ | ❌ | Workspace branding | ✅ **Multi-brand kits** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Templates (save/reuse designs) | ❌ | ❌ | ❌ | ✅ | ❌ | Canva templates | ❌ | ❌ | Post templates | ❌ | ❌ |
| Stock media browsers | ❌ | ❌ | Unsplash in composer | ✅ 6 browsers (photos, video, vectors, audio, icons) | ❌ | Canva/Unsplash | Canva/Unsplash/GIPHY | Free image/video bank | Canva/Adobe Express | Canva/Unsplash/GIPHY | ❌ |
| **Analytics & Reporting** | | | | | | | | | | | |
| Cross-channel dashboard | ⚠️ Basic | ✅ | ✅ | ✅ Daily snapshots | ✅ Insights | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ Real-time |
| Period-over-period comparison | ❌ | ❌ | 7/30/90-day trends | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ Custom comparisons | ❌ | ✅ |
| Best time heatmap | ❌ | ❌ | ❌ | ✅ | ✅ Recommended slots | ✅ Heatmap | ✅ Graph | ✅ | ✅ | ✅ Recommendations | ✅ Graph |
| Hashtag analytics | ❌ | ❌ | ❌ | ❌ | Hashtag manager | ❌ | ✅ | ✅ **Hashtag Analysis** | ❌ | Hashtag collections | ✅ **Hashtag Analysis** |
| Competitor analysis | ❌ | ❌ | Benchmark 5/20 | ❌ | ❌ | ✅ 5/20 competitors | ✅ Benchmarking | ✅ **Core feature** | ✅ Competitor/paid insights | ❌ | ✅ **Core feature** |
| Custom reports (PDF/PPT) | ❌ | ❌ | ❌ | ✅ Client-ready, revocable link | ❌ | ✅ Export + scheduled | ❌ | ✅ PDF/PPT branded | ✅ Presentation-ready | ✅ PDF reports | ✅ Presentation-ready |
| Link-in-bio analytics | ❌ | ❌ | ❌ | ❌ | Start Page | ❌ | ✅ **Core feature** | ✅ SmartLinks analytics | ❌ | ❌ | ✅ Unbranded + click tracking |
| **Social Inbox / Engagement** | | | | | | | | | | | |
| Unified inbox (comments/DMs) | ❌ | ✅ **Unified + sentiment** | ✅ | ✅ 19 channels + AI replies | ✅ Community | ✅ Inbox 2.0 | ✅ Conversations | ✅ Unified | ✅ Smart Inbox + spam detect | ✅ Inbox | ❌ |
| Sentiment analysis | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Auto-reply/saved replies | ❌ | ❌ | ❌ | ✅ AI-drafted replies | ❌ | ✅ Saved replies + bots | ❌ | ❌ | ✅ WhatsApp/IG bots | ❌ | ❌ |
| Assign/route messages | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ Auto-route + tag | ❌ | ❌ | ✅ Cases + assignments | ❌ | ❌ |
| **Approval Workflows & Team** | | | | | | | | | | | |
| Multi-role RBAC | ❌ | ✅ **Granular + Client role** | ✅ | ✅ | ✅ Collaborate | ✅ Custom permissions | ✅ Access groups | ✅ Roles + Summarized analytics perm | ✅ | ✅ Roles + approval | ✅ Workspaces + members |
| Client approval portal | ❌ | ✅ **Passwordless magic link** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ Advanced plan | ❌ | ✅ Approval system | ❌ |
| Internal review/approval flow | ❌ | ✅ 4 modes (none/optional/required/internal+client) | ✅ | ❌ | ✅ Team approvals | ✅ Advanced plan | ❌ | ✅ Advanced plan | ✅ | ✅ | ❌ |
| Team collaboration (notes, feedback) | ❌ | ✅ Threaded comments | ✅ | ✅ Threaded discussion | ✅ | ✅ Whiteboard + OwlyGPT | ❌ | ✅ Collaborative notes | ✅ | ✅ Internal notes | ❌ |
| **Social Listening / Intelligence** | | | | | | | | | | | |
| Brand mention monitoring | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ **Talkwalker (150M sites)** | ❌ | ❌ | ✅ **Premium add-on $3k/mo** | ❌ | ❌ |
| Competitor tracking | ❌ | ❌ | Benchmark | ❌ | ❌ | ✅ 5-20 competitors | ✅ | ✅ | ✅ Unlimited (Pro+) | ❌ | ✅ |
| Trend forecasting | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Talkwalker | ❌ | ❌ | ✅ | ❌ | ❌ |
| AI summaries of conversations | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Blue Silk GPT | ❌ | ❌ | ✅ Trellis AI agent | ❌ | ✅ Analytics-fueled AI |
| **Integrations & Ecosystem** | | | | | | | | | | | |
| REST API | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ **Business+** |
| Webhooks | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Zapier/Make/n8n | ❌ | ✅ | ✅ | ✅ Zapier, Make, n8n, MCP | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ Pabbly, Make | ✅ |
| MCP server | ❌ | ✅ **Yes** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ **MetriLAB (Claude MCP)** | ✅ ChatGPT | ❌ | ✅ **Business+** |
| Canva/Adobe Express | ❌ | ❌ | Canva/Unsplash | ✅ Canva videos | ✅ Canva templates | ✅ **Both integrated** | ✅ Canva/Unsplash/GIPHY | ✅ Adobe Express | ✅ **Both integrated** | ✅ Canva/Unsplash/GIPHY | ✅ VistaCreate |
| Google Drive/Dropbox | ❌ | ❌ | ❌ | Multi-cloud storage | ❌ | ❌ | Canva/Dropbox | ✅ Google Drive | ❌ | ❌ | ❌ |
| URL shortener (custom) | ❌ | ❌ | Org short-link provider | ✅ Org provider | ❌ | ❌ | ❌ | ✅ UTMs + trackable links | ❌ | URL shorteners | ❌ |
| **Unique Differentiators** | | | | | | | | | | | |
| Employee advocacy | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ **Amplify** | ❌ | ❌ | ✅ **Add-on $3k/mo** | ❌ | ❌ |
| Influencer marketing/creator DB | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ **Tagger (add-on)** | ❌ | ❌ |
| UGC management | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Link-in-bio / SmartLinks | ❌ | ❌ | ❌ | ❌ | ✅ Start Page | ❌ | ✅ **Core (free)** | ✅ SmartLinks | ❌ | ❌ | ✅ Unbranded |
| Content categories/queues | ❌ | ❌ | Named queues | ❌ | Tags/Campaigns | ❌ | ❌ | Autolists | ❌ | ✅ **Core (Evergreen)** | Recycle + Spintax |
| AI agent / conversational UI | ❌ | ✅ Agent skills | ✅ Agentic scheduling | ✅ **AI Agent (sidebar)** | ❌ | ❌ | ❌ | ✅ **MetriLAB (Claude MCP)** | ✅ **Trellis AI agent** | ✅ Copilot | ✅ AI Chat history |
| White-label / agency features | ❌ | ✅ Per-workspace branding | ✅ | ✅ Multi-brand | ❌ | ❌ | ✅ Enterprise campaigns | ✅ Advanced (50 brands) | ✅ | ✅ 5 workspaces | ✅ Enterprise |

---

## 2. Rexora Current State Assessment

### Strengths (Post-Luxury Implementation)
- ✅ **Visual polish**: Luxury dark theme (Thanor.ai spec), AMOLED variant, champagne gold accent
- ✅ **Motion system**: 900ms entrance, 140ms stagger, Anime.js v4 WAAPI, magnetic interactions
- ✅ **Type-safe foundation**: React 19 + TypeScript + Tailwind, strict typecheck/lint
- ✅ **Theme infrastructure**: Multi-theme (dark/luxury/amoled/light), gradient system
- ✅ **Component library**: MotionPrimitives (Anime.js), luxury-styled auth, sidebar

### Critical Gaps (vs. All Competitors)
| Gap | Competitors Having It | Priority |
|-----|----------------------|----------|
| Visual calendar with drag-drop | 10/10 | **P0** |
| Multi-platform composer with per-channel preview | 10/10 | **P0** |
| AI content generation (captions, hashtags, best time) | 10/10 | **P0** |
| Unified social inbox | 9/10 | **P0** |
| Analytics dashboard (cross-channel + period comparison) | 9/10 | **P0** |
| Bulk scheduling (CSV) | 8/10 | **P1** |
| Approval workflows (internal + client) | 6/10 | **P1** |
| Link-in-bio / SmartLinks | 5/10 | **P1** |
| Content categories / evergreen queues | 4/10 | **P1** (SocialBee differentiator) |
| In-app creative suite (image/video editor) | 3/10 | **P2** (Postmill, Publer, Hootsuite) |
| Social listening | 3/10 | **P2** (Hootsuite, Sprout, Metricool) |
| MCP / AI agent integration | 4/10 | **P1** (Postiz, BrightBean, Metricool, Sprout, Publer) |
| Brand voice / custom AI personas | 2/10 | **P1** (Postmill, Publer) |
| Team RBAC + client portal | 6/10 | **P1** |
| Custom reports (PDF/PPT) | 5/10 | **P2** |
| Competitor analysis | 4/10 | **P2** |
| Employee advocacy / influencer marketing | 2/10 | **P3** (Enterprise) |

---

## 3. High-Impact Integration Opportunities

### P0 — Must Have (Table Stakes)
1. **Visual Calendar Scheduler** — Month/week/list views, drag-drop, per-channel color coding
2. **Multi-Platform Composer** — Single draft → per-channel preview + overrides (Postmill/Buffer pattern)
3. **AI Content Assistant** — Caption generation, hashtag suggestions, best-time recommendations (BYOK model like Postmill/Publer)
4. **Unified Social Inbox** — Comments + DMs across platforms, sentiment, assignments
5. **Analytics Dashboard** — Cross-channel KPI cards, trend charts, period comparison, best-time heatmap

### P1 — Competitive Differentiators
6. **Approval Workflow Engine** — BrightBean's 4-mode system (none/optional/required_internal/required_internal_and_client) with passwordless client portal
7. **Content Category Queues** — SocialBee's evergreen recycling with category-specific schedules (unique sticky feature)
8. **Link-in-Bio / SmartLinks** — Later/Metricool/Publer style with click tracking, custom domains, affiliate links
9. **Bulk CSV Scheduling** — 100-500 posts at once (Buffer/Hootsuite/Publer)
10. **MCP Server + AI Agent** — Postiz/BrightBean/Metricool/Sprout/Publer pattern; expose scheduling, analytics, media via MCP
11. **Brand Voices** — Publer's analytics-fueled custom AI personas per client/workspace
12. **Team RBAC + Client Portal** — Workspaces → roles → granular permissions + magic-link client approval

### P2 — Advanced / Enterprise
13. **In-App Creative Suite** — Postmill's 5-track video timeline + Photoshop-style canvas (Konva) + AI Designer
14. **Social Listening** — Hootsuite Talkwalker / Sprout Premium tier; brand mentions, sentiment, trends
15. **Competitor Analysis** — Metricool/Sprout/Buffer benchmarking
16. **Custom Reports** — PDF/PPT branded, scheduled delivery, client-shareable links
17. **API + Webhooks + Zapier/n8n** — Publer API (500 bulk), MCP exposure
18. **Multi-Brand Kits** — Postmill's brand kits (colors, fonts, logos, video intros/outros)

### P3 — Moats (Long-term)
19. **Employee Advocacy** — Hootsuite Amplify / Sprout add-on
20. **Influencer/Creator DB** — Sprout Tagger
21. **UGC Management** — Collect, rights-manage, deploy user-generated content

---

## 4. Recommended Implementation Sequence (Vertical Slices)

### Slice 1: "Scheduler Core" (P0)
- Visual calendar (month/week/list) with drag-drop
- Multi-platform composer with per-channel preview panel
- Queue/auto-slot scheduling + best-time recommendations
- Luxury motion: stagger entrances, 260ms drawer transitions, magnetic buttons

### Slice 2: "AI Content Engine" (P0-P1)
- BYOK AI provider abstraction (OpenAI, Anthropic, Google, OpenRouter, Replicate)
- Caption generation + hashtag suggestions + best-time prediction
- Brand Voices (Publer-style: name, prompts, guidelines, analytics-linked)
- Content repurposing (one draft → multi-platform variants)
- MCP server exposing: `schedule_post`, `get_analytics`, `generate_content`, `upload_media`

### Slice 3: "Engagement Hub" (P0-P1)
- Unified inbox (comments, DMs, mentions) with sentiment badges
- Assign/route, saved replies, spam detection
- First-comment scheduling (LI/FB/IG)
- AI-drafted replies (configurable: draft-only vs auto-send)

### Slice 4: "Analytics & Intelligence" (P0-P1)
- Cross-channel KPI dashboard (reach, engagement, followers, clicks)
- Period-over-period trends (7/30/90-day) with heatmap
- Hashtag analytics + competitor benchmarking (basic)
- SmartLinks/Link-in-bio with click tracking, custom UTM, affiliate links
- Custom reports (PDF/PPT) with branded templates, scheduled email delivery

### Slice 5: "Workflow & Collaboration" (P1)
- BrightBean-style approval workflows (4 modes)
- Client portal (passwordless 30-day magic links)
- Team RBAC: Owner/Manager/Editor/Client + custom roles
- Content categories with evergreen queues (SocialBee pattern)
- Collaborative notes, threaded feedback, activity audit log

### Slice 6: "Creative Studio" (P2)
- Konva canvas image editor (layers, text, shapes, brand kit)
- 5-track video timeline (trim, transitions, keyframes, captions)
- AI Designer (chat-driven canvas edits)
- Provider studios inline (Replicate, Runway, ElevenLabs, etc.)
- Multi-format variants per design (square, portrait, story, reel)

### Slice 7: "Intelligence Layer" (P2-P3)
- Social listening (brand mentions, sentiment, trends)
- AI agent (Trellis/MetriLAB style): natural-language queries → insights
- Competitor tracking dashboard
- Influencer/creator discovery (if partnership)
- Employee advocacy module

---

## 5. Architecture Decisions Needed

| Decision | Options | Recommendation |
|----------|---------|----------------|
| **AI Provider Abstraction** | Custom vs Vercel AI SDK vs LangChain | Vercel AI SDK (streaming, tool calling, multi-provider) |
| **Calendar/Scheduler** | Build vs FullCalendar vs custom | Custom (luxury motion integration, drag-drop with Anime.js) |
| **Inbox/Real-time** | Socket.io vs Supabase Realtime vs Pusher | Supabase Realtime (already in stack) + Webhooks |
| **MCP Server** | Custom Node vs FastMCP (Python) vs TypeScript SDK | TypeScript MCP SDK (consistency with codebase) |
| **Video Editor** | Konva + custom timeline vs Remotion vs off-the-shelf | Remotion (React-native, programmatic, fits stack) |
| **Reports** | PDFKit vs Puppeteer HTML→PDF vs React-PDF | React-PDF (component reuse, type-safe) |
| **Link-in-Bio** | Separate micro-frontend vs integrated page | Integrated (shares theme/motion, SEO-friendly) |
| **Multi-tenancy** | Workspace-per-row (RLS) vs separate schemas | Row-level security in Supabase/PostgreSQL |

---

## 6. Competitive Positioning Statement

> **Rexora = "The Luxury Social OS"**
> 
> While competitors optimize for feature breadth (Postiz, Hootsuite, Sprout) or specific niches (Later=visual, SocialBee=evergreen, Publer=AI+tools), Rexora differentiates on **craft**: a motion-first, AMOLED-native interface where every interaction feels intentional. The luxury dark theme + 900ms choreography isn't cosmetic—it reduces cognitive load during high-frequency scheduling tasks. AI is embedded as a **copilot with brand memory** (Publer Brand Voices + Postmill multi-brand), not a bolt-on generator. Approval workflows are **client-first** (BrightBean magic links). The calendar is **visual-first** (Later grid + Buffer queue). Analytics are **actionable-first** (Metricool heatmaps + Sprout custom metrics).
> 
> **Target:** Agencies & creators who refuse to choose between beauty and power.

---

## 7. Next Actions

1. **Create SPEC.md** for Slice 1 (Scheduler Core) using `gsd-spec-phase`
2. **Discuss phase** with adaptive questioning: `gsd-discuss-phase`
3. **Plan phase** with verification loops: `gsd-plan-phase`
4. **Execute** with dependency-aware waves: `gsd-execute-phase`
5. **Verify** via Playwright visual regression against luxury motion spec
6. **Ship** via `gsd-ship` after code review

---

## 8. Reference Data Sources

- Postiz: github.com/postiz/postiz (43k★), postiz.com
- BrightBean: github.com/brightbeanxyz/brightbean-studio (2.5k★), brightbean.xyz/studio
- Postmill: github.com/postmill-ai/postmill-app (1.3k★), postmill.ai, docs.postmill.ai
- Buffer: buffer.com/resources, buffer.com/pricing, support.buffer.com
- Hootsuite: hootsuite.com/features, hootsuite.com/pricing, blog.hootsuite.com
- Later: later.com/features, later.com/link-in-bio, help.later.com
- Metricool: metricool.com/blog/product-updates, metricool.com/metricoolanalytics
- Sprout Social: sproutsocial.com/features, sproutsocial.com/pricing, sproutsocial.com/product-updates
- SocialBee: socialbee.com/features, socialbee.com/blog, help.socialbee.com
- Publer: publer.com/blog, publer.com/pricing, help.publer.com