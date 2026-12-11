# REXORA — Authentication & RBAC Security Audit

**Audit Date:** 2026-11-11  
**Components Audited:** `src/app/providers/AuthProvider.tsx`, `server/src/services/authService.ts`, `server/src/middlewares/authMiddleware.ts`, `server/src/middlewares/rbacGuard.ts`, `server/src/services/invitationService.ts`, `server/src/services/workspaceService.ts`, `server/src/utils/workspaceHelper.ts`.

---

## 1. Frontend Authentication Reality

In `src/app/providers/AuthProvider.tsx` (L33–36):
- On startup, when no session exists in `localStorage`, the frontend **unconditionally auto-seeds**:
  - `localStorage.setItem('rexora_user', JSON.stringify(demoUser))`
  - `localStorage.setItem('rexora_access_token', 'demo-token-active-session')`
- Visiting `https://rexora-app.netlify.app/` immediately redirects to `/app/summit-agency/overview` authenticated as **Sarah Jenkins (`SJ`, Owner)** with no login challenge.
- `src/features/auth/LoginPage.tsx` does not exist. There is no active Supabase Auth GoTrue client flow in the UI.

---

## 2. Backend Authentication (`authService.ts` & `authMiddleware.ts`)

1. **JWT Middleware (`server/src/middlewares/authMiddleware.ts` L21–59):**
   - Requires `Authorization: Bearer <token>`.
   - Validates HS256 JWT signature and expiration via `jwt.verify(token, env.SUPABASE_JWT_SECRET)`.
   - Attaches `req.user` (`id`, `email`, `fullName`, `avatarUrl`).
   - Returns RFC 7807 `401 Unauthorized` (`application/problem+json`) when missing, expired, or invalid. Confirmed returning HTTP `401` on live Netlify `/api/v1/workspaces` in edge logs.
2. **Hardcoded Demo Credentials in `authService.ts` (L15–48):**
   - `DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', 10)` shared across **4 hardcoded in-memory users**.
   - `signIn` and `signUp` operate purely against this private in-memory `users` array (`signUp` mutations vanish on serverless instance recycle).
   - **Zero calls to Supabase Auth (`supabase.auth.signInWithPassword` / `signUp`)**.

---

## 3. Multi-Tenant RBAC Guard (`rbacGuard.ts`) & Security Gaps

`requireRole(allowedRoles: WorkspaceRole[])` checks roles `['owner', 'admin', 'editor', 'analyst', 'viewer']` against in-memory `db.members` via `workspaceService.getMemberRole(workspaceId, user.id)`.

### Identified Authorization Flaws:

| ID | Severity | Location | Exact Defect |
| :-: | :-: | :--- | :--- |
| **AUTH-01** | **CRITICAL** | `src/app/providers/AuthProvider.tsx` L33–36 | Frontend auto-logs in every browser visitor with hardcoded `'demo-token-active-session'`; no real login screen exists. |
| **AUTH-02** | **CRITICAL** | `server/src/services/authService.ts` L15–48 | Static 4-user array in RAM with shared hardcoded `'password123'` password instead of Supabase Auth GoTrue. |
| **AUTH-03** | **HIGH** | `server/src/controllers/socialAuthController.ts` L99–103 & `socialAccountService.ts` L118–120 & `rbacGuard.ts` L18–34 | **Cross-Tenant IDOR (`POST /api/v1/social/accounts/:id/refresh`):** `rbacGuard.ts` resolves target resource ownership from `:id` **only** for routes matching `/workspaces` and `/posts`. For `/social/accounts/:id/refresh`, `rbacGuard` validates membership in header `X-Workspace-ID` (Workspace A), then `socialAuthController` L102 calls `socialAccountService.refreshAccountToken(id)` where `id` is looked up globally (`db.socialAccounts.find(a => a.id === accountId)`) with **no `workspaceId` filter**. An admin of Workspace A can refresh or interact with Workspace B's social account token by ID. |
| **AUTH-04** | **HIGH** | `server/src/services/invitationService.ts` L68–95 | **Invitation Email Binding Bypass:** `acceptInvitation(rawToken, userId)` accepts a token and adds `req.user.id` to the workspace **without verifying that the authenticated user's email matches `invitation.email`**. Any authenticated user holding an invite token intended for someone else can claim the role. |
| **AUTH-05** | **MEDIUM** | `server/src/routes/commentRoutes.ts` & `rbacGuard.ts` L22 | `commentRoutes` uses route param `:postId` rather than `:id`, causing `rbacGuard.ts` (`req.params.id`) to skip post-workspace cross-checking and fall back to trusting `X-Workspace-ID` header (`commentService` later scopes `db.posts` by `postId && workspaceId`, preventing data read, though RBAC evaluates against header workspace). |
| **AUTH-06** | **MEDIUM** | `server/src/routes/invitationRoutes.ts` L35 & `invitationController.ts` L51 | `DELETE /api/v1/invitations/:id` passes `:id` while `rbacGuard` falls back to header/query workspace ID before `revokeInvitation`. |
| **AUTH-07** | **MEDIUM** | `server/src/routes/workspaceRoutes.ts` & `workspaceService.ts` L74–86 | `listMembers` returns hardcoded fake emails (`owner@example.com` / `team@rexora.io`), and `workspaceService.updateMemberRole` (L79–86) is unreachable because **no route mounts member role updates**. |
| **AUTH-08** | **LOW** | `TeamPage.tsx` vs `server/src/types/auth.ts` | UI displays role `creator` whereas backend & SQL enforce `['owner', 'admin', 'editor', 'analyst', 'viewer']`. |
