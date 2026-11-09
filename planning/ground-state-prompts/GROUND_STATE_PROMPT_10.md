# REXORA — GROUND STATE PROMPT 10
## Authentication, Workspace Invitations and Role-Based Access Control (RBAC)

---

### 1. Objective
Implement end-to-end authentication, team workspace invitations, and Role-Based Access Control (RBAC) across the frontend and backend. Integrate Supabase Auth (GoTrue), build server-side JWT verification middleware to authenticate requests, develop workspace context and role guard middlewares, create cryptographic workspace invitation flows, and verify access boundaries with automated security tests.

---

### 2. Context
Security in a multi-tenant platform hinges on bulletproof authentication and authorization boundaries. Users must only access workspaces they belong to, and their actions within a workspace must strictly adhere to their assigned role (`Owner`, `Admin`, `Creator`, `Viewer`). This stage connects the client authentication forms to Supabase Auth and protects Express API routes with server-side role enforcement.

---

### 3. Relevant Skills
- `supabase` (Supabase Auth API, session management, token refresh)
- `security-and-hardening` (JWT signature verification, role guards, invitation token hashing)
- `api-and-interface-design` (Clean auth route contracts and error semantics)

---

### 4. Implementation Instructions
1. **Client-Side Auth Integration (`client/src/services/auth.ts`):**
   - Initialize `@supabase/supabase-js` client.
   - Implement `signUp(email, password, fullName)`, `signIn(email, password)`, `signOut()`, and `resetPassword(email)`.
   - Wire `AuthProvider.tsx` context with `onAuthStateChange` listener and session storage.
   - Protect `/app/*` routes using `<ProtectedRoute />` component redirecting unauthenticated users to `/auth/login`.
2. **Server-Side Auth Middleware (`server/src/middlewares/auth.ts`):**
   - Extract Bearer token from `Authorization: Bearer <jwt>` header.
   - Verify JWT using Supabase JWT secret or JWKS public keys.
   - Attach authenticated user payload to `req.user` (`{ id, email, role }`).
   - Return 401 Unauthorized Problem Details if token is missing, expired, or invalid.
3. **Workspace Context & Role Guard Middleware (`server/src/middlewares/rbac.ts`):**
   - Extract `workspaceId` or `workspaceSlug` from request headers or route parameters.
   - Query `public.workspace_members` to verify active membership and role.
   - `requireRole(allowedRoles: Role[])` middleware:
     - Returns 403 Forbidden Problem Details if member role is insufficient (e.g. `Viewer` attempting to delete a post).
4. **Team Invitation Engine (`server/src/services/invitationService.ts`):**
   - `public.workspace_invitations` table: `id`, `workspace_id`, `email`, `role`, `token_hash`, `expires_at` (7 days), `created_at`.
   - Generate secure random token using `crypto.randomBytes(32).toString('hex')`.
   - Store SHA-256 hash in database; send invite URL to user email.
   - Accept invitation endpoint: verifies token, creates membership record, invalidates invite.
5. **Automated Security Tests:**
   - Test 401 on missing token.
   - Test 401 on forged/tampered token.
   - Test 403 when `viewer` attempts `POST /api/v1/posts`.
   - Test 200 when `creator` or `admin` executes post creation.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 09.
- PostgreSQL schema and RLS policies active in Supabase.
- Express backend running with error handlers in `server/`.

---

### 6. Deliverables
1. Client-side authentication provider and protected route wrappers.
2. Server-side JWT authentication middleware (`authMiddleware`).
3. Workspace RBAC middleware (`requireRole`).
4. Invitation generation and acceptance service.
5. Automated test suite in `server/src/__tests__/auth.test.ts` verifying 401 and 403 responses.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] Users can sign up, log in, refresh sessions, and log out via Supabase Auth.
- [ ] Unauthenticated requests to private API endpoints reliably return HTTP 401 Problem Details.
- [ ] Unauthorized actions reliably return HTTP 403 Problem Details with explicit violation reason.
- [ ] Workspace invitations use cryptographically secure tokens with 7-day expiration.
- [ ] 100% of auth and RBAC unit tests pass.

---

### 8. Verification Commands
```bash
# Run server test suite covering auth and RBAC
cd server
npm test -- -t "Auth"
```

---

### 9. Expected Test Evidence
- Jest test results verifying 401 Unauthorized for expired tokens and 403 Forbidden for role mismatches.
- Token generation and verification test passing without mocking vulnerabilities.

---

### 10. Failure Conditions
- Accepting unverified JWTs or skipping signature checks.
- Trusting client-supplied user IDs without validating JWT claims.
- Allowing `viewer` role to mutate workspace data.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(auth): implement supabase auth, jwt middleware, rbac guards and team invitations`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 11.
