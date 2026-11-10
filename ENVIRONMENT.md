# Rexora Environment Configuration Specification

## 1. Overview & Security Mandate

Rexora operates across three distinct operational environments:
1. **Local Development:** Local Vite dev server (`http://localhost:5173`) + local Express API (`http://localhost:3000`).
2. **Staging / Deploy Preview:** Netlify Deploy Previews created per PR, connected to isolated staging Supabase project and sandbox social credentials.
3. **Production:** Netlify live production domain (`https://app.rexora.io`), connected to production Supabase cluster and verified production OAuth apps.

In accordance with Rule 16: **Zero plaintext secrets may ever be committed to version control.**

---

## 2. Environment Variable Master Catalog

```
┌────────────────────────────────────────────────────────────────────────┐
│                   REXORA ENVIRONMENT VARIABLES                         │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Client Environment Variables (VITE_ prefix):                          │
│  ├── VITE_SUPABASE_URL         (Public URL to Supabase project)        │
│  ├── VITE_SUPABASE_ANON_KEY    (Public anonymous JWT for client)       │
│  └── VITE_API_BASE_URL         (Optional proxy base /api/v1)           │
│                                                                        │
│  Server & Netlify Function Secrets (Backend Only):                     │
│  ├── NODE_ENV                  ('production' | 'preview' | 'development')
│  ├── PORT                      (Default 3000 for local standalone)     │
│  ├── DATABASE_URL              (Supavisor transaction pool connection) │
│  ├── SUPABASE_URL              (Backend Supabase endpoint)             │
│  ├── SUPABASE_SERVICE_ROLE_KEY (Elevated service role JWT)             │
│  ├── TOKEN_ENCRYPTION_KEY      (64-char hex key for AES-256-GCM)       │
│  ├── JWT_SECRET                (Secret for platform session tokens)    │
│  ├── GOOGLE_CLIENT_ID          (Google Cloud OAuth Client ID)          │
│  ├── GOOGLE_CLIENT_SECRET      (Google Cloud OAuth Client Secret)      │
│  ├── META_APP_ID               (Meta Developer App ID)                 │
│  ├── META_APP_SECRET           (Meta Developer App Secret)             │
│  └── ALLOWED_ORIGINS           (Comma-separated CORS origins)          │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Environment Template (`.env.example`)

The repository maintains an up-to-date, sanitized `.env.example` in both root and `server/`:

```bash
# ==========================================
# Client Configuration (.env)
# ==========================================
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...
VITE_API_BASE_URL=/api/v1

# ==========================================
# Server Configuration (server/.env)
# ==========================================
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://postgres.xxx:xxx@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJh...
TOKEN_ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
JWT_SECRET=super_secure_jwt_signing_secret_min_32_chars
ALLOWED_ORIGINS=https://app.rexora.io,http://localhost:5173
```
