# Rexora — Self-Hosting Guide (`Free Self-Hosted` Edition)

Rexora runs today in the **`free_self_hosted`** edition: you control your own server, PostgreSQL/Supabase database, media storage, and official social platform OAuth credentials. Managed trial and paid hosted plans remain planned and disabled (`REXORA_HOSTED_INFRA_ENABLED=false`, zero checkout/billing).

---

## 1. Prerequisites

- Node.js `20+` (or `22+` / `26+`) and `npm`
- A PostgreSQL database (Supabase recommended) for persistent multi-user workspaces
- Optional: official OAuth app credentials (Google/YouTube, GitHub) and a Telegram Bot token + private channel ID

---

## 2. Environment Matrix (`SUPABASE_JWT_SECRET` & `TOKEN_ENCRYPTION_KEY`)

| Environment | `NODE_ENV` | Required Secrets | Notes |
| :--- | :--- | :--- | :--- |
| **Local Demo & Automated Tests** | `test` / `development` | None (ephemeral secret generated per process in `server/src/config/env.ts`) | `/demo` works fully in-browser with clearly labeled `Sample data`. |
| **Local Self-Hosted Production Preview** | `production` | `SUPABASE_JWT_SECRET` (≥ 32 chars, unique) + `TOKEN_ENCRYPTION_KEY` (64 hex chars) | Without these two vars, `/api/*` fails closed with **HTTP `500`** by design (`SEC-08` / `SEC-E-003`). |
| **Hosted Production** | `production` | Real `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, unique `SUPABASE_JWT_SECRET`, unique `TOKEN_ENCRYPTION_KEY`, `CORS_ORIGIN`, `PUBLIC_APP_URL`, approved OAuth keys | Keep `REXORA_HOSTED_INFRA_ENABLED=false` until managed billing/infra exist. |

Generate strong local/self-hosted secrets without committing them:

```bash
node -e "console.log('SUPABASE_JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log('TOKEN_ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('hex'))"
```

---

## 3. Installation & Build

```bash
npm install
npm --prefix server install
cp .env.example .env.local
cp server/.env.example server/.env
# Fill in your own values inside .env.local and server/.env (never commit)
npm run build
```

Run database migrations in `supabase/migrations/` in chronological order against your Supabase/PostgreSQL project before starting production traffic.

---

## 4. Storage Hub Setup

Open **Settings → Connected Devices** as a Workspace Owner or Admin.

### A. Local Filesystem (Active)
- Set `REXORA_LOCAL_STORAGE_DIR` in `server/.env` to an operator-owned directory (defaults to a scoped workspace folder).
- Arbitrary host paths cannot be supplied over HTTP (`localConfigSchema` rejects `rootDir`).
- Enforces path traversal blocking, symlink blocking, MIME/magic-byte validation, SHA-256 digests, and atomic temp-file writes.

### B. Telegram Bot Channel (Active — Official Bot API)
- Create a bot via `@BotFather`, add it as admin to a **private channel**, and enter the Bot Token and numeric channel ID (`-100...`) in **Settings → Connected Devices**.
- Tokens are encrypted at rest using AES-256-GCM (`TOKEN_ENCRYPTION_KEY`) and cleared from browser state immediately upon submission.
- **Exact API Limits:** `50 MB max upload · 20 MB max download · Quota unavailable from API`.

### C. TeraBox (Pending Official API Approval)
- Remains intentionally disabled (`Official API pending`) awaiting approved enterprise API credentials (`https://www.terabox.com/integrations`).
- Rexora does not support password login, browser cookie import, or web scraping.

---

## 5. Backup & Upgrade Procedures

### Backups
1. **Database:** Schedule automated `pg_dump` or Supabase Point-in-Time / daily backups covering all tenant tables and RLS policies.
2. **Encryption key:** Store `TOKEN_ENCRYPTION_KEY` in a secure secret manager (losing or rotating it without re-encryption invalidates stored provider/Telegram tokens).
3. **Local media:** Back up `REXORA_LOCAL_STORAGE_DIR` alongside the database snapshot so metadata and file refs stay consistent.

### Upgrades
1. Back up database + `REXORA_LOCAL_STORAGE_DIR`.
2. Pull the target release tag/commit (`git fetch && git checkout <tag>`).
3. Install dependencies (`npm install && npm --prefix server install`).
4. Review and apply any new SQL files in `supabase/migrations/`.
5. Run verification (`npm run typecheck`, `npm --prefix server test`, `npm run build`) and restart the server.

---

## 6. Known Platform Limits

- YouTube is the sole connector with live API upload transport wired; Meta/TikTok/X/LinkedIn/Twitch return honest unconfigured errors (`501`) until official app approvals and OAuth keys are provisioned.
- Creative Studio video clipping runs locally inside the user's browser and requires no cloud rendering worker.
- Do not enable `REXORA_BASIC_TRIAL_ENABLED` or `REXORA_PAID_HOSTED_ENABLED` unless managed hosting and billing infrastructure are deployed.
