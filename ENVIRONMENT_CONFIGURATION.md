# Environment Configuration

Two files, two purposes. The browser file holds only public values. The server file holds secrets.

| File | Read by | Commit it? |
|---|---|---|
| `.env.local` | Next.js build and runtime | **Never** |
| `server/.env` | Express API | **Never** |
| `.env.example` | Template for `.env.local` | Yes |
| `server/.env.example` | Template for `server/.env` | Yes |

No value below is a real credential.

## 1. Client variables (`.env.local`)

| Variable | Required | Example | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | `https://rexora-app.netlify.app` | Absolute origin; used for robots, sitemap and OAuth redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | For real auth | `https://<ref>.supabase.co` | Empty means demo mode |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For real auth | `<anon-jwt>` | Public by design; protected by RLS |
| `NEXT_PUBLIC_API_BASE_URL` | No | `/api` | Empty means same origin |
| `NEXT_PUBLIC_API_MODE` | No | `demo` | `demo` renders sample data, `live` calls the API |

## 2. Server variables (`server/.env`)

| Variable | Required | Example | Notes |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | Enables the production secret guard |
| `PORT` | No | `4000` | Standalone server only |
| `API_PREFIX` | No | `/api/v1` | |
| `CORS_ORIGIN` | Yes in production | `https://app.example.com` | Comma separated. No `*`. |
| `PUBLIC_APP_URL` | Yes | `https://app.example.com` | Added to allowed origins automatically |
| `SUPABASE_URL` | Yes | `https://<ref>.supabase.co` | |
| `SUPABASE_ANON_KEY` | Yes | `<anon-jwt>` | |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | `<service-role-jwt>` | Server only. Bypasses RLS. Treat as a master key. |
| `SUPABASE_JWT_SECRET` | Yes | `<32+ chars>` | Verifies session tokens |
| `TOKEN_ENCRYPTION_KEY` | Yes | `<64 hex chars>` | AES-256-GCM for social tokens. Rotating it invalidates stored tokens. |
| `ADMIN_OWNER_EMAIL` | No | `owner@example.com` | First-run owner bootstrap |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For YouTube and Google sign-in | `<id>` / `<secret>` | |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | For GitHub sign-in | `<id>` / `<secret>` | |
| `META_APP_ID` / `META_APP_SECRET` | For Instagram and Facebook | `<id>` / `<secret>` | |
| `OFM_BASE_URL` / `OFM_API_KEY` | No | `http://127.0.0.1:18900/v1` | Local model gateway. Never point production at `127.0.0.1`. |
| `BEICHEN_BASE_URL` / `BEICHEN_API_KEY` | No | `<url>` / `<key>` | Opt-in cloud model. Missing key returns `400 BEICHEN_UNCONFIGURED`. |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | |
| `AUTH_RATE_LIMIT_MAX_REQUESTS` | No | `15` | |

## 3. Rules

1. **`NEXT_PUBLIC_*` is public.** Anything with that prefix is compiled into the browser bundle. Never put a secret there.
2. **The service-role key bypasses RLS.** One leak defeats the whole tenant model.
3. **Rotate the encryption key carefully.** Rotating it makes every stored social token unreadable, so users must reconnect their accounts.
4. **No default secrets in production.** `server/src/config/env.ts` throws on start when a sample value is detected with `NODE_ENV=production`.
5. **One value, one place.** Do not duplicate a secret between the two files.

## 4. Environments

| Environment | Database | Purpose | Data |
|---|---|---|---|
| Local | none, or a local Supabase | Development | Fake only |
| Preview (per pull request) | Separate staging project | Review a change | Fake only |
| Production | Production project | Real users | Real |

Never share a database between preview and production.

## 5. Checking a configuration

```bash
# Is demo mode active? (should print "demo")
grep -q "NEXT_PUBLIC_SUPABASE_URL=." .env.local && echo "live" || echo "demo"
```

```bash
# Does the API report ready?
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4000/api/ready
```

`503` means persistence is not configured. That is the correct, safe answer.

## 6. Netlify

Set the same server values under **Site configuration → Environment variables**. Mark secret values as secret so they are not printed in build logs. The build only needs the client values; the API reads the server values at runtime.
