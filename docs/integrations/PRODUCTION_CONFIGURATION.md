# Rexora Production Infrastructure & Platform Configuration

## 1. Production Topology & Services

| Service Tier | Provider | Configuration Standard | Sizing / Sku |
| :--- | :--- | :--- | :--- |
| **Frontend CDN** | Netlify Enterprise CDN | Anycast CDN, HTTP/2 & HTTP/3, TLS 1.3 | Global Edge |
| **Serverless API** | Netlify Functions | AWS Lambda (Node.js 20.x runtime, 1024 MB RAM, 26s timeout) | Multi-Region |
| **Scheduled Worker** | Netlify Scheduled Functions | Cron schedule `*/5 * * * *` (Every 5 minutes, UTC) | Serverless Cron |
| **Primary Database** | Supabase Managed PostgreSQL | PostgreSQL 15, Supavisor Connection Pooler, 7-Day PITR | 2 vCPU, 8 GB RAM |
| **Media Storage** | Supabase Storage (S3-compatible) | Private bucket `rexora-media`, direct presigned upload URLs | S3 Object Store |
| **Realtime Engine** | Supabase Realtime | WebSocket cluster, tenant-isolated broadcast channels | WebSockets |
| **DNS & Edge Security** | Cloudflare / Netlify DNS | DNSSEC enabled, DDoS mitigation, WAF rule set | Enterprise DNS |

---

## 2. Production Domain & SSL/TLS Configuration

- **Primary Production Domain:** `https://app.rexora.io`
- **API Base Path:** `https://app.rexora.io/api/v1`
- **SSL Certificate:** Auto-renewing Let's Encrypt / DigiCert Wildcard Certificate with 2048-bit RSA / 256-bit ECC key.
- **TLS Version:** TLS 1.3 mandated; TLS 1.0 and 1.1 disabled at edge CDN.
- **HSTS Enforcement:** `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`.

---

## 3. Third-Party Platform App Configuration

### Google Cloud Console (YouTube API)
- **Project Name:** `rexora-production`
- **Authorized JavaScript Origins:** `https://app.rexora.io`
- **Authorized Redirect URIs:** `https://app.rexora.io/api/v1/auth/social/youtube/callback`
- **Scopes Requested:** `youtube.upload`, `youtube.readonly`, `yt-analytics.readonly`

### Meta for Developers (Instagram & Facebook)
- **App Name:** `Rexora Social Operations`
- **App Type:** Business App
- **Valid OAuth Redirect URIs:**
  - `https://app.rexora.io/api/v1/auth/social/instagram/callback`
  - `https://app.rexora.io/api/v1/auth/social/facebook/callback`
- **Permissions:** `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`
