# REXORA — Security Findings & Gap Analysis

**Audit Date:** 2026-11-11  
**Comparison Baseline:** `FINAL_SECURITY_REPORT.md` (Nov 10 claim: *"SECURED — ZERO CRITICAL / ZERO HIGH FINDINGS"*) vs actual source code & SQL inspection.

---

## 1. Executive Security Assessment

`FINAL_SECURITY_REPORT.md` asserts OWASP ASVS 5.0.0 Level 2 compliance with zero Critical/High issues. Direct source inspection proves multiple **Critical** and **High** vulnerabilities remain active across authentication, authorization, multi-tenant isolation, chat privacy, database persistence, and production runtime behavior.

---

## 2. Severity-Classified Findings Matrix

| ID | Severity | Area | Exact File & Evidence | Impact & Remediation |
| :-: | :-: | :--- | :--- | :--- |
| **SEC-01** | **CRITICAL** | Unauthenticated Auto-Login Session | `src/app/providers/AuthProvider.tsx` L33–36 | Every visitor is auto-logged in with `rexora_access_token = 'demo-token-active-session'` and owner role without authentication; no Login UI exists. Remove auto-seeding in non-demo builds and implement Supabase Auth login screen. |
| **SEC-02** | **CRITICAL** | Hardcoded Static Password Hash | `server/src/services/authService.ts` L15–48 | 4 static users share `DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', 10)` in memory; Supabase Auth GoTrue is never called. Migrate authentication to Supabase Auth. |
| **SEC-03** | **CRITICAL** | Zero Runtime DB / Volatile State Persistence | `server/src/database/repository.ts` (`InMemoryDatabase`) | All user/workspace/post/revocation/token state resets on serverless cold starts, breaking persistence and access revocation consistency. Wire all services to Supabase PostgreSQL + RLS. |
| **SEC-04** | **HIGH** | Cross-Tenant BOLA / IDOR on Social Token Refresh | `server/src/controllers/socialAuthController.ts` L99–103, `socialAccountService.ts` L118–120, `rbacGuard.ts` L18–34 | `POST /api/v1/social/accounts/:id/refresh`: `rbacGuard` verifies membership against header `X-Workspace-ID` (Workspace A) because it only parses `:id` on `/workspaces` and `/posts`. `refreshAccountToken(id)` looks up `db.socialAccounts.find(a => a.id === accountId)` without filtering by `workspaceId`. Scope lookup by `(id, workspaceId)` and validate in `rbacGuard`. |
| **SEC-05** | **HIGH** | Invitation Email Binding Bypass | `server/src/services/invitationService.ts` L68–95 | `acceptInvitation(rawToken, userId)` accepts any authenticated user holding a valid token without checking `req.user.email === invitation.email`. Bind acceptance strictly to normalized email match. |
| **SEC-06** | **HIGH** | Private Chat Channel Access Leak (API & SQL RLS) | `server/src/services/chatService.ts` L7–97, `supabase/migrations/20261110000003_row_level_security.sql` L297–314 | Neither `chatService` nor `chat_channels_select_member` / `chat_messages_select_member` checks `isPrivate` / `is_private` (and no `chat_channel_members` table exists). Any workspace member can list/read/post in private channels. |
| **SEC-07** | **MEDIUM** | RBAC `:postId` Parameter Fallback | `server/src/routes/commentRoutes.ts`, `server/src/middlewares/rbacGuard.ts` L22 | `commentRoutes` uses `:postId` so `rbacGuard` falls back to `X-Workspace-ID` instead of post's workspace (partially mitigated in `commentService` by filtering `p.workspaceId === workspaceId`, though `rbacGuard` still evaluates against header). Same header fallback affects `DELETE /invitations/:id`. |
| **SEC-08** | **MEDIUM** | RLS vs API Role Mismatch (`comments`) | `003_row_level_security.sql` L282–287 vs `commentRoutes.ts` L18 | SQL RLS `comments_insert_member` allows `viewer` role to insert directly via Supabase client, whereas Express `commentRoutes` restricts `POST` to `['owner','admin','editor']`. Align SQL policy with API roles. |
| **SEC-09** | **MEDIUM** | Weak Test-Key Padding & Shared Key Reuse | `tokenManager.ts` L13–16, `oauthManager.ts` L19 | `TOKEN_ENCRYPTION_KEY` is padded with `'0'` (`padEnd(64, '0')`) rather than failing fast on <32-byte keys, and the same secret is reused for HMAC-SHA256 OAuth state signing. Enforce strict key length validation and separate HMAC secret. |
| **SEC-10** | **MEDIUM** | Security Header Drift & Permissive CSP | `netlify.toml` L27 vs `public/_headers` L1–10 vs Express `helmet()` | `public/_headers` lacks CSP entirely; `netlify.toml` sets `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'`; Express Helmet uses `X-Frame-Options: SAMEORIGIN` while Netlify uses `DENY`. Unify headers and remove `'unsafe-inline'` scripts. |
| **SEC-11** | **LOW / DRIFT** | Hardcoded Fake Emails Returned by API | `server/src/services/workspaceService.ts` L74–75 | `listMembers` returns hardcoded `'owner@example.com'` or `'team@rexora.io'` instead of querying `profiles`. |
| **UNVERIFIED** | **UNKNOWN** | `npm audit` & Static/Dependency Scanning | CWD shell blocker | Local `npm audit`, ESLint, `tsc`, and CodeRabbit CLI checks could not run in this session (`c:\Users\the owner\Desktop\Rexora: no such directory.`). Nov 10 `FINAL_SECURITY_REPORT.md` clean dependency claims cannot be treated as currently verified. |
