# Rexora REST API Reference

Base URL: `http://localhost:4000/api/v1`

All responses follow standard HTTP codes and RFC 7807 Problem Details on errors with `Content-Type: application/problem+json`.

## Endpoints

### 1. System Health
- `GET /health` - Health check status and uptime.
- `GET /ready` - Database and dependency readiness check.

### 2. Authentication
- `POST /api/v1/auth/sign-in` - Authenticate with email and password.
- `POST /api/v1/auth/sign-up` - Register a new account.
- `GET /api/v1/auth/me` - Retrieve authenticated user profile (`Authorization: Bearer <token>`).

### 3. Workspaces
- `GET /api/v1/workspaces` - List current user workspaces.
- `POST /api/v1/workspaces` - Create a new workspace.
- `GET /api/v1/workspaces/:id` - Get workspace details.
- `GET /api/v1/workspaces/:id/members` - List workspace members and roles.

### 4. Invitations
- `POST /api/v1/invitations` - Create team invitation with 7-day cryptographic token (requires `owner` or `admin`).
- `GET /api/v1/invitations/verify?token=...` - Verify invitation status and details.
- `POST /api/v1/invitations/accept` - Accept team invitation.
- `DELETE /api/v1/invitations/:id` - Revoke team invitation.

### 5. Posts & Content Lifecycle
- `GET /api/v1/posts` - List posts with keyset cursor pagination (`limit`, `cursor`, `status`, `platform`, `search`).
- `POST /api/v1/posts` - Create post (requires `owner`, `admin`, or `editor`).
- `GET /api/v1/posts/:id` - Retrieve post by ID.
- `PATCH /api/v1/posts/:id` - Update draft or scheduled post.
- `DELETE /api/v1/posts/:id` - Delete post.
- `POST /api/v1/posts/:id/approve` - Approve post for publishing.
- `POST /api/v1/posts/:id/reject` - Reject post with mandatory reason.

### 6. Media Storage
- `POST /api/v1/media/upload-url` - Generate signed presigned upload URL directly to Supabase storage.
- `POST /api/v1/media/confirm` - Confirm media upload and persist metadata.
- `GET /api/v1/media` - List workspace media assets.

### 7. Analytics
- `GET /api/v1/analytics/summary` - Aggregate reach, impressions, engagement rates.
- `GET /api/v1/analytics/trends` - Time-series trend data points.
- `GET /api/v1/analytics/breakdown` - Platform distribution (YouTube, Instagram, Facebook).
