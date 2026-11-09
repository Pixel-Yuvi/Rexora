# REXORA — Application Security Policy & Threat Mitigation

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Security Baseline:** OWASP Top 10 & ASVS Level 1 Compliance  
**Effective Date:** 2026-11-09

---

## 1. Authentication & Session Management

1. **Identity Provider:** Supabase Auth (GoTrue).
2. **Token Security:**
   - JWT access tokens stored securely in memory or `HttpOnly`, `SameSite=Lax`, `Secure` cookies.
   - Access tokens have short lifespans (typically 1 hour) with automatic refresh token rotation.
3. **Password Policy:** Minimum 10 characters, requiring uppercase, lowercase, numbers, and symbols. Enforced via Supabase Auth.
4. **Multi-Tenant Isolation:** Every request is authenticated against a user session. Workspace access is strictly validated against `workspace_members` via Row Level Security (RLS) and Express middleware.

---

## 2. Database Security & Row Level Security (RLS)

1. **Mandatory RLS:** Every single table in the `public` schema must enable Row Level Security. Public write access is strictly forbidden.
2. **Policy Structure:**
   ```sql
   -- Example RLS Policy for Posts
   CREATE POLICY "Users can only access posts within their workspaces"
   ON public.posts
   FOR ALL
   USING (
       workspace_id IN (
           SELECT workspace_id FROM public.workspace_members
           WHERE user_id = auth.uid()
       )
   );
   ```
3. **Role-Based Access Control (RBAC):**
   - `owner`: Full organizational control, billing, workspace deletion.
   - `admin`: User invitations, role management, account connections.
   - `creator`: Post creation, editing, scheduling, media uploads.
   - `viewer`: Read-only access to analytics and scheduled posts.

---

## 3. API & Server Hardening

1. **Input Validation:** All incoming HTTP request parameters, query strings, and payloads must be validated with strict Zod schemas. Untrusted inputs are rejected with 400 Bad Request before hitting domain logic.
2. **HTTP Headers (Helmet):**
   - `Content-Security-Policy`: Restricts scripts, styles, and iframe origins.
   - `Strict-Transport-Security`: HSTS enforced with `max-age=31536000; includeSubDomains`.
   - `X-Frame-Options: DENY`: Prevents clickjacking.
   - `X-Content-Type-Options: nosniff`: Prevents MIME-type confusion attacks.
3. **Cross-Origin Resource Sharing (CORS):** Strict whitelist allowing only the verified frontend origin (`https://rexora.netlify.app` or `http://localhost:5173` in development). Wildcard `*` origins are prohibited.
4. **Rate Limiting:** Global rate limit (100 requests per minute per IP) and strict auth route limits (5 failed login attempts per 15 minutes).

---

## 4. Secret Isolation & Zero-Leakage Policy

1. **Environment Variables:** All secrets (`SUPABASE_SERVICE_ROLE_KEY`, `YOUTUBE_CLIENT_SECRET`, `INSTAGRAM_APP_SECRET`) must be injected via environment variables (`.env.local` in development, Netlify environment settings in production).
2. **Git Ignore:** `.env`, `.env.*`, and `.secrets` are strictly excluded in `.gitignore`.
3. **Guard Hooks:** GSD Core's secret read guard hook automatically terminates any agent prompt attempting to expose secret keys in logs or files.
