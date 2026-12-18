# REXORA — Independent Security Review (2026-12-13)

**Scope:** `/server/src` (Express API), `/supabase/migrations` (all 11 migrations, through `20261209000011`), `/src` (Next.js client).
**Method:** source-level re-verification against `docs/security/SECURITY_FINDINGS.md` (2026-11-11) + new attack-path analysis. Automated: `npm run typecheck` (root) clean, `npm test` (server) passing, `npm audit --omit=dev` = 0 vulnerabilities (root and server).
**Evidence class:** every finding below is code-read and cited. None was executed against a live Supabase project, so exploitability that depends on PostgREST exposure or RLS runtime behaviour is marked **UNVERIFIED-RUNTIME**.

---

## 1. Executive summary

The 2026-11-11 baseline's Critical/High items (SEC-01, SEC-02, SEC-04, SEC-05, SEC-06, SEC-09) are confirmed fixed in source. Two new high-impact issues were found:

1. **NEW-01 (Critical):** a `SECURITY DEFINER` RPC, executable by any authenticated user, promotes the caller to **workspace owner** using a caller-supplied email argument. The intended allowlist check is self-satisfying.
2. **NEW-02 (High):** TOTP 2FA is stored only in the in-process array `db.twoFactorRecords` and is only checked on `/auth/sign-in`. It does not survive restart, is not shared across instances, and is not enforced on `/auth/supabase/session` or the OAuth exchange path.

Plus one medium auth flaw (refresh JWT accepted as an access token, no revocation), one medium TOCTOU/metadata-spoofing flaw in media confirmation, one information-disclosure endpoint, and two functional/defence-in-depth defects.

---

## 2. Findings

| ID | Severity | Title | Primary evidence | Runtime proof |
| :-: | :-: | :--- | :--- | :-: |
| **NEW-01** | **CRITICAL** | RPC lets any authenticated user self-promote to workspace `owner` | `20261201000006_access_control_and_profiles_sync.sql` L160, L249–254, L328–329 | UNVERIFIED-RUNTIME |
| **NEW-02** | **HIGH** | 2FA is in-memory only and skipped on non-password sign-in paths | `repository.ts` L515; `authService.ts` L302–303, L1129–1153; `authController.ts` `verifySupabaseSession`; no `two_factor` table in any migration | UNVERIFIED-RUNTIME |
| **NEW-03** | **MEDIUM-HIGH** | 30-day refresh JWT is accepted as an access token and cannot be revoked | `authService.ts` L261–264; `authMiddleware.ts` verify + `sub` only; `authController.ts` L205–215 | Code-proven |
| **NEW-04** | **MEDIUM** | `POST /media/confirm` trusts client MIME/size and object existence | `mediaService.ts` L22–65; `mediaRoutes.ts` confirm schema | Code-proven |
| **NEW-05** | **MEDIUM** | Unauthenticated readiness probe returns raw database error text | `healthController.ts` L39–47, L64–65; `createApp.ts` L63–64 | Code-proven |
| **NEW-06** | **LOW-MED** | Private-channel membership split: API uses `member_ids`, RLS uses `chat_channel_members` | `persistentRepositories.ts` L1689, L1751–1761; `20261208000010`; RLS `20261206000008` L300–355 | UNVERIFIED-RUNTIME |
| **NEW-07** | **LOW** | CORS `allowedHeaders` omits `X-CSRF-Token`; client never sends it | `createApp.ts` L52; no `csrf` reference anywhere in `/src` | Code-proven |
| **NEW-08** | **LOW** | In-memory rate limiter + `trust proxy: 1` (known B-14) | `rateLimiter.ts`; `createApp.ts` L12 | Code-proven |

---

### NEW-01 — CRITICAL — Authenticated self-promotion to workspace owner (SQL)

`resolve_my_workspace_access(p_owner_email TEXT DEFAULT NULL)` is `SECURITY DEFINER`, and the migration grants it to the `authenticated` role:

```sql
-- 20261201000006_access_control_and_profiles_sync.sql:328-329
REVOKE ALL ON FUNCTION public.resolve_my_workspace_access(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_my_workspace_access(TEXT) TO authenticated, service_role;
```

Inside, the "configured owner" promotion trusts the argument instead of server-controlled state:

```sql
-- :249-254
IF p_owner_email IS NOT NULL AND lower(trim(p_owner_email)) = v_email THEN
  v_perms := public.default_role_permissions('owner');
  INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, approved_at)
  VALUES (v_ws.id, v_uid, 'owner', 'approved', v_perms, now())
  ON CONFLICT (workspace_id, user_id) DO UPDATE
    SET role = 'owner', status = 'approved', permissions = v_perms, approved_at = now();
```

`v_email` is taken from `auth.users` for `auth.uid()` (L183–193). A caller who supplies **their own** address therefore satisfies the comparison unconditionally. `v_ws` is the earliest-created workspace (L208), i.e. the primary tenant.

**Attack path (UNVERIFIED-RUNTIME):** sign up normally → call PostgREST directly with the Supabase anon key and the user's access token:

```
POST /rest/v1/rpc/resolve_my_workspace_access
{"p_owner_email":"attacker@example.com"}
```

No membership row exists at that point (the `auth.users` trigger at L42–45 only inserts into `public.profiles`; nothing auto-creates `workspace_members`), so the early-return at L222 is not taken and the promotion branch executes. Result: full owner role in the primary workspace → all owner-only RPCs (`admin_approve_member`, `admin_update_member_permissions`, `admin_update_policy`) and owner-scoped RLS become available.

Only prerequisite: `public` schema is exposed through PostgREST, which is the Supabase default and is what the server itself relies on (`workspaceService.ts` L146–150).

**Fix (pick one, in order of preference):**

1. Delete the parameter and resolve the owner address from server-only state, e.g. `current_setting('app.admin_owner_email', true)` set by a role that `authenticated` cannot assume, or a `private.workspace_config` table with `REVOKE ALL ... FROM authenticated` and a `SECURITY DEFINER` reader.
2. If it must stay parameterised, `REVOKE EXECUTE ... FROM authenticated` and let only `service_role` call it after the Express layer has validated the configured owner email (`ADMIN_OWNER_EMAIL`), i.e. move the comparison to the server that owns the secret.
3. Regardless, split the promotion into its own function so the general access-resolution path cannot mutate `workspace_members.role`.

Also add an idempotent follow-up migration, since already-promoted rows are not reverted by a fix.

---

### NEW-02 — HIGH — Non-durable 2FA and bypass via alternate sign-in paths

**Durability.** All TOTP state lives in the in-process array:

```ts
// server/src/database/repository.ts:515
public twoFactorRecords: StoredTwoFactorRecord[] = [];
```

`setupTwoFactor` / `verifyTwoFactor` / `disableTwoFactor` read and write only that array (`authService.ts` L1129–1153, L1162–1177), and no migration creates a `two_factor` table (grep across all 11 migration files returns nothing). `hasEnabledTwoFactor` (L302–303) is therefore always `false` after any restart and on every instance other than the one that enrolled the user. In Supabase mode (`isPersistentStoreRequired()` true in production) the account silently degrades to password-only.

**Bypass.** The TOTP gate exists only on `signIn`:

```ts
// authService.ts:371-380 and :412-421
if (this.hasEnabledTwoFactor(authUser.id)) { /* return twoFactorRequired, no tokens */ }
```

`verifySupabaseSession` accepts any valid Supabase access token and immediately mints the app's auth cookies without consulting 2FA:

```ts
// authController.ts — POST /auth/supabase/session
const user = await authService.resolveExternalBearerToken(accessToken);
const access = await workspaceService.resolveUserAccess(user, accessToken);
setAuthCookies(res, accessToken, refreshToken, 3600);
```

`exchangeOAuthCode` and the magic-link path behave the same way, and Supabase's own `/auth/v1/token?grant_type=password` returns a session to anyone with the password regardless of application-level 2FA. So a password-only attacker obtains a token and upgrades it to a full app session.

**Fix:**

1. Store TOTP secrets/recovery codes in a dedicated table (`public.user_two_factor`, RLS: select/insert/update only where `user_id = auth.uid()`, ciphertext at rest), and treat "row exists and `status='enabled'`" as the only source of truth.
2. Gate **every** session-establishing path — `signIn`, `verifySupabaseSession`, `exchangeOAuthCode`, magic-link verification, refresh — behind one shared `assertSecondFactorSatisfied(user)` check, and issue a short-lived `two_factor_pending` token instead of cookies until it passes.
3. Consider requiring Supabase MFA (GoTrue `mfa` / AAL2) so the gate sits at the identity provider and cannot be routed around, then assert `aal === 'aal2'` in `authMiddleware`.
4. Add rate limiting and single-use consumption for recovery codes (currently `challengeTwoFactor` mutates the in-memory array only, L318–322).

---

### NEW-03 — MEDIUM-HIGH — Refresh token works as an access token, and app tokens cannot be revoked

```ts
// authService.ts:261-264
generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId, type: 'refresh' }, env.SUPABASE_JWT_SECRET, {
    expiresIn: 30 * 86400,
  });
}
```

`authMiddleware` verifies the signature and requires only `sub`; it never inspects `type`, and `aud`/`iss` checks are conditional on the claims being present (this token has neither). Consequence: the 30-day refresh token is a valid `Authorization: Bearer` credential for every `/api/v1` route, so the "refresh" boundary provides no containment if a refresh token leaks (e.g. from `getAuthSession`/sign-in JSON bodies).

Compounding this, `signOut` only calls Supabase admin sign-out and clears cookies (`authController.ts` L205–215). App-minted HS256 tokens have no server-side state, so they remain valid until expiry — there is no revocation list, no `jti`, no session version.

**Fix:** add `aud: 'rexora-refresh'`, a `typ`/`type` claim check in `authMiddleware` (reject `type === 'refresh'`), distinct signing keys or at minimum a distinct audience for access vs refresh, and a `token_version`/`session_epoch` column checked per request (or short access TTLs + rotation with reuse detection).

---

### NEW-04 — MEDIUM — Upload confirmation trusts client-supplied metadata

`POST /api/v1/media/confirm` validates only that the path matches `workspaces/<workspaceId>/<folder>/<file>.<ext>` (regex at `mediaService.ts` L39–47), then persists the client's `mimeType` and `fileSizeBytes` verbatim (L49–64) and returns a signed URL for the path (L67–71). The object is never fetched to verify existence, size, or content type.

Impact: an editor can register an asset with an arbitrary recorded type/size, or point a media row at any object inside the workspace namespace (including another user's upload) and obtain a signed read URL for it. With `media_assets` RLS lacking an UPDATE policy (documented in `20261209000011`), the practical impact is metadata integrity and cross-folder reference rather than direct privilege escalation.

**Fix:** after upload, `storage.from(...).list()` / `getMetadata()` the object and compare `size`, `contentType`, and `lastModified` against the request; derive `mediaType` from the stored object, not the payload. Reject paths whose folder id is not owned by the caller.

---

### NEW-05 — MEDIUM — Unauthenticated readiness leaks database error text

```ts
// healthController.ts
if (error) { res.status(503).json({ ..., detail: error.message }); }   // L42-47
      ... detail: err instanceof Error ? err.message : '...'          // L64-65
```

Health routes are mounted without auth or rate limiting (`createApp.ts` L63–64: `app.use(healthRoutes); app.use('/api', healthRoutes);`). Postgres/Supabase error strings routinely contain schema names, constraint names, and sometimes host/user fragments.

**Fix:** log the raw error, return a fixed `detail: 'Database connectivity check failed'` plus a correlation id. Optionally require a shared bearer token for `/ready` and keep only `/health` public.

---

### NEW-06 — LOW-MEDIUM — Two competing private-channel membership models

- RLS decides private-channel visibility with `public.chat_channel_members` (`20261206000008` L300–314, and the same `EXISTS` for messages L316–355).
- The application decides with the array column `chat_channels.member_ids` (`persistentRepositories.ts` L1689 select, L1751–1761 write, L1699/L1850 filter) added by `20261208000010`.
- Nothing in the server ever writes `chat_channel_members` (grep of `server/src` returns only `memberIds`).

Result under RLS: a private channel created with `memberIds` is visible to its creator only; invited members are filtered out by RLS *and* by the JS filter, so the app's membership UI promises access that the database denies. In in-memory mode the `member_ids` path is the only gate. It is fail-closed (no privacy leak observed), but it is a functional bug and an audit-trail hazard.

**Fix:** pick one model. Cleanest: keep `chat_channel_members` as the source of truth, write rows on create/member-add, and drop the JS filter; or replace the RLS `EXISTS` with `(SELECT auth.uid()) = ANY(member_ids)` and delete the dead table.

---

### NEW-07 — LOW — CSRF double-submit is unreachable

`createApp.ts` L52 sets `allowedHeaders: ['Content-Type','Authorization','X-Workspace-ID','X-Correlation-ID']`, omitting `X-CSRF-Token`. The browser client never sends that header either (no `csrf` reference in `/src`), so cookie-authenticated mutations are currently protected only by the `Origin`/`Referer` branch of `validateCsrfToken` (`authMiddleware.ts` L128–152). That is acceptable for browsers but means the double-submit path is dead code, and any future client that adopts it will fail CORS preflight.

**Fix:** add `X-CSRF-Token` to `allowedHeaders`, expose the token via a non-HttpOnly cookie read at startup, and send it on state-changing requests.

---

### NEW-08 — LOW — Rate limiting and proxy trust (pre-existing B-14)

`express-rate-limit` uses the default in-memory store, so limits are per-instance and reset on cold start; `app.set('trust proxy', 1)` (`createApp.ts` L12) assumes exactly one proxy hop, which is wrong for direct-to-Netlify-function or multi-proxy deployments and can let clients spoof `X-Forwarded-For` for the limiter and for audit logs.

**Fix:** shared Redis/Upstash store; make `trust proxy` an env-driven hop count or proxy CIDR list, and never trust the left-most XFF entry.

---

## 3. Re-verified as fixed (baseline 2026-11-11)

| Baseline ID | Status | Evidence |
| :-: | :--- | :--- |
| SEC-01 demo auto-login | **FIXED** | `src/app/providers/AuthProvider.tsx` — demo mode requires explicit `demo_sandbox`, no silent owner session. |
| SEC-02 hardcoded bcrypt password | **FIXED** | `authService.ts` — Supabase `signInWithPassword` on the configured path; local bcrypt only in non-persistent sandbox. |
| SEC-04 cross-tenant BOLA | **FIXED** | `rbacGuard.ts` `resolveOwnedEntityWorkspaceId` + `X-Workspace-ID` equality check. |
| SEC-05 invitation email binding | **FIXED** | `invitationService.ts` L88–92 — normalised email must match the invitation. |
| SEC-06 private chat API leak | **FIXED (API)** | `chatService.canAccessChannel` + RLS policies; see NEW-06 for the remaining divergence. |
| SEC-09 weak/padded JWT secret | **FIXED** | `server/src/config/env.ts` — fail-closed length invariants. |
| SEC-10 header drift | **PARTIAL** | Helmet hardened in Express; Netlify/`_headers` not re-checked this pass. |
| SEC-11 fake member emails | **FIXED** | `workspaceService.listMembers` reads profiles; hardcoded fallbacks no longer used on the persistent path. |

Also verified sound (no finding): OAuth state HMAC with `timingSafeEqual` + expiry (`integrations/core/oauthManager.ts`); OAuth redirect allowlist (`socialAccountService.assertRedirectUriAllowed`, `authController.resolveTrustedOrigin`); upload MIME/size allowlist and workspace-namespaced storage paths; invitation role guards (no `owner` via invite, only owner grants `admin`); member-role escalation guards (`workspaceService` L378–470); no `USING (true)`, `TO anon`, or disabled RLS in any migration.

---

## 4. Recommended order of work

1. **NEW-01** — one migration + revoke; highest impact, lowest effort.
2. **NEW-02** — durable 2FA table + central `assertSecondFactorSatisfied` on every session path.
3. **NEW-03** — audience/type separation and revocation epoch.
4. **NEW-05** — stop echoing DB errors (minutes).
5. **NEW-04**, **NEW-06**, **NEW-07**, **NEW-08** — correctness/hardening backlog.

## 5. Limits of this review

- No live Supabase project was available, so NEW-01/NEW-02/NEW-06 exploitability is reasoned from the migration SQL and PostgREST defaults, not executed.
- `npm audit` covers direct/transitive npm advisories only; no SAST, secret scan, or container scan was run.
- Netlify/`public/_headers` drift (SEC-10) was not re-diffed in this pass.
