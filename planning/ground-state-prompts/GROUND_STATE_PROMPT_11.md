# REXORA — GROUND STATE PROMPT 11
## Core Backend REST APIs, Persistent Services and Supabase Media Storage

---

### 1. Objective
Implement the core backend REST API endpoints and business logic services inside `server/src/`. Build full CRUD and management endpoints for Workspaces, Posts, and Analytics. Implement secure media uploads via Supabase Storage buckets (S3-compatible API) with presigned URLs, MIME-type validation, and aspect ratio tagging. Ensure all endpoints use cursor-based pagination, Zod schema validation, and RFC 7807 error responses.

---

### 2. Context
With authentication and RBAC in place, the application requires robust REST API endpoints to power the client views. Social media management demands handling large media files (images, video reels), high-density post queries with multi-faceted filters, and rapid analytics aggregation. This stage connects the Express server directly to Supabase PostgreSQL and Supabase Storage.

---

### 3. Relevant Skills
- `api-and-interface-design` (Cursor pagination, idempotent operations, resource URLs)
- `security-and-hardening` (File upload safety, MIME verification, presigned URL authorization)
- `supabase` (Supabase Storage SDK, PostgreSQL query building)

---

### 4. Implementation Instructions
1. **Workspace Management APIs (`/api/v1/workspaces`):**
   - `GET /`: Lists all workspaces the authenticated user belongs to.
   - `POST /`: Creates a new workspace and sets the creator as `owner`.
   - `GET /:id`: Retrieves workspace details, active member count, and connected accounts.
   - `PATCH /:id`: Updates workspace name or branding (requires `admin` or `owner`).
2. **Post Management APIs (`/api/v1/posts`):**
   - `GET /`: List posts for active workspace with cursor-based pagination (`limit`, `cursor`), status filters (`status=SCHEDULED,DRAFT`), and platform filters (`platform=youtube,instagram`).
   - `POST /`: Creates a new post with validation (Zod schema checking title, content, target platforms, scheduled timestamp).
   - `GET /:id`: Retrieves single post with attached media files and platform status.
   - `PATCH /:id`: Updates draft or scheduled post content/schedule.
   - `DELETE /:id`: Soft-deletes or cancels post.
   - `POST /bulk`: Batch operations (bulk delete, bulk reschedule).
3. **Media Storage & Upload Service (`/api/v1/media`):**
   - Configure Supabase Storage bucket `rexora-media` with private read/write permissions.
   - `POST /upload-url`: Generates signed presigned upload URL for direct client-to-storage upload, avoiding server bottleneck.
   - Server-side validation: Verifies permitted MIME types (`image/jpeg`, `image/png`, `image/webp`, `video/mp4`, `video/quicktime`) and max file size limits (50MB images, 500MB videos).
   - `POST /confirm`: Confirms successful upload, extracts image/video metadata (width, height, duration, aspect ratio), and records in `public.post_media`.
4. **Analytics Aggregation APIs (`/api/v1/analytics`):**
   - `GET /summary`: Aggregates total reach, engagement rate, follower delta, and scheduled queue count for Bento dashboard.
   - `GET /trends`: Time-series data points (7d, 30d, 90d) for Recharts area graphs.
   - `GET /breakdown`: Platform distribution metrics (YouTube vs Instagram vs Facebook).

---

### 5. Dependencies
- Successful completion of Ground State Prompt 10.
- Verified Supabase database schema and RLS policies.
- Supabase project storage bucket provisioned or configured.

---

### 6. Deliverables
1. Express routes, controllers, and services in `server/src/`.
2. Supabase Storage integration with presigned upload URL generator.
3. Post querying service with cursor pagination and index utilization.
4. Analytics aggregation service.
5. Integration test suite in `server/src/__tests__/posts.test.ts` and `server/src/__tests__/media.test.ts`.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] Posts API supports cursor-based pagination and filtering by status and platform.
- [ ] Media uploads use presigned URLs with strict MIME-type and size enforcement.
- [ ] Analytics endpoints return aggregated time-series data without N+1 query performance issues.
- [ ] All inputs validated via Zod schemas returning RFC 7807 Problem Details on invalid input.
- [ ] 100% of API integration tests pass with clean database rollbacks.

---

### 8. Verification Commands
```bash
# Run server test suite covering Posts and Media APIs
cd server
npm test -- -t "Posts|Media"
```

---

### 9. Expected Test Evidence
- Supertest logs verifying 201 Created on post creation, 200 OK on cursor pagination, and 400 Bad Request on invalid MIME types.
- Supabase storage client returning valid presigned upload URL.

---

### 10. Failure Conditions
- Routing file upload binaries through Express memory instead of direct storage presigned URLs.
- Using offset-based pagination (`OFFSET 1000`) on large tables instead of keyset/cursor pagination.
- Permitting unauthorized users to read posts outside their workspace.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(server): implement core rest apis, cursor pagination and supabase storage uploads`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 12.
