# Privacy Policy

**Status: DRAFT — not reviewed by a lawyer.**
**Last updated:** 2026-12-11
**Applies to:** the Rexora web application and the public demo.

> This document is written from what the code actually does. It is not a substitute for legal advice. Fields that need a legal entity, jurisdiction or contact address are marked `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`.

---

## 1. Who is responsible

The controller of your data is the operator of the Rexora deployment you use.

- Legal entity: `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`
- Registered address: `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`
- Privacy contact: `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`

If you use the public demo at `rexora-app.netlify.app`, read section 9 first: the demo stores almost nothing.

## 2. What we collect

| Category | Examples | Why |
|---|---|---|
| Account data | Email address, display name, avatar URL, timezone, theme | To sign you in and show your workspace |
| Workspace data | Workspace name, slug, settings, member roles | To run a multi-tenant workspace |
| Content | Posts, captions, per-channel overrides, comments, tasks, chat messages | To store and publish what you write |
| Media | File name, size, type, storage path | To show the library and publish files |
| Social account data | Platform, account name, account ID, granted scopes, token health | To publish and read analytics |
| Social tokens | Encrypted at rest with AES-256-GCM | To act on your behalf, only when you ask |
| Analytics | Reach, engagement and follower figures returned by a platform | To show performance |
| Technical logs | Request path, status, duration, correlation ID, user ID | To operate and debug the service |

We do **not** collect: payment card data, government identity documents, precise location, biometric data, or health data.

## 3. What stays on your device

- The video file you open in the clipper.
- Microphone audio until you export or save it.
- Timeline state, undo history, theme preference, and the demo sandbox flag.

These never reach a server unless you press save.

## 4. Cookies and local storage

| Name | Purpose | Type |
|---|---|---|
| `rexora_sb_access_token` | Session token | HTTP-only cookie |
| `rexora_sb_refresh_token` | Session refresh | HTTP-only cookie |
| `rexora_sandbox_active` | Marks the demo session | Session storage |
| `rexora-theme-preference` | Dark, light or system | Local storage |

No advertising or cross-site tracking cookie is set. See [COOKIE_POLICY.md](COOKIE_POLICY.md).

## 5. Who processes your data

| Processor | Role | Data |
|---|---|---|
| Supabase | Database, authentication, file storage | All application data |
| Netlify | Hosting, CDN, server logs | Request metadata, IP address |
| Google (YouTube) | Publishing and analytics, when you connect | Content you publish, tokens |
| Meta (Instagram, Facebook) | Publishing and analytics, when you connect | Content you publish, tokens |
| AI provider | Text you send for assistance, only if configured | The prompt text |

Full list with purposes: [THIRD_PARTY_PROCESSORS.md](THIRD_PARTY_PROCESSORS.md).

## 6. What we do not do

- We do not sell your data.
- We do not run advertising pixels or third-party analytics scripts.
- We do not read your private messages except where the code must display them to workspace members.
- We do not use your content to train a model.
- We do not claim end-to-end encryption. Data is encrypted in transit with HTTPS, and social tokens are encrypted at rest. Ordinary content is not end-to-end encrypted.

## 7. How long we keep it

| Data | Retention |
|---|---|
| Posts, media records, tasks, chat | Until you delete them. No automatic purge. |
| Social tokens | Until you disconnect the account |
| Activity log | For the life of the workspace, by design |
| Server logs | The hosting provider's window |
| Deleted workspace | Rows removed by cascade |

We do not promise a fixed deletion period, because no scheduled purge job exists yet. See [DATA_RETENTION_POLICY.md](DATA_RETENTION_POLICY.md).

## 8. Your rights

Depending on your jurisdiction you may ask to see, correct, export or delete your data, or object to processing.

- **Access and correction:** partly available in the app today.
- **Export:** not yet automated. Request it from the operator. `Planned`
- **Deletion:** workspace deletion is available; full account deletion is not yet self-service. See [ACCOUNT_DELETION_POLICY.md](ACCOUNT_DELETION_POLICY.md).
- **Complaint:** you may complain to your local data-protection authority.

## 9. The public demo

The demo at `rexora-app.netlify.app` is open to anyone.

- It shows a fixed demo workspace with **sample data**. No real customer data is used.
- The sandbox flag is stored in your browser session, not on a server.
- Do not type real personal or confidential information into the demo. It is not a private space.
- Screenshots in this repository were captured from a local build with the same sample data.

## 10. Children

Rexora is not intended for anyone under 16, and we do not knowingly collect their data.

## 11. Changes

If this policy changes in a way that affects you, the change will be announced in the repository and in the application. The date at the top always reflects the current version.

## 12. Contact

Privacy questions: `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`.
Security problems: see [SECURITY.md](SECURITY.md).
