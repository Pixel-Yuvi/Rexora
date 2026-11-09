# REXORA — USER PERSONAS & ROLE SPECIFICATIONS
## Comprehensive Demographics, Workflows, Pain Points, and Technical Contracts for Rexora's Core Users

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Product Discovery Contract  
**Governing Prompt:** Ground State Prompt 01  

---

## 1. Persona A: Sarah Jenkins — Agency Growth Director

```
+---------------------------------------------------------------------------------------------------+
|  SARAH JENKINS                                                                                   |
|  Role: Founder & Growth Director @ Horizon Digital                                               |
|  Team: 14 Staff (4 Copywriters, 3 Video Editors, 2 Media Buyers, 5 Account Managers)              |
|  Client Volume: 18 Retained Brands across E-Commerce, Hospitality & B2B SaaS                     |
|  Publishing Volume: ~550 Posts / Month across YouTube, Instagram, and Facebook                    |
+---------------------------------------------------------------------------------------------------+
```

### 1.1 Demographics & Professional Context
- **Age:** 36
- **Location:** Austin, Texas
- **Background:** Former VP of Social at a multinational agency; founded Horizon Digital 4 years ago.
- **Tech Stack:** Slack, Asana, Google Workspace, Canva, Notion, Stripe, Loom, Sprout Social (legacy).
- **Core Goals:** Scale agency to 30 clients without ballooning software costs; protect client account security; eliminate draft approval chaos via email.

### 1.2 Sarah's Daily Pain Points
1. **Punitive Per-Seat Licensing:** Sprout Social charges \$399/user/month. Giving her 14 team members plus 18 client point-of-contacts direct logins would cost over \$12,000/month. As a result, team members share generic credentials, creating security hazards and destroying individual accountability.
2. **Client Approval Bottlenecks:** Drafts are currently copied into Google Sheets and emailed to clients for sign-off. Clients miss emails, leave conflicting feedback on outdated versions, or complain when posts are delayed.
3. **Accidental Cross-Posting Risk:** Junior copywriters managing multiple brands often make mistakes when scheduling content, accidentally selecting the wrong client's Facebook Page or Instagram profile.

### 1.3 Sarah's Workflows in Rexora
- **Multi-Tenant Workspace Partitioning:** Creates a dedicated workspace for each of her 18 clients. Each workspace holds isolated channel tokens, brand assets, custom timezones, and distinct team member permissions.
- **Multi-Stage Approval Gateways:** Enforces a workspace setting where posts drafted by Junior Creators must be approved by an Agency Admin or Client Guest before moving to `Scheduled`.
- **One-Click Client Reporting:** Generates branded, styled PDF executive summaries and raw CSV datasets for monthly performance reviews in under 10 seconds.

### 1.4 Technical Requirements & Non-Negotiables
- Instant workspace switching via keyboard shortcut (`⌘W`) in < 150ms.
- Granular Role-Based Access Control (`Owner`, `Admin`, `Editor`, `Client Viewer`).
- Complete database isolation via PostgreSQL Row-Level Security (RLS).
- Dedicated client guest links with zero access to billing, settings, or other client workspaces.

---

## 2. Persona B: Marcus Vance — Solo High-Cadence Creator

```
+---------------------------------------------------------------------------------------------------+
|  MARCUS VANCE                                                                                     |
|  Role: Full-Time Tech, AI & Productivity Creator                                                 |
|  Channels: YouTube (820K Subscribers), Instagram (@marcusvance, 440K Followers), Facebook Page    |
|  Publishing Cadence: 2 YouTube Shorts/Day, 1 Longform Video/Week, 2 Instagram Reels/Day           |
|  Monthly Reach: ~4.5 Million Cross-Network Video Views                                           |
+---------------------------------------------------------------------------------------------------+
```

### 2.1 Demographics & Professional Context
- **Age:** 25
- **Location:** Toronto, Canada
- **Background:** Self-taught video creator and software developer; runs a high-cadence solo media company.
- **Tech Stack:** Final Cut Pro, CapCut, Adobe Premiere, Notion, Figma, Google Drive, YouTube Studio, Later (legacy).
- **Core Goals:** Maximize content throughput; maintain a 14-day scheduling buffer; eliminate repetitive manual uploads across platforms.

### 2.2 Marcus's Daily Pain Points
1. **Repetitive Multi-Platform Uploads:** Manually uploading the same vertical 9:16 video to YouTube Studio, Instagram Creator Studio, and Facebook Meta Business Suite takes 45–60 minutes per day.
2. **Slow Cloud Uploads & Video Compression:** Legacy schedulers choke on high-bitrate 4K files or take 10 minutes to render a preview, frequently crashing mid-upload.
3. **Blind Formatting Errors:** Discovering after scheduling that a video title was truncated on mobile or that Instagram cropped a thumbnail awkwardly.

### 2.3 Marcus's Workflows in Rexora
- **Batch Media Ingestion:** Drops 10 high-bitrate video clips directly into the Media Vault with direct Supabase Storage multipart uploads.
- **Omnichannel Content Studio:** Writes his core video hook once, uses Rexora's AI assistant to generate platform-tailored variations (title + tags for YouTube Shorts; caption + hashtags for Instagram Reels), and previews the exact live mobile frames side-by-side.
- **Fast Visual Scheduling:** Drags drafted posts onto the Content Calendar to target peak audience activity slots ("★ Best Time: 18:30").

### 2.4 Technical Requirements & Non-Negotiables
- Direct S3/Supabase Storage resumable multipart uploads with progress bars.
- Live device simulator with 1:1, 4:5, and 9:16 framing validation.
- Fast keyboard navigation (`⌘K` command bar, `⌘Enter` to queue).
- Zero full-screen modal traps; non-blocking contextual inspection drawer.

---

## 3. Persona C: Elena Rostova — Corporate Brand & Compliance Specialist

```
+---------------------------------------------------------------------------------------------------+
|  ELENA ROSTOVA                                                                                    |
|  Role: Head of Corporate Communications & Brand Governance @ Finova Technologies (Series C FinTech)|
|  Channels: Corporate YouTube Channel, Instagram Careers, Corporate Facebook Page                 |
|  Oversight: Legal compliance, regulatory disclosures, public relations, executive communications   |
|  Governance Mandate: Zero unauthorized posts, full cryptographic audit logs, crisis controls     |
+---------------------------------------------------------------------------------------------------+
```

### 3.1 Demographics & Professional Context
- **Age:** 41
- **Location:** London, United Kingdom
- **Background:** 15 years in financial services PR and corporate risk management; holds CIPR and legal compliance certifications.
- **Tech Stack:** Microsoft 365, Jira, Linear, Confluence, Okta, Hootsuite Enterprise (legacy).
- **Core Goals:** Guarantee regulatory compliance; maintain an immutable audit trail; safeguard brand reputation during crises.

### 3.2 Elena's Daily Pain Points
1. **Compliance Risks:** Team members accidentally publishing unvetted financial performance figures or missing mandatory regulatory disclaimers (`#Ad`, `#CapitalAtRisk`).
2. **Lack of Auditability:** Legacy platforms fail to record who modified a post's copy or rescheduled an item, making post-incident investigations impossible.
3. **Crisis Inaction:** During a market event or PR crisis, pausing 50 upcoming scheduled posts across multiple channels requires manually opening each post one by one.

### 3.3 Elena's Workflows in Rexora
- **Immutable Audit Verification:** Reviews the append-only PostgreSQL audit table to inspect every change made to a post, including user UUID, timestamp, previous caption, new caption, and IP address.
- **Threaded Internal Compliance Notes:** Leaves private team notes directly inside the 32% contextual inspection drawer without exposing them publicly.
- **Emergency Channel Freeze Kill-Switch:** Activates a two-step emergency freeze from the Settings panel that instantly halts all outgoing scheduled dispatches across all channels within 2 seconds.

### 3.4 Technical Requirements & Non-Negotiables
- Immutable, append-only PostgreSQL audit log table with row-level integrity.
- Two-factor authentication (2FA) enforcement and active session revocation.
- Real-time comment sentiment flagging (Urgent / Negative) in the Social Inbox.
- WCAG 2.2 Level AA accessibility compliance across all interface controls.

---

## 4. Persona D: David Chen — External Client Reviewer / Stakeholder

```
+---------------------------------------------------------------------------------------------------+
|  DAVID CHEN                                                                                       |
|  Role: VP of Marketing @ Nomad Gear (Horizon Digital's Client)                                   |
|  Relationship: Agency Client Guest Reviewer                                                      |
|  Goal: Review and sign off on Horizon Digital's monthly content batches quickly and painlessly   |
+---------------------------------------------------------------------------------------------------+
```

### 4.1 Demographics & Context
- **Age:** 47
- **Location:** Denver, Colorado
- **Tech Savviness:** Moderate; uses mobile phone and iPad primarily; dislikes complex software menus.

### 4.2 David's Workflows & Needs in Rexora
- Receives a clean magic-link notification: *"Horizon Digital has queued 12 posts for November review."*
- Logs into a stripped-down, branded **Client Guest View** with read-only calendar access and approval checkboxes.
- Can preview posts exactly as they will look on mobile, click "Approve", or leave a inline note: *"Please update product price to $49."*
- Zero visibility into Horizon Digital's other clients, internal agency notes, or billing configurations.


---

## 5. Formal RBAC Access Tiers & Operational Matrix (Prompt 04 Specification)

Rexora maps all user interactions across 5 deterministic access levels:

### 5.1 Access Tier 1: Workspace Owner
- **Primary Persona:** Sarah Jenkins (Agency Growth Director) / Solo Founder
- **Responsibilities:** Legal, commercial, and financial governance of the workspace tenant.
- **Common Tasks:** Workspace creation, subscription plan management, team administrator provisioning, channel OAuth authorization, workspace deletion or ownership transfer.
- **Navigation Scope:** Full access to all 30 screens.
- **Permissions:** Unrestricted (`*.*`).
- **Dashboard Visibility:** Executive Bento command center (high-level revenue/reach, connected channels, team velocity, aggregate engagement).
- **Restricted Actions:** None within the owned workspace.
- **Notifications:** Billing lifecycle alerts, security token expirations, team role elevation notices.

### 5.2 Access Tier 2: Administrator
- **Primary Persona:** Marcus Vance (Brand Social Operations Manager)
- **Responsibilities:** Daily operational management of social channels, team assignments, approval policy enforcement, and client onboarding.
- **Common Tasks:** Invite team members, assign channel permissions, review and override approval queues, configure workspace timezones, connect social accounts.
- **Navigation Scope:** 28 screens (excluding Workspace Billing & Ownership Transfer).
- **Permissions:** `posts.*`, `channels.*`, `team.*`, `media.*`, `analytics.*`, `settings.view`.
- **Dashboard Visibility:** Operational Bento dashboard emphasizing pending approvals, failed dispatches, channel connection health, and weekly publishing cadence.
- **Restricted Actions:** Cannot delete workspace, cannot alter Owner role, cannot access credit card billing credentials.
- **Notifications:** New post submissions for approval, social account token expiration warnings (7-day notice), publishing failures, member join confirmations.

### 5.3 Access Tier 3: Content Editor
- **Primary Persona:** Elena Rostova (Visual Creator & Copywriter)
- **Responsibilities:** Content ideation, post drafting, media asset uploading, multi-platform copy customization, scheduling draft submissions.
- **Common Tasks:** Create posts in Content Studio, generate AI hooks, upload video/image assets to Media Library, format platform-specific captions, respond to social inbox comments.
- **Navigation Scope:** Content Studio, Calendar, Drafts, Media Library, Team Chat, Tasks, Notifications.
- **Permissions:** `posts.create`, `posts.edit_own`, `media.upload`, `media.view`, `chat.*`, `calendar.view`. If approval workflow is active, cannot directly publish (`posts.publish_direct` = false).
- **Dashboard Visibility:** Creator Bento dashboard highlighting assigned drafts, rejected posts requiring revisions, upcoming publishing calendar, and personal publishing stats.
- **Restricted Actions:** Cannot view workspace billing, cannot modify team roles, cannot connect or disconnect social accounts, cannot bypass approval gateways.
- **Notifications:** Content approved or rejected by client/admin, reviewer comments on drafted posts, assigned tasks, direct chat mentions (`@name`).

### 5.4 Access Tier 4: Social Media Analyst
- **Primary Persona:** Data-Driven Social Media Strategist
- **Responsibilities:** Telemetry analysis, post performance benchmarking, audience growth tracking, monthly reporting, campaign ROI presentation.
- **Common Tasks:** Filter analytics by platform, generate custom comparative date-range graphs, identify top-performing content, export branded PDF reports and CSV datasets.
- **Navigation Scope:** Overview, Analytics, Reports, Connected Accounts (read-only), Published Posts (read-only), Activity Log.
- **Permissions:** `analytics.view`, `reports.create`, `reports.export`, `posts.view_published`, `accounts.view`.
- **Dashboard Visibility:** Deep analytical cockpit featuring follower growth delta, engagement rate benchmarks, viral reach multipliers, and platform conversion funnels.
- **Restricted Actions:** Cannot create or edit posts, cannot upload media, cannot modify workspace settings, cannot invite users.
- **Notifications:** Weekly performance digest, anomalous traffic spikes, custom threshold alerts.

### 5.5 Access Tier 5: Viewer / Client Guest
- **Primary Persona:** David Chen (VP of Marketing / Client Stakeholder)
- **Responsibilities:** Stakeholder oversight, brand governance, one-click sign-off on scheduled content, compliance review.
- **Common Tasks:** Open visual calendar, inspect pending posts in contextual drawer, leave feedback notes on media or captions, click "Approve" or "Request Changes".
- **Navigation Scope:** Streamlined review portal: Visual Calendar, Approval Queue, Published Posts, Read-Only Reports.
- **Permissions:** `posts.view`, `posts.approve`, `posts.comment`, `reports.view`.
- **Dashboard Visibility:** High-level summary of upcoming scheduled content, review pending counter, and monthly published recap.
- **Restricted Actions:** Zero access to Content Studio, draft creation, media deletion, team management, chat channels, or settings.
- **Notifications:** Post ready for approval, scheduled post published confirmation, weekly calendar summary.
