# Data Flow

<img src="docs/assets/mascots/astra-protect.webp" alt="Astra, the security guide, beside a glowing shield." width="96" align="right" />

**Astra here.** This page shows what happens to your data: what leaves your device, what stays, who receives it, and how long it is kept.

Every claim below matches the code. Where a flow is implemented but was never run against the real service, it says so.

<br clear="right" />

---

## 1. The short version

| Data | Leaves your device? | Where it goes |
|---|---|---|
| Content you type (captions, tasks, chat) | Yes, when you save | Your Rexora database |
| Source video for the clipper | **No** | Stays in browser memory |
| Microphone audio | **No**, until you export or save | Stays in browser memory |
| Exported clip or voice file | Only if you press save or download | Your device, or your workspace storage |
| Social tokens | Yes, encrypted | `encrypted_social_tokens` table |
| AI prompt text | Only if a provider is configured | That provider, or nowhere |

## 2. Request path

```mermaid
flowchart LR
  B["Browser"] -->|"HTTPS"| N["Next.js route handler"]
  N --> X["Express"]
  X --> V["Zod validation"]
  V --> S["Service"]
  S --> P[("PostgreSQL")]
  S --> ST[("Storage")]
  X --> LOG["Structured logs<br/>no secrets, no bodies"]
```

Request correlation uses an ID. Logs record method, path, status, duration and user ID when known. They do not record tokens, passwords or request bodies.

## 3. Sign-in

```mermaid
sequenceDiagram
  participant U as You
  participant A as Rexora
  participant S as Supabase Auth
  U->>A: email and password
  A->>S: authorize
  S-->>A: access token + refresh token
  A-->>U: HTTP-only cookies
  U->>A: GET /app/:workspace/*
  A->>A: verify JWT signature, audience, expiry
  A->>A: load workspace membership
  A-->>U: workspace shell
```

The access token is never stored in `localStorage`. A legacy demo token is rejected and cleared.

## 4. Connecting a social account

```mermaid
sequenceDiagram
  participant U as You
  participant A as Rexora API
  participant P as Provider
  U->>A: POST /api/v1/social/connect
  A->>A: create state, PKCE challenge
  A-->>U: authorize URL
  U->>P: approve scopes
  P-->>A: callback with code + state
  A->>A: verify state, exchange code
  A->>A: encrypt token (AES-256-GCM)
  A->>A: store in encrypted_social_tokens
  A-->>U: account connected
```

Never executed in this environment: no provider app credentials exist here.

## 5. Publishing lifecycle

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> PENDING_APPROVAL: submit
  PENDING_APPROVAL --> APPROVED: approve
  PENDING_APPROVAL --> DRAFT: request changes
  APPROVED --> SCHEDULED: set time
  SCHEDULED --> PUBLISHING: worker picks job
  PUBLISHING --> PUBLISHED: provider confirms
  PUBLISHING --> FAILED: provider error
  FAILED --> SCHEDULED: retry
  SCHEDULED --> CANCELLED: cancel
```

The worker claims a job with `FOR UPDATE SKIP LOCKED`, so two workers never take the same job. A stuck job is reaped after its lease expires. A failure is recorded with the provider's message; there is no fake success.

## 6. Media upload

```mermaid
flowchart LR
  F["File"] --> V{"Type and size check"}
  V -->|"rejected"| E["Clear error"]
  V -->|"accepted"| SU["Signed URL"]
  SU --> S[("Private bucket")]
  S --> M["media_assets row"]
  M --> L["Media Library"]
```

The bucket is private. Access uses signed URLs with a short expiry.

## 7. What leaves the device for AI

```mermaid
flowchart TD
  T["Your text"] --> Q{"Provider configured?"}
  Q -->|"No"| L["Local rule engine<br/>nothing sent"]
  Q -->|"Local gateway"| O["127.0.0.1 model server"]
  Q -->|"Opt-in cloud"| C["Beichen"]
  O --> R["Result"]
  C --> R
  L --> R
```

Default: nothing leaves the device. A cloud call happens only when an operator sets the credentials, and a missing credential produces an error, not a silent paid fallback.

## 8. Privacy view: who processes what

```mermaid
flowchart TB
  Y["Your device"] -->|"account, content, media metadata"| DB[("Supabase<br/>PostgreSQL + Storage")]
  Y -->|"page requests"| H["Netlify<br/>hosting and CDN"]
  DB -->|"publish calls"| P["YouTube · Instagram · Facebook"]
  Y -->|"only if configured"| AI["AI provider"]
  DB -->|"transactional email, if enabled"| MAIL["Email provider"]
```

Rexora does not run third-party analytics scripts, advertising pixels or session recorders. There is no tracker that follows you across sites.

## 9. Retention in practice

| Data | Retention in code | Note |
|---|---|---|
| Posts, media records, tasks | Until you delete them | No automatic purge |
| Activity log | Kept with the workspace | Audit trail by design |
| Social tokens | Until you disconnect the account | Deleted with the account row |
| Chat messages | Until deleted | Private channels restricted to members |
| Logs | Host retention window | Configured at the host, not by Rexora |
| Clip and voice exports | On your device only | Rexora never sees them unless you save |

No retention period is promised unless a scheduled job implements it. Today, nothing is purged automatically. See [`DATA_RETENTION_POLICY.md`](DATA_RETENTION_POLICY.md).

## 10. Data that never reaches a server

- The video file you open in the clipper.
- Microphone audio before you export or save.
- The local timeline state and undo history.
- Your theme preference, stored locally.

## 11. Deletion

Deleting a workspace removes its rows through cascading foreign keys. Deleting an account is **partly implemented**: the profile row can be removed, but scheduled posts and stored media need to be cancelled and deleted first. The honest state is in [`ACCOUNT_DELETION_POLICY.md`](ACCOUNT_DELETION_POLICY.md).
