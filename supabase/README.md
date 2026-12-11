# Rexora Supabase PostgreSQL Database

## Architecture & Relational Model

The database layer runs on PostgreSQL 15+ via Supabase, enforcing strict multi-tenant isolation, enterprise data integrity, and Row Level Security (RLS) across all 21 public tables.

### Tables (21 Total)

1. `public.profiles` - User accounts mirroring Supabase Auth (`auth.users`).
2. `public.workspaces` - Primary multi-tenant boundary.
3. `public.workspace_settings` - Workspace configuration, timezones, and notification preferences.
4. `public.workspace_members` - Multi-tenant RBAC memberships (`owner`, `admin`, `editor`, `analyst`, `viewer`).
5. `public.workspace_invitations` - Cryptographic SHA-256 hashed team invites with 7-day expiration.
6. `public.social_accounts` - Connected platforms (YouTube, Instagram, Facebook).
7. `public.encrypted_social_tokens` - Encrypted OAuth credentials isolated from client access.
8. `public.posts` - Content lifecycle (DRAFT -> PENDING_APPROVAL -> APPROVED -> SCHEDULED -> PUBLISHED).
9. `public.post_targets` - Per-platform dispatch mapping.
10. `public.post_versions` - Immutable revision history.
11. `public.publishing_jobs` - Asynchronous background publishing queue.
12. `public.analytics_snapshots` - Aggregated time-series metrics.
13. `public.analytics_metrics` - Granular post-level analytics.
14. `public.media_folders` - Hierarchical asset organization.
15. `public.media_assets` - Supabase Storage file metadata (images, reels, documents).
16. `public.tasks` - Collaboration tasks and due dates.
17. `public.comments` - Discussion threads on posts and assets.
18. `public.chat_channels` - Real-time team channels.
19. `public.chat_messages` - Channel messages and file attachments.
20. `public.notifications` - In-app notification feed.
21. `public.activity_logs` - Sovereign audit trail.

### Security Definer Functions & RLS

- All 21 tables have `ENABLE ROW LEVEL SECURITY`.
- `is_workspace_member(UUID)` and `has_workspace_role(UUID, TEXT[])` are defined with `SECURITY DEFINER` and `SET search_path = ''`.
- Queries utilize `(SELECT auth.uid())` subquery wrapping for cached execution plan optimization.
