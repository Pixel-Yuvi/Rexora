# REXORA — GROUND STATE PROMPT 09
## Supabase PostgreSQL Database Schema, DDL Migrations and Row Level Security (RLS)

---

### 1. Objective
Design and author the complete production PostgreSQL schema for Rexora using Supabase. Write idempotent, reversible DDL migration files, configure primary keys, foreign key constraints with referential actions, indexes (B-tree and GIN for JSONB), automated `updated_at` triggers, and write comprehensive Row Level Security (RLS) policies enforcing multi-tenant isolation and role-based permissions across 100% of public tables.

---

### 2. Context
Data integrity and security cannot be retrofitted; they must be engineered into the database foundation. Rexora stores multi-tenant workspace data, confidential social media OAuth tokens, post schedules, and analytics metrics. Without strict Row Level Security (RLS) and well-structured relational models, accidental data leakage between workspaces is a catastrophic risk. This stage establishes the relational schema and security boundaries.

---

### 3. Relevant Skills
- `supabase` (Supabase schema and client integration)
- `supabase-postgres-best-practices` (Postgres indexing, connection pool rules, and RLS policies)
- `postgresql-table-design` (Explicit data types, constraints, and column naming conventions)
- `database-migration` (Expand-contract migration patterns, zero-downtime DDL, rollbacks)

---

### 4. Implementation Instructions
1. **Directory Structure Setup (`supabase/`):**
   - `supabase/migrations/` (Timestamped SQL migration files: `20261109000001_initial_schema.sql`, etc.)
   - `supabase/tests/` (pgTAP or unit test scripts verifying RLS access rules)
   - `supabase/seed.sql` (Deterministic seed data for local development)
2. **Schema & Table Definitions:**
   - `public.profiles`: `id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`, `email TEXT NOT NULL`, `full_name TEXT`, `avatar_url TEXT`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
   - `public.workspaces`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `name TEXT NOT NULL`, `slug TEXT UNIQUE NOT NULL`, `owner_id UUID REFERENCES public.profiles(id)`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
   - `public.workspace_members`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE`, `user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE`, `role TEXT CHECK (role IN ('owner', 'admin', 'creator', 'viewer'))`, `created_at TIMESTAMPTZ`, `UNIQUE(workspace_id, user_id)`.
   - `public.social_accounts`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE`, `platform TEXT CHECK (platform IN ('youtube', 'instagram', 'facebook'))`, `account_name TEXT NOT NULL`, `account_id TEXT NOT NULL`, `access_token_encrypted TEXT NOT NULL`, `refresh_token_encrypted TEXT`, `token_expires_at TIMESTAMPTZ`, `metadata JSONB DEFAULT '{}'::jsonb`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
   - `public.posts`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE`, `author_id UUID REFERENCES public.profiles(id)`, `title TEXT`, `content TEXT NOT NULL`, `status TEXT CHECK (status IN ('DRAFT', 'PENDING_APPROVAL', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'CANCELLED'))`, `scheduled_at TIMESTAMPTZ`, `published_at TIMESTAMPTZ`, `target_platforms TEXT[] NOT NULL`, `platform_post_ids JSONB DEFAULT '{}'::jsonb`, `error_message TEXT`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
   - `public.post_media`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE`, `media_url TEXT NOT NULL`, `media_type TEXT CHECK (media_type IN ('image', 'video'))`, `aspect_ratio TEXT`, `file_size_bytes BIGINT`, `created_at TIMESTAMPTZ`.
   - `public.post_analytics`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE`, `platform TEXT NOT NULL`, `views BIGINT DEFAULT 0`, `likes BIGINT DEFAULT 0`, `comments BIGINT DEFAULT 0`, `shares BIGINT DEFAULT 0`, `impressions BIGINT DEFAULT 0`, `recorded_at TIMESTAMPTZ DEFAULT now()`.
   - `public.activity_logs`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE`, `actor_id UUID REFERENCES public.profiles(id)`, `action TEXT NOT NULL`, `entity_type TEXT NOT NULL`, `entity_id UUID`, `details JSONB DEFAULT '{}'::jsonb`, `created_at TIMESTAMPTZ DEFAULT now()`.
3. **Index Optimization:**
   - B-tree indexes on all foreign keys: `idx_posts_workspace_id`, `idx_posts_scheduled_at`, `idx_members_workspace_user`.
   - GIN indexes on JSONB fields: `idx_social_accounts_metadata`, `idx_posts_platform_post_ids`.
   - Compound index for scheduler queries: `idx_posts_status_scheduled_at` on `posts(status, scheduled_at) WHERE status = 'SCHEDULED'`.
4. **Row Level Security (RLS) Implementation:**
   - Enable RLS on all 8 tables.
   - Implement helper function `public.is_workspace_member(ws_id UUID, user_id UUID) RETURNS BOOLEAN`.
   - Policies for SELECT, INSERT, UPDATE, DELETE enforcing workspace boundary and role checks (e.g. `creator` can insert posts, but only `admin`/`owner` can delete workspace or manage members).

---

### 5. Dependencies
- Successful completion of Ground State Prompt 08.
- PostgreSQL syntax standards in `PROJECT_RULES.md`.
- Vetted database skills in `.agents/skills/`.

---

### 6. Deliverables
1. Migration files in `supabase/migrations/` containing complete DDL, indexes, triggers, and RLS policies.
2. Helper functions and trigger definitions.
3. Seed dataset in `supabase/seed.sql`.
4. Database documentation in `supabase/README.md`.
5. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] 100% of tables have primary keys, explicit types, and referential constraints.
- [ ] 100% of public tables have Row Level Security enabled (`ENABLE ROW LEVEL SECURITY`).
- [ ] Compound indexes established for fast scheduler queries.
- [ ] Automated `updated_at` trigger attached to all mutable tables.
- [ ] Migration SQL parses without syntax errors in standard PostgreSQL 15+.

---

### 8. Verification Commands
```bash
# Verify migration files exist and contain RLS enable commands
Test-Path supabase\migrations\20261109000001_initial_schema.sql
Get-Content supabase\migrations\20261109000001_initial_schema.sql | Select-String "ENABLE ROW LEVEL SECURITY"
```

---

### 9. Expected Test Evidence
- SQL file in `supabase/migrations/` with 8 table DDL definitions and 8 explicit `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` statements.
- Documented RLS policies for each role (`owner`, `admin`, `creator`, `viewer`).

---

### 10. Failure Conditions
- Any table in `public` schema left without Row Level Security.
- Storing unencrypted sensitive OAuth tokens in plaintext without encryption flags.
- Missing indexes on foreign keys leading to sequential table scans.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(supabase): create postgresql schema, indexes and row level security policies`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 10.
