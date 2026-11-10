# Rexora Netlify Production Deployment Architecture

## 1. Architectural Overview & Topology

Rexora is deployed as a high-performance hybrid application on **Netlify**:
1. **Frontend Client:** Built using Vite 6 + React 19 + TypeScript, outputting optimized static HTML/CSS/JS bundles to `dist/`, served globally across Netlify's Multi-Cloud Edge CDN.
2. **Backend API:** Built on Node.js + Express, wrapped into serverless handlers via `serverless-http` and deployed as Netlify Functions in `netlify/functions/api.ts`.
3. **Scheduled Automation Worker:** Configured in `netlify/functions/scheduler.ts` as an automated scheduled background function executing cron ticks every 5 minutes for job reaping and batch publishing.
4. **Relational Database & Realtime:** Supabase PostgreSQL with transaction connection pooling (Supavisor) and WebSocket broadcast streaming.
5. **Direct Media Storage:** Direct-to-storage presigned uploads to private Supabase Storage buckets.

```
                         [Client Browser]
                                │
                                ▼
                   Netlify Edge CDN (Global Anycast)
                    ├── Static Assets (/* -> dist/)
                    └── API Rewrites (/api/* -> /.netlify/functions/api)
                                │
                                ▼
                    Netlify Serverless Function
                     (netlify/functions/api.ts)
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
Supabase Database       Supabase Realtime       Social Platform APIs
(PostgreSQL + RLS)         (WebSockets)        (YouTube, IG, Facebook)
```

---

## 2. API Rewriting & SPA Fallback Configuration

Netlify routes requests according to top-to-bottom rules codified in [`netlify.toml`](file:///C:/Users/Yuvraj/Desktop/Rexora-GroundUp/netlify.toml) and [`public/_redirects`](file:///C:/Users/Yuvraj/Desktop/Rexora-GroundUp/public/_redirects):

```toml
# 1. API Proxy to Netlify Functions (Force rewrite)
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200
  force = true

# 2. SPA pushState history fallback (Serves index.html for clean URLs)
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 3. Environment Variables & Context Separation

Netlify environment variables are strictly scoped per deploy context:

| Variable Name | Required Scope | Production Value | Deploy Preview / Staging | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | Builds & Functions | `production` | `preview` | Runtime execution mode |
| `DATABASE_URL` | Functions | `postgresql://...:6543/postgres?pgbouncer=true` | Staging Supabase DB URL | Supabase transaction pooler |
| `SUPABASE_URL` | Builds & Functions | `https://rexora-prod.supabase.co` | `https://rexora-stage.supabase.co` | Supabase API endpoint |
| `SUPABASE_ANON_KEY` | Builds | `eyJh...` (Public JWT) | Staging anon key | Client-side public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Functions (Secret) | Production Service Role | Staging Service Role | Backend elevated access |
| `TOKEN_ENCRYPTION_KEY` | Functions (Secret) | 64-character hex key | Staging 64-char hex key | AES-256-GCM token encryption |
| `GOOGLE_CLIENT_ID` | Functions | `...apps.googleusercontent.com` | Sandbox Client ID | YouTube Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Functions (Secret) | Production Google Secret | Sandbox Secret | YouTube OAuth token exchange |
| `META_APP_ID` | Functions | Production Meta App ID | Sandbox Meta App ID | Instagram/Facebook OAuth |
| `META_APP_SECRET` | Functions (Secret) | Production Meta Secret | Sandbox Meta Secret | Instagram/Facebook token exchange |

---

## 4. Deployment Verification Checklist

Before publishing to production:
1. Verify Netlify production deploy context branch: `main`.
2. Confirm zero client-prefixed secrets (`VITE_SECRET`, `VITE_KEY`) exist in client source.
3. Verify that `netlify/functions` is outside the published `dist/` directory.
4. Confirm SSL/TLS certificate is active and HSTS header is enabled (`max-age=31536000`).
5. Open live deployed preview URL and test authentication, route transitions, and API `/health` probe.
