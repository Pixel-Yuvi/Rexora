# Supabase Setup

How to point Rexora at a PostgreSQL database, with the safety steps that prevent damage.

> **Read this first.** Applying migrations to a database that already holds data can be destructive. Take a backup. Do not run anything against production without the owner's approval.

## 1. Create a project

1. Create a project at <https://supabase.com/dashboard>.
2. Choose a region close to your users.
3. Copy the project URL and the **anon** key from **Settings → API**.
4. Keep the **service-role** key on the server only. Never put it in a `NEXT_PUBLIC_*` variable.

## 2. Client values

Add to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
NEXT_PUBLIC_APP_URL=http://localhost:5173
NEXT_PUBLIC_API_MODE=live
```

## 3. Server values

Add to `server/.env`:

```bash
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_JWT_SECRET=<jwt-secret-from-settings-api>
TOKEN_ENCRYPTION_KEY=<64-hex-chars>
PUBLIC_APP_URL=http://localhost:5173
```

Generate the encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The server refuses to start in production with the sample keys.

## 4. Apply the schema

**Option A — Supabase CLI (recommended)**

```bash
supabase link --project-ref <your-project-ref>
supabase db push --dry-run     # inspect first
supabase db push
```

**Option B — SQL editor.** Paste each migration in file-name order, `0001` first. Never reorder them; later migrations alter objects created earlier.

**Option C — psql.**

```bash
psql "$DATABASE_URL" -f supabase/migrations/20261110000001_core_schema.sql
```

Always with a backup taken first.

## 5. Storage

1. Create a private bucket named `rexora-media`.
2. Keep it private. Access goes through short-lived signed URLs.
3. Add object policies that limit each path to the owning workspace.
4. Do not make the bucket public to "fix" a broken image.

## 6. Auth settings

| Setting | Value | Why |
|---|---|---|
| Email confirmation | On for production | Prevents unverified accounts |
| Leaked password protection | On | Blocks known-breached passwords |
| JWT expiry | 1 hour | Limits the damage of a stolen token |
| Refresh token rotation | On | Detects replay |
| Redirect URLs | Your app origin plus `/auth/callback` | Blocks open redirects |

## 7. Verify

```bash
npm run build
npm run start:backend     # terminal 1
npm run dev               # terminal 2
curl -i http://localhost:4000/api/health
curl -i http://localhost:4000/api/ready
```

`/api/health` returns `200`. `/api/ready` returns `200` with configured persistence, and **`503`** when it is missing. That failure is deliberate: the app must not pretend to be ready.

## 8. After setup

1. Sign up your own account through `/login`.
2. Confirm a `profiles` row exists.
3. Create a workspace; confirm you are the `owner` in `workspace_members`.
4. Create a draft post; confirm the row and its `post_targets`.
5. Try to read another workspace's post through the API. You must get `404`, not data.

If step 5 returns data, stop and treat it as a security incident.

## 9. Backups

- Enable scheduled backups on the project.
- Before any migration, export the schema and the data.
- A restore is an operator action. Record it in the operations log.

## 10. Common problems

| Symptom | Cause | Fix |
|---|---|---|
| `/api/ready` returns 503 | No credentials, or the app is in demo mode | Set the environment values and restart |
| Sign-in returns 401 | Wrong JWT secret | Copy the secret from **Settings → API** |
| Sign-in works, data is empty | RLS blocks the query | Check the membership row exists |
| Upload fails | Bucket missing or policies deny the path | Check the bucket name and object policy |
| Migration error on `008` | Earlier migrations not applied | Apply in order |
