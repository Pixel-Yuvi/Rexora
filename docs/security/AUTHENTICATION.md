# Rexora Authentication & Authorization

## Overview
Rexora enforces zero-trust identity verification across client, API, and database boundaries.

### Authentication Flow
1. **Client Sign-In**: User submits credentials to `/api/v1/auth/sign-in` (or via Supabase GoTrue).
2. **JWT Issuance**: A signed cryptographic JWT is issued containing user claims (`sub`, `email`, `role`).
3. **Session Persistence**: Access token stored in local storage and refreshed automatically before expiration.
4. **Server Authentication**: `authMiddleware` validates JWT signatures against `SUPABASE_JWT_SECRET` and attaches `req.user`.

### Role-Based Access Control (RBAC)
Roles are scoped per workspace:
- `owner`: Full control, billing, workspace deletion, member management, content publishing.
- `admin`: Member invitations, social account connections, content approval, workspace settings.
- `editor`: Create, edit, and schedule posts, upload media, participate in chat/comments/tasks.
- `analyst`: Read-only access to posts and media, full access to analytics reports and snapshots.
- `viewer`: Read-only access to published posts, zero mutation permissions.

### Workspace Team Invitations
- Cryptographically secure 32-byte tokens generated on invite creation.
- Persistent database stores SHA-256 hash (`token_hash`) ensuring raw tokens are never readable in plaintext.
- Strict 7-day expiration window enforced server-side.
