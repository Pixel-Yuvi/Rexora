# REXORA — Phase B Supabase Authentication & Integration Architecture

**Date:** 2026-12-06  
**Project Ref:** `kndyzyvzsflqywygqgep` (`ap-south-1`, PostgreSQL `17.12.0.002`)  
**Runtime Stack:** Next.js `15.5.29` App Router + React `19.0.0` + Express `4.22.3` (`@rexora/server` mounted at `src/app/api/[[...slug]]/route.ts`) + `@supabase/supabase-js` (`server`)

---

## 1. End-to-End Authentication & Session Architecture

```text
Browser (/login, /auth/callback, /app/[slug]/*)
  │  fetch(..., { credentials: 'include' })
  ▼
Next.js App Router + Catch-All API Route (src/app/api/[[...slug]]/route.ts)
  │
  ├── SSR Cookie Presence Check: src/lib/server-auth.ts + src/app/app/[workspaceSlug]/layout.tsx
  ├── Client Protection Gate: src/app/layouts/AppShellLayout.tsx (redirects unauthenticated -> /login)
  │
  └── Express API (/api/v1/auth/*)
        ├── Sets HttpOnly; SameSite=Lax; Path=/ cookies:
        │     • rexora_sb_access_token
        │     • rexora_sb_refresh_token
        ├── authMiddleware.ts: verifies Bearer header OR rexora_sb_access_token cookie
        │     via SUPABASE_JWT_SECRET / supabase.auth.getUser(token)
        ├── Auto-refresh: src/services/auth.ts retries 401 once via POST /api/v1/auth/refresh
        └── OAuth / Magic Link / Recovery: Supabase GoTrue + direct PKCE OAuth (/auth/callback)
```

---

## 2. Authentication Capabilities Implemented & Wired

| Flow | Client Entry (`src/`) | Server Route (`server/src/`) | Persistence / Provider |
| :--- | :--- | :--- | :--- |
| **Sign Up** | `LoginPage` -> `AuthProvider.signUp` | `POST /api/v1/auth/sign-up` | Supabase Auth `signUp` + `public.profiles` sync (`handle_new_auth_user` + `profileRepo`) |
| **Sign In** | `LoginPage` -> `AuthProvider.signIn` | `POST /api/v1/auth/sign-in` | Supabase Auth `signInWithPassword` + `resolve_my_workspace_access` + `HttpOnly` cookies |
| **Session Restore** | `AuthProvider` (`refreshMe`) | `GET /api/v1/auth/me` | Verifies `rexora_sb_access_token` cookie; syncs `public.profiles` & membership |
| **Token Refresh** | `authService.refreshSession` (`401` retry) | `POST /api/v1/auth/refresh` | `supabase.auth.refreshSession({ refresh_token })` + cookie rotation |
| **Logout** | `TopHeader` / `PendingApprovalPage` -> `signOut` | `POST /api/v1/auth/sign-out` | Clears client state & clears `HttpOnly` auth cookies (`clearCookie`) |
| **Password Reset Request** | `LoginPage` (`reset` tab / `"Forgot password?"`) | `POST /api/v1/auth/password-reset` | `supabase.auth.resetPasswordForEmail(email, { redirectTo: '/auth/callback?type=recovery' })` |
| **Password Update (Recovery)** | `AuthCallbackPage` (`type=recovery` UI form) | `POST /api/v1/auth/password-update` | Authenticated `supabaseAdmin.auth.admin.updateUserById` |
| **OAuth Login (Google/GitHub)** | `LoginPage` -> `GET /api/v1/auth/oauth/:provider` | `/auth/oauth/:provider` & `/callback` & `/supabase/session` | Supabase GoTrue OAuth or direct PKCE (`verifySupabaseSession` / `exchangeOAuthCode`) + `HttpOnly` cookies |
| **Protected Routes & Sandbox** | `AppShellLayout.tsx`, `server-auth.ts` | `authMiddleware`, `requireRole` | Authenticated session verified server-side; `demo_sandbox` kept isolated without JWTs (`localStorage.rexora_access_token` removed) |

---

## 3. Production Security Guarantees

1. **Zero Service-Role Key Exposure:** Only `server/src/integrations/supabase.ts` reads `SUPABASE_SERVICE_ROLE_KEY`; Next.js `next.config.mjs` exposes only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. **Zero LocalStorage JWT Persistence:** Tokens travel in `HttpOnly`, `SameSite=Lax` (`Secure` in production) cookies + transient JS module memory; legacy `demo-token-active-session` values are actively purged on startup.
3. **No Production Password Fallback:** `TEST_SANDBOX_HASH` (`'password123'`) in [`authService.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/authService.ts) is gated strictly to `NODE_ENV === 'test' && !isSupabaseConfigured()`. Production/Netlify builds fail closed (`503`) if Supabase credentials are missing.
