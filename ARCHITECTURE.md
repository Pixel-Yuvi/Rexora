# How Rexora is built

<img src="docs/assets/mascots/nova-explain.webp" alt="Nova, the technical guide, pointing at a diagram." width="96" align="right" />

I drew this page from the source, not from a plan. Every diagram below matches code that is in the repository today. Where something is missing, I say so.

The deeper notes are in [`docs/architecture/`](docs/architecture/). Flows and privacy are in [`PRIVACY.md`](PRIVACY.md).

<br clear="right" />

## 1. One deployment, two runtimes

Rexora is a single Next.js application. I mount the Express API inside the Next.js route handler with `serverless-http`, so one build serves the screens and the REST API.

```mermaid
flowchart TB
  subgraph Browser
    A["Next.js App Router<br/>server and client components"]
    B["WebCodecs video engine"]
    C["Web Audio engine"]
  end

  subgraph Deploy["Single deployment (Netlify or Node)"]
    D["route.ts<br/>/api/[[...slug]]"]
    E["Express app<br/>createApp()"]
    F["Middlewares<br/>auth · rbac · rate limit · validate · logging"]
    G["13 controllers"]
    H["Services and repositories"]
    I["Scheduler worker<br/>publish queue"]
  end

  subgraph External
    J[("PostgreSQL<br/>Supabase")]
    K[("Object storage<br/>private bucket")]
    L["YouTube / Instagram / Facebook"]
    M["AI provider<br/>local or opt-in"]
  end

  A -->|"fetch /api/v1/*"| D --> E --> F --> G --> H
  H --> J
  H --> K
  I --> J
  I --> L
  G --> M
  B --> A
  C --> A
```

The files to open first: `src/app/api/[[...slug]]/route.ts`, `server/src/app/createApp.ts`, `server/src/routes/v1Router.ts`.

## 2. Browser to backend

The browser never talks to PostgreSQL for application data. It calls `/api/v1/*`, and the Express layer decides what is allowed.

```mermaid
sequenceDiagram
  participant U as Browser
  participant N as Next route handler
  participant X as Express API
  participant S as Service
  participant P as PostgreSQL

  U->>N: GET /api/v1/workspaces/:id/posts
  N->>X: serverless-http event
  X->>X: authMiddleware verifies JWT
  X->>X: rbacGuard checks workspace role
  X->>X: validateRequest (Zod)
  X->>S: listPosts(workspaceId, user)
  S->>P: SELECT ... WHERE workspace_id = $1
  P-->>S: rows (RLS applied)
  S-->>X: domain objects
  X-->>N: 200 JSON
  N-->>U: response
```

Two checks matter here: `rbacGuard` in Express and row-level security in PostgreSQL. If one is bypassed, the other still holds.

## 3. Workspaces and roles

A workspace is the tenant boundary. One person can hold a different role in each workspace.

```mermaid
flowchart LR
  U["User<br/>profiles"] --> M["workspace_members<br/>role + status"]
  M --> W["workspaces"]
  W --> P["posts · media · chat · analytics"]
  W --> I["workspace_invitations"]
  M --> R{"Role"}
  R --> O["owner"]
  R --> AD["admin"]
  R --> ED["editor"]
  R --> AN["analyst"]
  R --> V["viewer"]
```

| Capability | owner | admin | editor | analyst | viewer |
|---|---|---|---|---|---|
| Delete workspace | yes | no | no | no | no |
| Manage members | yes | yes | no | no | no |
| Connect social accounts | yes | yes | no | no | no |
| Create and edit content | yes | yes | yes | no | no |
| Approve content | yes | yes | no | no | no |
| Schedule and publish | yes | yes | yes | no | no |
| View analytics | yes | yes | yes | yes | yes |
| Comment | yes | yes | yes | yes | yes |

The rules are enforced by `rbacGuard` in `server/src/middlewares/rbacGuard.ts` and by row-level security in `supabase/migrations/`. See [`SECURITY.md`](SECURITY.md).

## 4. Database shape

Twenty-eight tables across twelve migrations. Column-level detail is in [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md).

```mermaid
erDiagram
  profiles ||--o{ workspace_members : "is member"
  workspaces ||--o{ workspace_members : "has"
  workspaces ||--o{ workspace_settings : "configures"
  workspaces ||--o{ workspace_invitations : "invites"
  workspaces ||--o{ social_accounts : "connects"
  social_accounts ||--|| encrypted_social_tokens : "secures"
  workspaces ||--o{ posts : "owns"
  posts ||--o{ post_targets : "dispatches to"
  posts ||--o{ post_versions : "revisions"
  post_targets ||--o{ publishing_jobs : "queued as"
  posts ||--o{ comments : "discussed in"
  workspaces ||--o{ media_folders : "organises"
  media_folders ||--o{ media_assets : "contains"
  workspaces ||--o{ chat_channels : "hosts"
  chat_channels ||--o{ chat_messages : "contains"
  chat_channels ||--o{ chat_channel_members : "joined by"
  workspaces ||--o{ analytics_snapshots : "records"
  posts ||--o{ analytics_metrics : "measures"
  workspaces ||--o{ notifications : "notifies"
  workspaces ||--o{ activity_logs : "audits"
  workspaces ||--o{ tasks : "tracks"
  workspaces ||--o{ workspace_access_requests : "requests"
  workspaces ||--o{ creative_projects : "projects"
```

## 5. Media upload

Files go from the browser straight to storage with a short-lived signed URL. The API never carries the file bytes.

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant S as Object storage
  participant D as PostgreSQL

  U->>A: POST /api/v1/media/upload-url
  A->>A: check role (editor or higher)
  A->>A: check path, size and MIME type
  A-->>U: signed URL + expiry
  U->>S: PUT file bytes
  S-->>U: 200
  U->>A: POST /api/v1/media (register asset)
  A->>D: INSERT media_assets
  A-->>U: asset record
```

The bucket is private and the signed URLs are short-lived. The browser never holds a permanent object URL.

## 6. Video clipping

The clipper never uploads the source video. Decoding, analysis, rendering and muxing all happen in the tab.

```mermaid
flowchart LR
  F["Local file<br/>mp4 · mov · webm · m4v"] --> W["Worker<br/>100 ms RMS envelope"]
  F --> V["VideoDecoder<br/>VideoEncoder"]
  W --> T["Timeline<br/>trim · split · reorder"]
  T --> C["Canvas2D<br/>reframe + subtitles"]
  C --> E["VideoEncoder H.264"]
  F --> AU["AudioEncoder AAC"]
  E --> M["mp4-muxer<br/>MP4 container"]
  AU --> M
  M --> D["Download<br/>or Media Library"]
```

Two limits are real: H.264 and AAC encoding depend on browser codec support, and long files use a lot of memory. Ingest stops at 500 MB per file.

## 7. Voice Studio

```mermaid
flowchart LR
  MIC["Microphone<br/>explicit click"] --> G["GainNode"]
  G --> SPLIT["Split"]
  SPLIT --> VIZ["AnalyserNode<br/>oscilloscope"]
  SPLIT --> DSP["OfflineAudioContext<br/>Biquad + Compressor"]
  DSP --> MIX["Track mixdown<br/>voice · layer · music · SFX"]
  MIX --> WAV["16-bit PCM WAV writer"]
  MIX --> WEBM["MediaRecorder WebM"]
```

Recording starts only after a click. There is no background listening and no automatic permission prompt.

## 8. AI routing

```mermaid
flowchart TD
  R["POST /api/v1/ai/creative-assist"] --> D{"Local rule engine"}
  D -->|"default"| L["Deterministic analysis<br/>no network"]
  D -->|"OFM_BASE_URL set"| O["Local model server<br/>127.0.0.1"]
  D -->|"explicit opt-in"| B["Beichen provider"]
  O -->|"unavailable"| L
  B -->|"not configured"| X["400 BEICHEN_UNCONFIGURED"]
```

The default path is local to the machine. A cloud provider is used only when an operator configures one, and a misconfigured provider fails loudly instead of quietly falling back to a paid service.

## 9. Agent and MCP surface

```mermaid
flowchart LR
  subgraph Agents
    A1["Coding agent"]
    A2["AI council runner"]
  end
  subgraph Rexora
    M1["MCP handler<br/>server/src/mcp"]
    M2["AI council script<br/>scripts/ai-council.mjs"]
    R["/api/v1"]
  end
  A1 --> M1 --> R
  A2 --> M2 --> R
  A2 --> L["Local model gateway"]
```

The MCP handler ships with the server. The council script is a local developer tool. Neither is needed to run the product.

## 10. Deployment

```mermaid
flowchart TB
  G["GitHub<br/>Pixel-Yuvi/Rexora (public)"] --> CI["GitHub Actions<br/>lint · typecheck · tests · build"]
  CI --> P["Preview deploy"]
  CI --> PR["Production deploy<br/>tag rexora-v*"]
  PR --> N["Netlify<br/>Next.js runtime"]
  N --> API["/api route handler"]
  API --> DB[("Supabase PostgreSQL")]
  API --> ST[("Supabase Storage")]
  N --> U["Users"]
  D["rexora.io<br/>A2 Hosting, separate site"] -.->|"links to the app"| N
```

There is no Cloudflare in the path today. See [`docs/audits/CLOUDFLARE_SECURITY_AUDIT.md`](docs/audits/CLOUDFLARE_SECURITY_AUDIT.md).

Both deploy workflows start with a credential check. Without the Netlify secrets they stop and say that nothing was deployed, instead of showing a red cross on every change.

## 11. Security boundaries

```mermaid
flowchart TB
  subgraph Public["Public zone"]
    L["/login"]
    T[("Auth provider")]
  end
  subgraph Auth["Authenticated zone"]
    APP["/app/:workspace/*"]
    API["/api/v1/*"]
  end
  subgraph Tenant["Tenant zone"]
    W1["Workspace A data"]
    W2["Workspace B data"]
  end
  subgraph Secret["Server-only zone"]
    SR["Service-role key"]
    EK["Token encryption key"]
    JT["JWT secret"]
  end
  L --> T -->|"JWT in HTTP-only cookie"| APP
  APP --> API
  API -->|"role check + RLS"| W1
  API -->|"role check + RLS"| W2
  API -.->|"never to browser"| Secret
```

The browser never receives the service-role key, the encryption key or a social token.

## 12. What I chose not to do

- No microservices. One deployable unit.
- No server-side video encoding. Encoding is on-device only.
- No message broker. The queue is a PostgreSQL table.
- No Redis. Rate limits are counted in memory, so a multi-instance deployment needs a different store.
- No Cloudflare or WAF layer yet.
- No second database. Reads and writes go to one PostgreSQL cluster.

Two features do not follow the database pattern yet. The two-factor records and the account-deletion requests live in memory, in `server/src/database/repository.ts`, so they reset when the server restarts. Moving them into Postgres is on the [roadmap](ROADMAP.md).
