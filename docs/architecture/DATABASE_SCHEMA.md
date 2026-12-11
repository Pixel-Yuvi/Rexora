# Rexora Database Schema Specification

## Overview
PostgreSQL 15+ relational schema hosted on Supabase with 100% Row Level Security (RLS) enforcement across all 21 public tables.

## Entity Catalog

### 1. Multi-Tenant Identity & Workspaces
- **`public.profiles`**: Mirrored Supabase Auth accounts (`id UUID PRIMARY KEY REFERENCES auth.users(id)`).
- **`public.workspaces`**: Sovereign multi-tenant workspace root (`slug` unique, `plan`, `max_accounts`).
- **`public.workspace_settings`**: Workspace timezones (`Asia/Kolkata`), language, and notification settings.
- **`public.workspace_members`**: RBAC junction (`owner`, `admin`, `editor`, `analyst`, `viewer`).
- **`public.workspace_invitations`**: SHA-256 hashed invite tokens with 7-day expiration.

### 2. Social Channels & Security
- **`public.social_accounts`**: Connected profiles (`youtube`, `instagram`, `facebook`).
- **`public.encrypted_social_tokens`**: Isolated table storing AES-256 encrypted OAuth refresh and access tokens. Direct client access is strictly denied via RLS.

### 3. Content Lifecycle & Publishing
- **`public.posts`**: Post drafts and scheduled items. Statuses: `DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `SCHEDULED`, `PUBLISHING`, `PUBLISHED`, `FAILED`, `CANCELLED`.
- **`public.post_targets`**: Per-platform publication instances.
- **`public.post_versions`**: Immutable audit revision history.
- **`public.publishing_jobs`**: Background scheduler queue with retry count and lock leases.

### 4. Storage & Media
- **`public.media_folders`**: Hierarchical organization folders.
- **`public.media_assets`**: Supabase storage metadata for images (up to 50MB) and videos (up to 500MB).

### 5. Collaboration & Sovereign Audit
- **`public.tasks`**: Team task assignments with priority and due dates.
- **`public.comments`**: Discussion threads on posts and assets.
- **`public.chat_channels`**: Team real-time chat channels.
- **`public.chat_messages`**: Chat feed with attachments.
- **`public.notifications`**: User notification feed with read receipts.
- **`public.activity_logs`**: Immutable audit log of all workspace events.
