# Deployment Guide

## 1. How Rexora is deployed today

| Piece | Where |
|---|---|
| Web app and API | Netlify, using the official Next.js runtime |
| Database and storage | Supabase |
| CI | GitHub Actions (`ci.yml`) |
| Previews | GitHub Actions (`deploy-preview.yml`) |
| Production | GitHub Actions on a `rexora-v*` tag (`deploy-production.yml`) |
| Live demo | `https://rexora-app.netlify.app` |
| Marketing site | `rexora.io`, hosted separately at A2 Hosting |

There is no Cloudflare in front today. See [`docs/audits/CLOUDFLARE_SECURITY_AUDIT.md`](docs/audits/CLOUDFLARE_SECURITY_AUDIT.md).

## 2. Build settings

From `netlify.toml`:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `.next` |
| Functions directory | `netlify/functions` |
| Node version | 20 |
| npm flag | `--legacy-peer-deps` |

`npm run build` builds the Express server first, then the Next.js app. The API route handler needs `server/dist` to exist at build time.

## 3. Environment variables

Set every value from [`ENVIRONMENT_CONFIGURATION.md`](ENVIRONMENT_CONFIGURATION.md) in **Site configuration → Environment variables**. Mark secrets as secret.

Minimum for a working production deploy:

```
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_JWT_SECRET
TOKEN_ENCRYPTION_KEY
PUBLIC_APP_URL
```

Without the Supabase values the deploy still builds and serves the labelled demo.

## 4. First deploy

1. Create the Netlify site and connect the repository.
2. Add the environment variables.
3. Deploy. The first build takes a few minutes.
4. Open `/api/health`. It must return `200`.
5. Open `/api/ready`. `200` means persistence is configured; `503` means it is not.
6. Open `/robots.txt` and `/sitemap.xml`. Both must return `200`.
7. Sign in and create one draft, then delete it.

## 5. Deploying a change

1. Open a pull request. `ci.yml` runs lint, typecheck, both test suites and the build.
2. Merge to `main` after the checks pass.
3. For production, create a `rexora-v*` tag. `deploy-production.yml` builds and deploys.

Do not deploy straight from a laptop to production.

## 6. Security headers

Set in three places, kept in step:

- `netlify.toml` (`[[headers]]`)
- `next.config.mjs` (`headers()`)
- `public/_headers`

They define CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` and `Permissions-Policy` with `microphone=(self)`.

If you change one, change all three. A mismatch broke microphone access once already.

## 7. Caching

Hashed build assets under `/_next/static/*` are cached for a year as immutable. HTML is not cached long. Do not add a long cache rule for HTML; it hides new deploys.

## 8. Rollback

1. Netlify keeps every deploy. Use **Deploys → previous deploy → Publish deploy**.
2. A database migration is not rolled back by a code rollback. `20261110000004_rollback_procedures.sql` documents the reverse steps.
3. Record the rollback and its reason in the operations log.

## 9. Health checks

| Path | Meaning | Expected |
|---|---|---|
| `/api/health` | Process is alive | `200` |
| `/api/ready` | Dependencies are usable | `200`, or `503` which is intentional |

Point any uptime monitor at `/api/ready`, and alert on `503`.

## 10. Scheduled publishing

The worker is a Netlify scheduled function (`netlify/functions/scheduler.ts`). It runs on a fixed interval and drains the queue.

If the queue stops moving:

1. Check the function logs.
2. Confirm `SUPABASE_*` values exist in the function environment.
3. Look for jobs stuck in `PUBLISHING` past their lease.
4. Do not mass-reset jobs; the lease reaper handles them.

## 11. Checklist before a public release

- [ ] CI green on `main`
- [ ] `/api/health` and `/api/ready` correct
- [ ] `/robots.txt` and `/sitemap.xml` present
- [ ] Security headers present on an HTML response
- [ ] No secret in the build log
- [ ] Migrations applied, in order, with a backup
- [ ] Demo badge visible when no credentials are set
- [ ] Documentation screenshots regenerated if the UI changed
