import crypto from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isPersistentStoreRequired, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin, getSupabaseForUser } from '../integrations/supabase.js';
import {
  PlatformAccountType,
  SocialAccountStatus,
  SocialPlatform,
} from '../integrations/core/providerInterface.js';
import {
  ActivityLogRecord,
  AnalyticsMetricRecord,
  AnalyticsSnapshotRecord,
  ChatChannelRecord,
  ChatMessageRecord,
  CreativeProjectRecord,
  MediaAssetRecord,
  NotificationRecord,
  PostRecord,
  PostVariationRecord,
  SocialAccountRecord,
  WorkspaceInvitationRecord,
  WorkspaceMemberRecord,
  WorkspaceRecord,
  WorkspaceSettingsRecord,
  db,
} from './repository.js';
import {
  AccountDeletionRequest,
  TwoFactorRecord,
  TwoFactorStatus,
  WorkspaceRole,
  resolveMemberPermissions,
} from '../types/auth.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ServiceUnavailableError,
  UnauthorizedError,
} from '../utils/problemDetails.js';
import { logger } from '../utils/logger.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string | undefined): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

export interface UserProfileRecord {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  timezone: string;
  preferredTheme: 'dark' | 'luxury' | 'amoled' | 'light' | 'system';
  uiPreferences?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListPostsQuery {
  limit?: number;
  cursorOffset?: number;
  cursorCreatedAt?: string;
  cursorId?: string;
  statuses?: string[];
  platforms?: string[];
  search?: string;
}

export interface IProfileRepository {
  getById(id: string, accessToken?: string): Promise<UserProfileRecord | null>;
  getByEmail(email: string): Promise<UserProfileRecord | null>;
  upsertProfile(
    profile: Partial<UserProfileRecord> & { id: string; email: string },
  ): Promise<UserProfileRecord>;
  updateOwnProfile(
    userId: string,
    updates: Partial<
      Pick<
        UserProfileRecord,
        'fullName' | 'avatarUrl' | 'timezone' | 'preferredTheme' | 'uiPreferences'
      >
    >,
    accessToken?: string,
  ): Promise<UserProfileRecord>;
}

export interface IPostRepository {
  listByWorkspace(
    workspaceId: string,
    query: ListPostsQuery,
    accessToken?: string,
  ): Promise<{ rows: PostRecord[]; totalCount: number }>;
  getById(postId: string, workspaceId: string, accessToken?: string): Promise<PostRecord | null>;
  findWorkspaceId(postId: string, accessToken?: string): Promise<string | null>;
  create(
    input: {
      workspaceId: string;
      authorId: string;
      title: string;
      content: string;
      status: PostRecord['status'];
      scheduledAt?: string;
      targetPlatforms: string[];
      platformOverrides?: Partial<Record<SocialPlatform, PostVariationRecord>>;
      tags: string[];
      mediaIds: string[];
    },
    accessToken?: string,
  ): Promise<PostRecord>;
  update(
    postId: string,
    workspaceId: string,
    updates: Partial<
      Pick<
        PostRecord,
        | 'title'
        | 'content'
        | 'status'
        | 'scheduledAt'
        | 'targetPlatforms'
        | 'platformOverrides'
        | 'tags'
        | 'mediaIds'
        | 'approvedBy'
        | 'approvedAt'
        | 'rejectionReason'
      >
    >,
    accessToken?: string,
  ): Promise<PostRecord>;
  delete(postId: string, workspaceId: string, accessToken?: string): Promise<boolean>;
}

export interface IInvitationRepository {
  create(
    record: Omit<WorkspaceInvitationRecord, 'id' | 'createdAt'>,
    accessToken?: string,
  ): Promise<WorkspaceInvitationRecord>;
  findByTokenHash(tokenHash: string): Promise<WorkspaceInvitationRecord | null>;
  findWorkspaceId(invitationId: string, accessToken?: string): Promise<string | null>;
  acceptAtomic(
    params: {
      invitationId: string;
      tokenHash: string;
      workspaceId: string;
      userId: string;
      userEmail: string;
      role: WorkspaceRole;
      invitedBy: string;
    },
    accessToken?: string,
  ): Promise<{ workspaceId: string; role: WorkspaceRole }>;
  revoke(invitationId: string, workspaceId: string, accessToken?: string): Promise<void>;
  listPending(workspaceId: string, accessToken?: string): Promise<WorkspaceInvitationRecord[]>;
}

export interface IWorkspaceRepository {
  listForUser(userId: string, accessToken?: string): Promise<WorkspaceRecord[]>;
  getByIdOrSlug(idOrSlug: string, accessToken?: string): Promise<WorkspaceRecord | null>;
  create(
    ownerId: string,
    name: string,
    slug: string,
    timezone?: string,
    accessToken?: string,
  ): Promise<WorkspaceRecord>;
  update(
    workspaceId: string,
    updates: { name?: string; slug?: string },
    accessToken?: string,
  ): Promise<WorkspaceRecord>;
  getMemberRole(
    workspaceId: string,
    userId: string,
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord | null>;
  listMembers(
    workspaceId: string,
    accessToken?: string,
  ): Promise<Array<WorkspaceMemberRecord & { email: string; name: string; avatarUrl?: string }>>;
  updateMemberRole(
    workspaceId: string,
    memberOrUserId: string,
    newRole: WorkspaceRole,
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord>;
  removeMember(workspaceId: string, memberOrUserId: string, accessToken?: string): Promise<boolean>;
  getSettings(workspaceId: string, accessToken?: string): Promise<WorkspaceSettingsRecord>;
  listActivityLogs(
    workspaceId: string,
    limit: number,
    accessToken?: string,
  ): Promise<ActivityLogRecord[]>;
}

export interface IMediaRepository {
  listByWorkspace(workspaceId: string, accessToken?: string): Promise<MediaAssetRecord[]>;
  getById(
    mediaId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<MediaAssetRecord | null>;
  findWorkspaceId(mediaId: string, accessToken?: string): Promise<string | null>;
  create(
    input: {
      workspaceId: string;
      folderId?: string;
      storagePath: string;
      publicUrl: string;
      fileName: string;
      mimeType: string;
      fileSizeBytes: number;
      mediaType: 'image' | 'video' | 'audio' | 'document';
      uploaderId: string;
    },
    accessToken?: string,
  ): Promise<MediaAssetRecord>;
  delete(mediaId: string, workspaceId: string, accessToken?: string): Promise<boolean>;
}

export interface ICreativeProjectRepository {
  listByWorkspace(workspaceId: string, accessToken?: string): Promise<CreativeProjectRecord[]>;
  getById(
    projectId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<CreativeProjectRecord | null>;
  upsert(
    input: {
      id?: string;
      workspaceId: string;
      authorId: string;
      title: string;
      mode: 'clipper' | 'voice' | 'motion';
      projectState: Record<string, unknown>;
      lastExportMediaId?: string;
    },
    accessToken?: string,
  ): Promise<CreativeProjectRecord>;
  delete(projectId: string, workspaceId: string, accessToken?: string): Promise<boolean>;
}

export interface IChatRepository {
  listChannels(
    workspaceId: string,
    userId?: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord[]>;
  getChannel(
    channelId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord | null>;
  findChannelByName(
    workspaceId: string,
    name: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord | null>;
  createChannel(
    input: {
      workspaceId: string;
      name: string;
      topic?: string;
      isPrivate: boolean;
      memberIds?: string[];
      createdBy: string;
    },
    accessToken?: string,
  ): Promise<ChatChannelRecord>;
  listMessages(
    channelId: string,
    workspaceId: string,
    limit: number,
    accessToken?: string,
  ): Promise<ChatMessageRecord[]>;
  createMessage(
    input: {
      channelId: string;
      workspaceId: string;
      authorId: string;
      authorName?: string;
      authorAvatar?: string;
      message: string;
      attachments: Record<string, unknown>[];
    },
    accessToken?: string,
  ): Promise<ChatMessageRecord>;
}

export interface INotificationRepository {
  listForUser(
    workspaceId: string,
    userId: string,
    unreadOnly: boolean,
    accessToken?: string,
  ): Promise<NotificationRecord[]>;
  getUnreadCount(workspaceId: string, userId: string, accessToken?: string): Promise<number>;
  create(
    input: Omit<NotificationRecord, 'id' | 'isRead' | 'readAt' | 'createdAt'>,
  ): Promise<NotificationRecord>;
  markAsRead(
    workspaceId: string,
    userId: string,
    notificationId: string,
    accessToken?: string,
  ): Promise<NotificationRecord | null>;
  markAllAsRead(workspaceId: string, userId: string, accessToken?: string): Promise<number>;
}

export interface ISocialAccountRepository {
  listByWorkspace(workspaceId: string, accessToken?: string): Promise<SocialAccountRecord[]>;
  listActiveByWorkspace(workspaceId: string): Promise<SocialAccountRecord[]>;
  getById(
    accountId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<SocialAccountRecord | null>;
  getByIdForWorker(accountId: string): Promise<SocialAccountRecord | null>;
  findByPlatformAccount(
    workspaceId: string,
    platform: SocialPlatform,
    platformAccountId: string,
  ): Promise<SocialAccountRecord | null>;
  upsert(input: {
    workspaceId: string;
    platform: SocialPlatform;
    accountName: string;
    platformAccountId: string;
    avatarUrl?: string;
    accountType: PlatformAccountType;
    status: SocialAccountStatus;
    tokenExpiresAt?: string;
    metadata: Record<string, unknown>;
  }): Promise<SocialAccountRecord>;
  updateStatusAndExpiry(
    accountId: string,
    status: SocialAccountStatus,
    tokenExpiresAt?: string,
  ): Promise<void>;
  delete(accountId: string, workspaceId: string, accessToken?: string): Promise<boolean>;
}

export interface IAnalyticsRepository {
  insertMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord>;
  replaceDailyAccountMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord>;
  listMetrics(
    workspaceId: string,
    sinceIso?: string,
    accessToken?: string,
  ): Promise<AnalyticsMetricRecord[]>;
  listMetricsForWorker(workspaceId: string, sinceIso?: string): Promise<AnalyticsMetricRecord[]>;
  upsertDailySnapshot(
    snapshot: Omit<AnalyticsSnapshotRecord, 'id' | 'recordedAt'> & {
      id?: string;
      recordedAt?: string;
    },
  ): Promise<AnalyticsSnapshotRecord>;
  getLatestSnapshot(
    workspaceId: string,
    accessToken?: string,
  ): Promise<AnalyticsSnapshotRecord | null>;
}

function getScopedClient(accessToken?: string, useAdminFallback = false): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new ServiceUnavailableError(
      'DATABASE_UNCONFIGURED: Persistent Supabase database credentials are required outside sandbox/test mode.',
    );
  }
  if (accessToken) {
    return getSupabaseForUser(accessToken);
  }
  if (useAdminFallback) {
    return getSupabaseAdmin();
  }
  throw new ServiceUnavailableError(
    'Authenticated user token is required for RLS-scoped database operation.',
  );
}

function mapSupabaseError(
  err: { code?: string; message?: string; details?: string },
  context: string,
): never {
  logger.error('PostgreSQL repository operation failed', {
    context,
    code: err.code,
    message: err.message,
  });
  if (err.code === '42501') {
    throw new ForbiddenError(err.message || 'Database row-level security denied this operation');
  }
  if (err.code === '23505') {
    throw new ConflictError(err.message || 'Record already exists');
  }
  if (err.code === '22P02' || err.code === '23503' || err.code === '23514') {
    throw new BadRequestError(err.message || 'Invalid reference or field constraint');
  }
  if (err.code === 'PGRST116') {
    throw new NotFoundError('Requested record was not found');
  }
  throw new ServiceUnavailableError(err.message || `Database error during ${context}`);
}

function mapPostRow(row: Record<string, unknown>): PostRecord {
  return {
    id: String(row.id),
    workspaceId: String(row.workspace_id),
    authorId: String(row.author_id),
    title: typeof row.title === 'string' ? row.title : 'Untitled Post',
    content: String(row.content || ''),
    status: String(row.status || 'DRAFT') as PostRecord['status'],
    scheduledAt: row.scheduled_at ? String(row.scheduled_at) : undefined,
    publishedAt: row.published_at ? String(row.published_at) : undefined,
    targetPlatforms: Array.isArray(row.target_platforms)
      ? row.target_platforms.map(String)
      : ['youtube'],
    platformOverrides:
      row.platform_overrides && typeof row.platform_overrides === 'object'
        ? (row.platform_overrides as Partial<Record<SocialPlatform, PostVariationRecord>>)
        : {},
    mediaIds: Array.isArray(row.media_ids) ? row.media_ids.map(String) : [],
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    approvedBy: row.approved_by ? String(row.approved_by) : undefined,
    approvedAt: row.approved_at ? String(row.approved_at) : undefined,
    rejectionReason: row.rejection_reason ? String(row.rejection_reason) : undefined,
    retryCount: typeof row.retry_count === 'number' ? row.retry_count : 0,
    maxRetries: typeof row.max_retries === 'number' ? row.max_retries : 3,
    lastError: row.error_message ? String(row.error_message) : undefined,
    leaseExpiresAt: row.lease_expires_at ? String(row.lease_expires_at) : undefined,
    claimedByWorker: row.claimed_by_worker ? String(row.claimed_by_worker) : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

// ============================================================================
// SUPABASE POSTGRESQL IMPLEMENTATIONS
// ============================================================================

export class SupabaseProfileRepository implements IProfileRepository {
  async getById(id: string, accessToken?: string): Promise<UserProfileRecord | null> {
    if (!isUuid(id)) return null;
    const client = getScopedClient(accessToken, true);
    const { data, error } = await client.from('profiles').select('*').eq('id', id).maybeSingle();
    if (error) mapSupabaseError(error, 'profiles.getById');
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      avatarUrl: data.avatar_url ?? undefined,
      timezone: data.timezone || 'Asia/Kolkata',
      preferredTheme: (data.preferred_theme as UserProfileRecord['preferredTheme']) || 'dark',
      uiPreferences:
        data.ui_preferences && typeof data.ui_preferences === 'object'
          ? data.ui_preferences
          : undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async getByEmail(email: string): Promise<UserProfileRecord | null> {
    const client = getScopedClient(undefined, true);
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();
    if (error) mapSupabaseError(error, 'profiles.getByEmail');
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      avatarUrl: data.avatar_url ?? undefined,
      timezone: data.timezone || 'Asia/Kolkata',
      preferredTheme: (data.preferred_theme as UserProfileRecord['preferredTheme']) || 'dark',
      uiPreferences:
        data.ui_preferences && typeof data.ui_preferences === 'object'
          ? data.ui_preferences
          : undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async upsertProfile(
    profile: Partial<UserProfileRecord> & { id: string; email: string },
  ): Promise<UserProfileRecord> {
    const client = getScopedClient(undefined, true);
    const normalizedEmail = profile.email.trim().toLowerCase();
    const { data, error } = await client
      .from('profiles')
      .upsert(
        {
          id: profile.id,
          email: normalizedEmail,
          full_name: profile.fullName || normalizedEmail.split('@')[0] || 'Rexora User',
          avatar_url: profile.avatarUrl ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'profiles.upsertProfile');
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      avatarUrl: data.avatar_url ?? undefined,
      timezone: data.timezone || 'Asia/Kolkata',
      preferredTheme: (data.preferred_theme as UserProfileRecord['preferredTheme']) || 'dark',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async updateOwnProfile(
    userId: string,
    updates: Partial<
      Pick<
        UserProfileRecord,
        'fullName' | 'avatarUrl' | 'timezone' | 'preferredTheme' | 'uiPreferences'
      >
    >,
    accessToken?: string,
  ): Promise<UserProfileRecord> {
    const client = getScopedClient(accessToken, false);
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.fullName !== undefined) patch.full_name = updates.fullName;
    if (updates.avatarUrl !== undefined) patch.avatar_url = updates.avatarUrl;
    if (updates.timezone !== undefined) patch.timezone = updates.timezone;
    if (updates.preferredTheme !== undefined) patch.preferred_theme = updates.preferredTheme;
    if (updates.uiPreferences !== undefined) patch.ui_preferences = updates.uiPreferences;

    const { data, error } = await client
      .from('profiles')
      .update(patch)
      .eq('id', userId)
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'profiles.updateOwnProfile');
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      avatarUrl: data.avatar_url ?? undefined,
      timezone: data.timezone || 'Asia/Kolkata',
      preferredTheme: (data.preferred_theme as UserProfileRecord['preferredTheme']) || 'dark',
      uiPreferences:
        data.ui_preferences && typeof data.ui_preferences === 'object'
          ? data.ui_preferences
          : undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }
}

export class SupabasePostRepository implements IPostRepository {
  async listByWorkspace(
    workspaceId: string,
    query: ListPostsQuery,
    accessToken?: string,
  ): Promise<{ rows: PostRecord[]; totalCount: number }> {
    if (!isUuid(workspaceId)) return { rows: [], totalCount: 0 };
    const client = getScopedClient(accessToken);

    let builder = client
      .from('posts')
      .select('*', { count: 'exact' })
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false });

    if (query.statuses && query.statuses.length > 0) {
      builder = builder.in('status', query.statuses);
    }
    if (query.platforms && query.platforms.length > 0) {
      builder = builder.overlaps('target_platforms', query.platforms);
    }
    if (query.search && query.search.trim()) {
      const q = query.search
        .trim()
        .replace(/[^a-zA-Z0-9\s_-]/g, ' ')
        .trim();
      if (q) {
        builder = builder.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
      }
    }
    if (query.cursorCreatedAt && query.cursorId) {
      builder = builder.or(
        `created_at.lt.${query.cursorCreatedAt},and(created_at.eq.${query.cursorCreatedAt},id.lt.${query.cursorId})`,
      );
    }

    const limit = query.limit ?? 10;
    const { data, count, error } = await builder.limit(limit);
    if (error) mapSupabaseError(error, 'posts.listByWorkspace');

    return {
      rows: (data || []).map((row) => mapPostRow(row as Record<string, unknown>)),
      totalCount: count ?? (data ? data.length : 0),
    };
  }

  async getById(
    postId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<PostRecord | null> {
    if (!isUuid(postId) || !isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('posts')
      .select('*')
      .eq('id', postId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'posts.getById');
    return data ? mapPostRow(data as Record<string, unknown>) : null;
  }

  async findWorkspaceId(postId: string, accessToken?: string): Promise<string | null> {
    if (!isUuid(postId)) return null;
    const client = getScopedClient(accessToken, true);
    const { data, error } = await client
      .from('posts')
      .select('workspace_id')
      .eq('id', postId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'posts.findWorkspaceId');
    return data?.workspace_id ? String(data.workspace_id) : null;
  }

  async create(
    input: {
      workspaceId: string;
      authorId: string;
      title: string;
      content: string;
      status: PostRecord['status'];
      scheduledAt?: string;
      targetPlatforms: string[];
      platformOverrides?: Partial<Record<SocialPlatform, PostVariationRecord>>;
      tags: string[];
      mediaIds: string[];
    },
    accessToken?: string,
  ): Promise<PostRecord> {
    const client = getScopedClient(accessToken);
    const candidateMediaIds = (input.mediaIds || []).filter((id) => isUuid(id));
    let safeMediaIds: string[] = [];
    if (candidateMediaIds.length > 0) {
      const { data: ownedMedia, error: mediaErr } = await client
        .from('media_assets')
        .select('id')
        .eq('workspace_id', input.workspaceId)
        .in('id', candidateMediaIds);
      if (mediaErr) mapSupabaseError(mediaErr, 'posts.verifyMediaOwnership');
      const ownedSet = new Set((ownedMedia || []).map((m) => String(m.id)));
      safeMediaIds = candidateMediaIds.filter((id) => ownedSet.has(id));
    }
    const { data, error } = await client
      .from('posts')
      .insert({
        workspace_id: input.workspaceId,
        author_id: input.authorId,
        title: input.title,
        content: input.content,
        status: input.status,
        scheduled_at: input.scheduledAt ?? null,
        target_platforms: input.targetPlatforms,
        platform_overrides: input.platformOverrides || {},
        tags: input.tags || [],
        media_ids: safeMediaIds,
      })
      .select('*')
      .single();

    if (error) mapSupabaseError(error, 'posts.create');
    return mapPostRow(data as Record<string, unknown>);
  }

  async update(
    postId: string,
    workspaceId: string,
    updates: Partial<
      Pick<
        PostRecord,
        | 'title'
        | 'content'
        | 'status'
        | 'scheduledAt'
        | 'targetPlatforms'
        | 'platformOverrides'
        | 'tags'
        | 'mediaIds'
        | 'approvedBy'
        | 'approvedAt'
        | 'rejectionReason'
      >
    >,
    accessToken?: string,
  ): Promise<PostRecord> {
    if (!isUuid(postId) || !isUuid(workspaceId)) {
      throw new NotFoundError(`Post with ID '${postId}' not found in this workspace.`);
    }
    const client = getScopedClient(accessToken);
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.title !== undefined) patch.title = updates.title;
    if (updates.content !== undefined) patch.content = updates.content;
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.scheduledAt !== undefined) patch.scheduled_at = updates.scheduledAt ?? null;
    if (updates.targetPlatforms !== undefined) patch.target_platforms = updates.targetPlatforms;
    if (updates.platformOverrides !== undefined)
      patch.platform_overrides = updates.platformOverrides;
    if (updates.tags !== undefined) patch.tags = updates.tags;
    if (updates.mediaIds !== undefined) {
      const candidateIds = updates.mediaIds.filter((id) => isUuid(id));
      if (candidateIds.length > 0) {
        const { data: ownedMedia, error: mediaErr } = await client
          .from('media_assets')
          .select('id')
          .eq('workspace_id', workspaceId)
          .in('id', candidateIds);
        if (mediaErr) mapSupabaseError(mediaErr, 'posts.verifyUpdateMediaOwnership');
        const ownedSet = new Set((ownedMedia || []).map((m) => String(m.id)));
        patch.media_ids = candidateIds.filter((id) => ownedSet.has(id));
      } else {
        patch.media_ids = [];
      }
    }
    if (updates.approvedBy !== undefined) patch.approved_by = updates.approvedBy;
    if (updates.approvedAt !== undefined) patch.approved_at = updates.approvedAt;
    if (updates.rejectionReason !== undefined) patch.rejection_reason = updates.rejectionReason;

    const { data, error } = await client
      .from('posts')
      .update(patch)
      .eq('id', postId)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (error) mapSupabaseError(error, 'posts.update');
    if (!data) throw new NotFoundError(`Post with ID '${postId}' not found in this workspace.`);
    return mapPostRow(data as Record<string, unknown>);
  }

  async delete(postId: string, workspaceId: string, accessToken?: string): Promise<boolean> {
    if (!isUuid(postId) || !isUuid(workspaceId)) return false;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('posts')
      .delete()
      .eq('id', postId)
      .eq('workspace_id', workspaceId)
      .select('id')
      .maybeSingle();
    if (error) mapSupabaseError(error, 'posts.delete');
    return Boolean(data?.id);
  }
}

export class SupabaseInvitationRepository implements IInvitationRepository {
  async create(
    record: Omit<WorkspaceInvitationRecord, 'id' | 'createdAt'>,
    accessToken?: string,
  ): Promise<WorkspaceInvitationRecord> {
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspace_invitations')
      .insert({
        workspace_id: record.workspaceId,
        email: record.email.toLowerCase(),
        role: record.role,
        invited_by: record.invitedBy,
        token_hash: record.tokenHash,
        expires_at: record.expiresAt,
      })
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'invitations.create');
    return {
      id: data.id,
      workspaceId: data.workspace_id,
      email: data.email,
      role: data.role as WorkspaceRole,
      invitedBy: data.invited_by,
      tokenHash: data.token_hash,
      expiresAt: data.expires_at,
      acceptedAt: data.accepted_at ?? undefined,
      revokedAt: data.revoked_at ?? undefined,
      createdAt: data.created_at,
    };
  }

  async findByTokenHash(tokenHash: string): Promise<WorkspaceInvitationRecord | null> {
    const client = getScopedClient(undefined, true);
    const { data, error } = await client
      .from('workspace_invitations')
      .select('*')
      .eq('token_hash', tokenHash)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'invitations.findByTokenHash');
    if (!data) return null;
    return {
      id: data.id,
      workspaceId: data.workspace_id,
      email: data.email,
      role: data.role as WorkspaceRole,
      invitedBy: data.invited_by,
      tokenHash: data.token_hash,
      expiresAt: data.expires_at,
      acceptedAt: data.accepted_at ?? undefined,
      revokedAt: data.revoked_at ?? undefined,
      createdAt: data.created_at,
    };
  }

  async findWorkspaceId(invitationId: string, accessToken?: string): Promise<string | null> {
    if (!isUuid(invitationId)) return null;
    const client = getScopedClient(accessToken, true);
    const { data, error } = await client
      .from('workspace_invitations')
      .select('workspace_id')
      .eq('id', invitationId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'invitations.findWorkspaceId');
    return data?.workspace_id ? String(data.workspace_id) : null;
  }

  async acceptAtomic(
    params: {
      invitationId: string;
      tokenHash: string;
      workspaceId: string;
      userId: string;
      userEmail: string;
      role: WorkspaceRole;
      invitedBy: string;
    },
    accessToken?: string,
  ): Promise<{ workspaceId: string; role: WorkspaceRole }> {
    // Prefer DB-level transactional RPC when migration 008 is applied; only fall back if RPC missing
    if (accessToken) {
      const userClient = getScopedClient(accessToken);
      const { data: rpcData, error: rpcErr } = await userClient.rpc('accept_workspace_invitation', {
        p_token_hash: params.tokenHash,
      });
      if (!rpcErr && rpcData) {
        return rpcData as { workspaceId: string; role: WorkspaceRole };
      }
      if (
        rpcErr &&
        rpcErr.code !== 'PGRST202' &&
        !rpcErr.message.includes('Could not find the function')
      ) {
        if (rpcErr.message.includes('Unauthorized:')) throw new UnauthorizedError(rpcErr.message);
        if (rpcErr.message.includes('Forbidden:')) throw new ForbiddenError(rpcErr.message);
        if (rpcErr.message.includes('NotFound:')) throw new NotFoundError(rpcErr.message);
        if (rpcErr.message.includes('BadRequest:')) throw new BadRequestError(rpcErr.message);
        mapSupabaseError(rpcErr, 'invitations.acceptAtomic.rpc');
      }
      if (!rpcErr && !rpcData) {
        throw new BadRequestError('Invitation acceptance did not return confirmation.');
      }
    }

    const admin = getScopedClient(undefined, true);
    const now = new Date().toISOString();

    const { data: existingMember } = await admin
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', params.workspaceId)
      .eq('user_id', params.userId)
      .maybeSingle();

    const resolvedRole: WorkspaceRole = existingMember?.role === 'owner' ? 'owner' : params.role;

    const { data: claimed, error: claimErr } = await admin
      .from('workspace_invitations')
      .update({ accepted_at: now })
      .eq('id', params.invitationId)
      .is('accepted_at', null)
      .is('revoked_at', null)
      .gt('expires_at', now)
      .select('*')
      .maybeSingle();

    if (claimErr) mapSupabaseError(claimErr, 'invitations.acceptAtomic.claim');
    if (!claimed) {
      throw new BadRequestError('This invitation has already been used, revoked, or expired');
    }

    const perms = resolveMemberPermissions(resolvedRole);
    const { error: memberErr } = await admin.from('workspace_members').upsert(
      {
        workspace_id: params.workspaceId,
        user_id: params.userId,
        role: resolvedRole,
        status: 'approved',
        permissions: perms,
        invited_by: params.invitedBy,
        approved_by: params.invitedBy,
        approved_at: now,
      },
      { onConflict: 'workspace_id,user_id' },
    );
    if (memberErr) {
      // Roll back accepted_at claim on member write failure
      await admin
        .from('workspace_invitations')
        .update({ accepted_at: null })
        .eq('id', params.invitationId);
      mapSupabaseError(memberErr, 'invitations.acceptAtomic.member');
    }

    await admin.from('activity_logs').insert({
      workspace_id: params.workspaceId,
      actor_id: params.userId,
      action: 'invitation.accepted',
      entity_type: 'invitation',
      entity_id: params.invitationId,
      details: { email: params.userEmail, role: resolvedRole },
    });

    return { workspaceId: params.workspaceId, role: resolvedRole };
  }

  async revoke(invitationId: string, workspaceId: string, accessToken?: string): Promise<void> {
    if (!isUuid(invitationId) || !isUuid(workspaceId)) {
      throw new NotFoundError('Invitation record not found');
    }
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspace_invitations')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', invitationId)
      .eq('workspace_id', workspaceId)
      .select('id')
      .maybeSingle();
    if (error) mapSupabaseError(error, 'invitations.revoke');
    if (!data) throw new NotFoundError('Invitation record not found');
  }

  async listPending(
    workspaceId: string,
    accessToken?: string,
  ): Promise<WorkspaceInvitationRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspace_invitations')
      .select('*')
      .eq('workspace_id', workspaceId)
      .is('accepted_at', null)
      .is('revoked_at', null)
      .order('created_at', { ascending: false });
    if (error) mapSupabaseError(error, 'invitations.listPending');
    return (data || []).map((row) => ({
      id: row.id,
      workspaceId: row.workspace_id,
      email: row.email,
      role: row.role as WorkspaceRole,
      invitedBy: row.invited_by,
      tokenHash: row.token_hash,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at ?? undefined,
      revokedAt: row.revoked_at ?? undefined,
      createdAt: row.created_at,
    }));
  }
}

export class SupabaseWorkspaceRepository implements IWorkspaceRepository {
  async listForUser(userId: string, accessToken?: string): Promise<WorkspaceRecord[]> {
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspaces')
      .select(
        'id, name, slug, owner_id, plan, created_at, updated_at, workspace_members!inner(role, user_id, status), workspace_settings(timezone)',
      )
      .eq('workspace_members.user_id', userId)
      .eq('workspace_members.status', 'approved')
      .order('created_at', { ascending: true });
    if (error) mapSupabaseError(error, 'workspaces.listForUser');
    return (data || []).map((w: Record<string, unknown>) => {
      const members = Array.isArray(w.workspace_members)
        ? (w.workspace_members as Array<Record<string, unknown>>)
        : [];
      const settings = Array.isArray(w.workspace_settings)
        ? (w.workspace_settings[0] as Record<string, unknown> | undefined)
        : (w.workspace_settings as Record<string, unknown> | undefined);
      return {
        id: String(w.id),
        name: String(w.name),
        slug: String(w.slug),
        ownerId: String(w.owner_id),
        plan: String(w.plan) as WorkspaceRecord['plan'],
        role: (members[0]?.role as WorkspaceRole | undefined) || undefined,
        timezone: settings?.timezone ? String(settings.timezone) : 'Asia/Kolkata',
        createdAt: String(w.created_at),
        updatedAt: String(w.updated_at),
      };
    });
  }

  async getByIdOrSlug(idOrSlug: string, accessToken?: string): Promise<WorkspaceRecord | null> {
    const client = getScopedClient(accessToken);
    const q = isUuid(idOrSlug)
      ? client.from('workspaces').select('*').eq('id', idOrSlug)
      : client.from('workspaces').select('*').eq('slug', idOrSlug);
    const { data, error } = await q.maybeSingle();
    if (error) mapSupabaseError(error, 'workspaces.getByIdOrSlug');
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      ownerId: data.owner_id,
      plan: data.plan,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async create(
    ownerId: string,
    name: string,
    slug: string,
    timezone = 'Asia/Kolkata',
    accessToken?: string,
  ): Promise<WorkspaceRecord> {
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspaces')
      .insert({ name, slug, owner_id: ownerId, plan: 'pro' })
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'workspaces.create');

    // Update default settings timezone & owner member permissions cleanly via admin/user scope
    await client.from('workspace_settings').update({ timezone }).eq('workspace_id', data.id);

    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      ownerId: data.owner_id,
      plan: data.plan,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async update(
    workspaceId: string,
    updates: { name?: string; slug?: string },
    accessToken?: string,
  ): Promise<WorkspaceRecord> {
    if (!isUuid(workspaceId)) throw new NotFoundError(`Workspace '${workspaceId}' not found.`);
    const client = getScopedClient(accessToken);
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.name !== undefined) patch.name = updates.name;
    if (updates.slug !== undefined) patch.slug = updates.slug;
    const { data, error } = await client
      .from('workspaces')
      .update(patch)
      .eq('id', workspaceId)
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'workspaces.update');
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      ownerId: data.owner_id,
      plan: data.plan,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async getMemberRole(
    workspaceIdOrSlug: string,
    userId: string,
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord | null> {
    if (!isUuid(userId)) return null;
    const client = getScopedClient(accessToken);
    let targetWsId = workspaceIdOrSlug;
    if (!isUuid(workspaceIdOrSlug)) {
      const ws = await this.getByIdOrSlug(workspaceIdOrSlug, accessToken);
      if (!ws) return null;
      targetWsId = ws.id;
    }

    const { data, error } = await client
      .from('workspace_members')
      .select('*')
      .eq('workspace_id', targetWsId)
      .or(`user_id.eq.${userId},id.eq.${userId}`)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'workspaces.getMemberRole');
    if (!data) return null;
    return {
      id: data.id,
      workspaceId: data.workspace_id,
      userId: data.user_id,
      role: data.role as WorkspaceRole,
      status: data.status,
      permissions: data.permissions,
      approvedBy: data.approved_by ?? undefined,
      approvedAt: data.approved_at ?? undefined,
      createdAt: data.created_at,
    };
  }

  async listMembers(
    workspaceId: string,
    accessToken?: string,
  ): Promise<Array<WorkspaceMemberRecord & { email: string; name: string; avatarUrl?: string }>> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspace_members')
      .select(
        'id, workspace_id, user_id, role, status, permissions, approved_by, approved_at, created_at, profiles!workspace_members_user_id_fkey(email, full_name, avatar_url)',
      )
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true });

    if (error) mapSupabaseError(error, 'workspaces.listMembers');
    return (data || []).map((row: Record<string, unknown>) => {
      const prof = Array.isArray(row.profiles)
        ? (row.profiles[0] as Record<string, unknown> | undefined)
        : (row.profiles as Record<string, unknown> | undefined);
      return {
        id: String(row.id),
        workspaceId: String(row.workspace_id),
        userId: String(row.user_id),
        role: String(row.role) as WorkspaceRole,
        status: (row.status as WorkspaceMemberRecord['status']) || 'approved',
        permissions: (row.permissions as WorkspaceMemberRecord['permissions']) || undefined,
        approvedBy: row.approved_by ? String(row.approved_by) : undefined,
        approvedAt: row.approved_at ? String(row.approved_at) : undefined,
        createdAt: String(row.created_at),
        email: prof?.email
          ? String(prof.email)
          : `member-${String(row.user_id).slice(0, 8)}@rexora.io`,
        name: prof?.full_name ? String(prof.full_name) : 'Workspace Member',
        avatarUrl: prof?.avatar_url ? String(prof.avatar_url) : undefined,
      };
    });
  }

  async updateMemberRole(
    workspaceId: string,
    memberOrUserId: string,
    newRole: WorkspaceRole,
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord> {
    if (!isUuid(workspaceId) || !isUuid(memberOrUserId)) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    const client = getScopedClient(accessToken);
    const { data: existing, error: findErr } = await client
      .from('workspace_members')
      .select('*')
      .eq('workspace_id', workspaceId)
      .or(`id.eq.${memberOrUserId},user_id.eq.${memberOrUserId}`)
      .maybeSingle();
    if (findErr) mapSupabaseError(findErr, 'workspaces.updateMemberRole.find');
    if (!existing) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }

    if (existing.role === 'owner' && newRole !== 'owner') {
      const { count } = await client
        .from('workspace_members')
        .select('id', { count: 'exact', head: true })
        .eq('workspace_id', workspaceId)
        .eq('role', 'owner');
      if ((count ?? 0) <= 1) {
        throw new BadRequestError('Cannot demote the sole owner of a workspace.');
      }
    }

    const perms = resolveMemberPermissions(newRole);
    const { data, error } = await client
      .from('workspace_members')
      .update({ role: newRole, permissions: perms, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
      .eq('workspace_id', workspaceId)
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'workspaces.updateMemberRole.update');
    return {
      id: data.id,
      workspaceId: data.workspace_id,
      userId: data.user_id,
      role: data.role as WorkspaceRole,
      status: data.status,
      permissions: data.permissions,
      approvedBy: data.approved_by ?? undefined,
      approvedAt: data.approved_at ?? undefined,
      createdAt: data.created_at,
    };
  }

  async removeMember(
    workspaceId: string,
    memberOrUserId: string,
    accessToken?: string,
  ): Promise<boolean> {
    if (!isUuid(workspaceId) || !isUuid(memberOrUserId)) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    const client = getScopedClient(accessToken);
    const { data: existing, error: findErr } = await client
      .from('workspace_members')
      .select('id, role')
      .eq('workspace_id', workspaceId)
      .or(`id.eq.${memberOrUserId},user_id.eq.${memberOrUserId}`)
      .maybeSingle();
    if (findErr) mapSupabaseError(findErr, 'workspaces.removeMember.find');
    if (!existing) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    if (existing.role === 'owner') {
      const { count } = await client
        .from('workspace_members')
        .select('id', { count: 'exact', head: true })
        .eq('workspace_id', workspaceId)
        .eq('role', 'owner');
      if ((count ?? 0) <= 1) {
        throw new BadRequestError('Cannot remove the sole owner of a workspace.');
      }
    }
    const { error } = await client
      .from('workspace_members')
      .delete()
      .eq('id', existing.id)
      .eq('workspace_id', workspaceId);
    if (error) mapSupabaseError(error, 'workspaces.removeMember.delete');
    return true;
  }

  async getSettings(workspaceId: string, accessToken?: string): Promise<WorkspaceSettingsRecord> {
    if (!isUuid(workspaceId)) {
      throw new NotFoundError(`Workspace '${workspaceId}' not found.`);
    }
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('workspace_settings')
      .select('*')
      .eq('workspace_id', workspaceId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'workspaces.getSettings');
    if (!data) {
      return {
        workspaceId,
        requireApproval: true,
        requireMemberApproval: true,
        approvedEmailAllowlist: [],
        defaultTimezone: 'Asia/Kolkata',
        brandVoice: 'Authoritative studio voice',
        updatedAt: new Date().toISOString(),
      };
    }
    return {
      workspaceId: data.workspace_id,
      requireApproval: Boolean(data.approval_workflow_enabled ?? true),
      requireMemberApproval: Boolean(data.require_member_approval ?? true),
      approvedEmailAllowlist: Array.isArray(data.approved_email_allowlist)
        ? data.approved_email_allowlist
        : [],
      defaultTimezone: String(data.timezone || 'Asia/Kolkata'),
      brandVoice: String(data.brand_voice || 'Authoritative studio voice'),
      updatedAt: String(data.updated_at || new Date().toISOString()),
    };
  }

  async listActivityLogs(
    workspaceId: string,
    limit: number,
    accessToken?: string,
  ): Promise<ActivityLogRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('activity_logs')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) mapSupabaseError(error, 'workspaces.listActivityLogs');
    return (data || []).map((a) => ({
      id: a.id,
      workspaceId: a.workspace_id,
      actorId: a.actor_id ?? undefined,
      action: a.action,
      entityType: a.entity_type,
      entityId: a.entity_id ?? undefined,
      details: (a.details as Record<string, unknown>) || {},
      createdAt: a.created_at,
    }));
  }
}

// ============================================================================
// EXPLICIT TEST-ONLY IN-MEMORY REPOSITORY ADAPTERS (UNIT TESTS ONLY)
// ============================================================================

export class InMemoryPostTestRepository implements IPostRepository {
  async listByWorkspace(
    workspaceId: string,
    query: ListPostsQuery,
  ): Promise<{ rows: PostRecord[]; totalCount: number }> {
    let matching = db.posts.filter((p) => p.workspaceId === workspaceId);
    if (query.statuses && query.statuses.length > 0) {
      matching = matching.filter((p) => query.statuses!.includes(p.status));
    }
    if (query.platforms && query.platforms.length > 0) {
      matching = matching.filter((p) =>
        p.targetPlatforms.some((tp) => query.platforms!.includes(tp.toLowerCase())),
      );
    }
    if (query.search && query.search.trim()) {
      const q = query.search.trim().toLowerCase();
      matching = matching.filter(
        (p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q),
      );
    }
    matching.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const totalCount = matching.length;
    let startIndex = 0;
    if (query.cursorId) {
      const idx = matching.findIndex((p) => p.id === query.cursorId);
      if (idx !== -1) startIndex = idx + 1;
    }
    const rows = matching.slice(startIndex, startIndex + (query.limit ?? 10));
    return { rows, totalCount };
  }

  async getById(postId: string, workspaceId: string): Promise<PostRecord | null> {
    return db.posts.find((p) => p.id === postId && p.workspaceId === workspaceId) ?? null;
  }

  async findWorkspaceId(postId: string): Promise<string | null> {
    return db.posts.find((p) => p.id === postId)?.workspaceId ?? null;
  }

  async create(input: {
    workspaceId: string;
    authorId: string;
    title: string;
    content: string;
    status: PostRecord['status'];
    scheduledAt?: string;
    targetPlatforms: string[];
    platformOverrides?: Partial<Record<SocialPlatform, PostVariationRecord>>;
    tags: string[];
    mediaIds: string[];
  }): Promise<PostRecord> {
    const newPost: PostRecord = {
      id: crypto.randomUUID(),
      workspaceId: input.workspaceId,
      authorId: input.authorId,
      title: input.title,
      content: input.content,
      status: input.status,
      scheduledAt: input.scheduledAt,
      targetPlatforms: input.targetPlatforms,
      platformOverrides: input.platformOverrides,
      tags: input.tags,
      mediaIds: input.mediaIds,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.posts.unshift(newPost);
    return newPost;
  }

  async update(
    postId: string,
    workspaceId: string,
    updates: Partial<PostRecord>,
  ): Promise<PostRecord> {
    const post = await this.getById(postId, workspaceId);
    if (!post) throw new NotFoundError(`Post with ID '${postId}' not found in this workspace.`);
    Object.assign(post, updates, { updatedAt: new Date().toISOString() });
    return post;
  }

  async delete(postId: string, workspaceId: string): Promise<boolean> {
    const index = db.posts.findIndex((p) => p.id === postId && p.workspaceId === workspaceId);
    if (index === -1) return false;
    db.posts.splice(index, 1);
    return true;
  }
}

export class InMemoryInvitationTestRepository implements IInvitationRepository {
  async create(
    record: Omit<WorkspaceInvitationRecord, 'id' | 'createdAt'>,
  ): Promise<WorkspaceInvitationRecord> {
    const created: WorkspaceInvitationRecord = {
      ...record,
      id: crypto.randomUUID(),
      email: record.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    db.invitations.push(created);
    return created;
  }

  async findByTokenHash(tokenHash: string): Promise<WorkspaceInvitationRecord | null> {
    return db.invitations.find((inv) => inv.tokenHash === tokenHash) ?? null;
  }

  async findWorkspaceId(invitationId: string): Promise<string | null> {
    return db.invitations.find((inv) => inv.id === invitationId)?.workspaceId ?? null;
  }

  async acceptAtomic(params: {
    invitationId: string;
    workspaceId: string;
    userId: string;
    userEmail: string;
    role: WorkspaceRole;
  }): Promise<{ workspaceId: string; role: WorkspaceRole }> {
    const inv = db.invitations.find((i) => i.id === params.invitationId);
    if (!inv || inv.acceptedAt || inv.revokedAt || new Date(inv.expiresAt) < new Date()) {
      throw new BadRequestError('This invitation has already been used, revoked, or expired');
    }
    inv.acceptedAt = new Date().toISOString();

    const existingMember = db.members.find(
      (m) => m.workspaceId === params.workspaceId && m.userId === params.userId,
    );
    if (existingMember) {
      if (existingMember.role !== 'owner') {
        existingMember.role = params.role;
      }
    } else {
      db.members.push({
        id: crypto.randomUUID(),
        workspaceId: params.workspaceId,
        userId: params.userId,
        role: params.role,
        status: 'approved',
        permissions: resolveMemberPermissions(params.role),
        createdAt: new Date().toISOString(),
      });
    }
    return { workspaceId: params.workspaceId, role: params.role };
  }

  async revoke(invitationId: string, workspaceId: string): Promise<void> {
    const invite = db.invitations.find(
      (i) => i.id === invitationId && i.workspaceId === workspaceId,
    );
    if (!invite) throw new NotFoundError('Invitation record not found');
    invite.revokedAt = new Date().toISOString();
  }

  async listPending(workspaceId: string): Promise<WorkspaceInvitationRecord[]> {
    return db.invitations.filter(
      (i) => i.workspaceId === workspaceId && !i.acceptedAt && !i.revokedAt,
    );
  }
}

export class SupabaseMediaRepository implements IMediaRepository {
  private mapRow(row: Record<string, unknown>): MediaAssetRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      folderId: row.folder_id ? String(row.folder_id) : undefined,
      storagePath: String(row.storage_path),
      publicUrl: String(row.public_url || ''),
      fileName: String(row.file_name),
      mimeType: String(row.mime_type),
      fileSizeBytes: Number(row.file_size_bytes || 0),
      mediaType: String(row.media_type) as MediaAssetRecord['mediaType'],
      uploaderId: String(row.uploader_id),
      createdAt: String(row.created_at),
    };
  }

  async listByWorkspace(workspaceId: string, accessToken?: string): Promise<MediaAssetRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('media_assets')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });
    if (error) mapSupabaseError(error, 'media.listByWorkspace');
    return (data || []).map((row) => this.mapRow(row as Record<string, unknown>));
  }

  async getById(
    mediaId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<MediaAssetRecord | null> {
    if (!isUuid(mediaId) || !isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('media_assets')
      .select('*')
      .eq('id', mediaId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'media.getById');
    return data ? this.mapRow(data as Record<string, unknown>) : null;
  }

  async findWorkspaceId(mediaId: string, accessToken?: string): Promise<string | null> {
    if (!isUuid(mediaId)) return null;
    const client = getScopedClient(accessToken, true);
    const { data, error } = await client
      .from('media_assets')
      .select('workspace_id')
      .eq('id', mediaId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'media.findWorkspaceId');
    return data?.workspace_id ? String(data.workspace_id) : null;
  }

  async create(
    input: {
      workspaceId: string;
      folderId?: string;
      storagePath: string;
      publicUrl: string;
      fileName: string;
      mimeType: string;
      fileSizeBytes: number;
      mediaType: 'image' | 'video' | 'audio' | 'document';
      uploaderId: string;
    },
    accessToken?: string,
  ): Promise<MediaAssetRecord> {
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('media_assets')
      .insert({
        workspace_id: input.workspaceId,
        folder_id: isUuid(input.folderId) ? input.folderId : null,
        storage_path: input.storagePath,
        public_url: input.publicUrl,
        file_name: input.fileName,
        mime_type: input.mimeType,
        file_size_bytes: input.fileSizeBytes,
        media_type: input.mediaType,
        uploader_id: input.uploaderId,
      })
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'media.create');
    return this.mapRow(data as Record<string, unknown>);
  }

  async delete(mediaId: string, workspaceId: string, accessToken?: string): Promise<boolean> {
    if (!isUuid(mediaId) || !isUuid(workspaceId)) return false;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('media_assets')
      .delete()
      .eq('id', mediaId)
      .eq('workspace_id', workspaceId)
      .select('id')
      .maybeSingle();
    if (error) mapSupabaseError(error, 'media.delete');
    return Boolean(data);
  }
}

export class InMemoryMediaTestRepository implements IMediaRepository {
  async listByWorkspace(workspaceId: string): Promise<MediaAssetRecord[]> {
    return db.media.filter((m) => m.workspaceId === workspaceId);
  }

  async getById(mediaId: string, workspaceId: string): Promise<MediaAssetRecord | null> {
    return db.media.find((m) => m.id === mediaId && m.workspaceId === workspaceId) ?? null;
  }

  async findWorkspaceId(mediaId: string): Promise<string | null> {
    return db.media.find((m) => m.id === mediaId)?.workspaceId ?? null;
  }

  async create(input: {
    workspaceId: string;
    folderId?: string;
    storagePath: string;
    publicUrl: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    mediaType: 'image' | 'video' | 'audio' | 'document';
    uploaderId: string;
  }): Promise<MediaAssetRecord> {
    const asset: MediaAssetRecord = {
      id: crypto.randomUUID(),
      workspaceId: input.workspaceId,
      folderId: input.folderId,
      storagePath: input.storagePath,
      publicUrl: input.publicUrl,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.fileSizeBytes,
      mediaType: input.mediaType,
      uploaderId: input.uploaderId,
      createdAt: new Date().toISOString(),
    };
    db.media.unshift(asset);
    return asset;
  }

  async delete(mediaId: string, workspaceId: string): Promise<boolean> {
    const idx = db.media.findIndex((m) => m.id === mediaId && m.workspaceId === workspaceId);
    if (idx === -1) return false;
    db.media.splice(idx, 1);
    return true;
  }
}

export class SupabaseChatRepository implements IChatRepository {
  private mapChannel(row: Record<string, unknown>): ChatChannelRecord {
    const memberIdsRaw = Array.isArray(row.member_ids)
      ? (row.member_ids as unknown[]).map(String)
      : undefined;
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      name: String(row.name),
      topic: row.topic ? String(row.topic) : undefined,
      isPrivate: Boolean(row.is_private),
      memberIds: memberIdsRaw && memberIdsRaw.length > 0 ? memberIdsRaw : undefined,
      createdBy: String(row.created_by),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  private mapMessage(
    row: Record<string, unknown>,
    profilesById?: Map<string, { fullName?: string; avatarUrl?: string }>,
  ): ChatMessageRecord {
    const authorId = String(row.author_id);
    const prof = profilesById?.get(authorId);
    return {
      id: String(row.id),
      channelId: String(row.channel_id),
      workspaceId: String(row.workspace_id),
      authorId,
      authorName: prof?.fullName || 'Workspace Member',
      authorAvatar: prof?.avatarUrl,
      message: String(row.message),
      attachments: Array.isArray(row.attachments)
        ? (row.attachments as Record<string, unknown>[])
        : [],
      isEdited: Boolean(row.is_edited),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  private async attachPrivateChannelMembers(
    client: SupabaseClient,
    channels: ChatChannelRecord[],
  ): Promise<ChatChannelRecord[]> {
    const privateIds = channels.filter((c) => c.isPrivate).map((c) => c.id);
    if (privateIds.length === 0) return channels;

    try {
      const { data, error } = await client
        .from('chat_channel_members')
        .select('channel_id,user_id')
        .in('channel_id', privateIds);

      if (error || !data) return channels;

      const byChannel = new Map<string, Set<string>>();
      for (const row of data as Array<{ channel_id?: unknown; user_id?: unknown }>) {
        if (!row.channel_id || !row.user_id) continue;
        const chId = String(row.channel_id);
        const set = byChannel.get(chId) ?? new Set<string>();
        set.add(String(row.user_id));
        byChannel.set(chId, set);
      }

      return channels.map((c) => {
        if (!c.isPrivate) return c;
        const relMembers = byChannel.get(c.id);
        if (!relMembers || relMembers.size === 0) return c;
        // Prefer relational chat_channel_members (enforced by RLS) over potentially stale member_ids
        return { ...c, memberIds: Array.from(new Set([c.createdBy, ...relMembers])) };
      });
    } catch {
      return channels;
    }
  }

  async listChannels(
    workspaceId: string,
    userId?: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('chat_channels')
      .select('id,workspace_id,name,topic,is_private,member_ids,created_by,created_at,updated_at')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true });

    if (error) mapSupabaseError(error, 'chat.listChannels');
    const mapped = await this.attachPrivateChannelMembers(
      client,
      (data || []).map((r) => this.mapChannel(r)),
    );
    return mapped.filter(
      (c) =>
        !c.isPrivate ||
        (userId ? c.createdBy === userId || (c.memberIds?.includes(userId) ?? false) : false),
    );
  }

  async getChannel(
    channelId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord | null> {
    if (!isUuid(channelId) || !isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('chat_channels')
      .select('id,workspace_id,name,topic,is_private,member_ids,created_by,created_at,updated_at')
      .eq('id', channelId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'chat.getChannel');
    if (!data) return null;
    const [enriched] = await this.attachPrivateChannelMembers(client, [this.mapChannel(data)]);
    return enriched ?? null;
  }

  async findChannelByName(
    workspaceId: string,
    name: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord | null> {
    if (!isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('chat_channels')
      .select('id,workspace_id,name,topic,is_private,member_ids,created_by,created_at,updated_at')
      .eq('workspace_id', workspaceId)
      .eq('name', name)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'chat.findChannelByName');
    return data ? this.mapChannel(data) : null;
  }

  async createChannel(
    input: {
      workspaceId: string;
      name: string;
      topic?: string;
      isPrivate: boolean;
      memberIds?: string[];
      createdBy: string;
    },
    accessToken?: string,
  ): Promise<ChatChannelRecord> {
    const client = getScopedClient(accessToken);
    let memberIds: string[] = [];
    if (input.isPrivate) {
      const candidateIds = Array.from(
        new Set([input.createdBy, ...(input.memberIds ?? [])]),
      ).filter(isUuid);
      memberIds = candidateIds;
      try {
        const { data: approvedMembers, error: memberErr } = await client
          .from('workspace_members')
          .select('user_id')
          .eq('workspace_id', input.workspaceId)
          .eq('status', 'approved')
          .in('user_id', candidateIds);

        if (!memberErr && Array.isArray(approvedMembers) && approvedMembers.length > 0) {
          const allowedSet = new Set(approvedMembers.map((m) => String(m.user_id)));
          memberIds = candidateIds.filter((uid) => uid === input.createdBy || allowedSet.has(uid));
        }
      } catch {
        // Keep candidate UUIDs; database trigger trg_sync_chat_channel_members enforces membership.
      }
    }

    const { data, error } = await client
      .from('chat_channels')
      .insert({
        workspace_id: input.workspaceId,
        name: input.name,
        topic: input.topic ?? null,
        is_private: input.isPrivate,
        member_ids: memberIds,
        created_by: input.createdBy,
      })
      .select('id,workspace_id,name,topic,is_private,member_ids,created_by,created_at,updated_at')
      .single();

    if (error) mapSupabaseError(error, 'chat.createChannel');
    return this.mapChannel(data);
  }

  async listMessages(
    channelId: string,
    workspaceId: string,
    limit: number,
    accessToken?: string,
  ): Promise<ChatMessageRecord[]> {
    if (!isUuid(channelId) || !isUuid(workspaceId)) return [];
    const safeLimit = Math.min(Math.max(Number.isFinite(limit) ? Math.floor(limit) : 50, 1), 200);
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('chat_messages')
      .select(
        'id,channel_id,workspace_id,author_id,message,attachments,is_edited,created_at,updated_at',
      )
      .eq('channel_id', channelId)
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .limit(safeLimit);

    if (error) mapSupabaseError(error, 'chat.listMessages');
    const rows = (data || []).reverse();
    const authorIds = Array.from(new Set(rows.map((r) => String(r.author_id)).filter(isUuid)));
    const profilesById = new Map<string, { fullName?: string; avatarUrl?: string }>();
    if (authorIds.length > 0) {
      const { data: profs } = await client
        .from('profiles')
        .select('id,full_name,avatar_url')
        .in('id', authorIds);
      for (const p of profs || []) {
        profilesById.set(String(p.id), {
          fullName: p.full_name ? String(p.full_name) : undefined,
          avatarUrl: p.avatar_url ? String(p.avatar_url) : undefined,
        });
      }
    }
    return rows.map((r) => this.mapMessage(r, profilesById));
  }

  async createMessage(
    input: {
      channelId: string;
      workspaceId: string;
      authorId: string;
      authorName?: string;
      authorAvatar?: string;
      message: string;
      attachments: Record<string, unknown>[];
    },
    accessToken?: string,
  ): Promise<ChatMessageRecord> {
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('chat_messages')
      .insert({
        channel_id: input.channelId,
        workspace_id: input.workspaceId,
        author_id: input.authorId,
        message: input.message,
        attachments: input.attachments,
      })
      .select(
        'id,channel_id,workspace_id,author_id,message,attachments,is_edited,created_at,updated_at',
      )
      .single();

    if (error) mapSupabaseError(error, 'chat.createMessage');
    const profMap = new Map<string, { fullName?: string; avatarUrl?: string }>();
    profMap.set(input.authorId, { fullName: input.authorName, avatarUrl: input.authorAvatar });
    return this.mapMessage(data, profMap);
  }
}

export class InMemoryChatTestRepository implements IChatRepository {
  async listChannels(workspaceId: string, userId?: string): Promise<ChatChannelRecord[]> {
    return db.chatChannels.filter(
      (c) =>
        c.workspaceId === workspaceId &&
        (!c.isPrivate ||
          (Boolean(userId) &&
            (c.createdBy === userId || (c.memberIds?.includes(userId!) ?? false)))),
    );
  }

  async getChannel(channelId: string, workspaceId: string): Promise<ChatChannelRecord | null> {
    return db.chatChannels.find((c) => c.id === channelId && c.workspaceId === workspaceId) ?? null;
  }

  async findChannelByName(workspaceId: string, name: string): Promise<ChatChannelRecord | null> {
    return db.chatChannels.find((c) => c.workspaceId === workspaceId && c.name === name) ?? null;
  }

  async createChannel(input: {
    workspaceId: string;
    name: string;
    topic?: string;
    isPrivate: boolean;
    memberIds?: string[];
    createdBy: string;
  }): Promise<ChatChannelRecord> {
    const existing = db.chatChannels.find(
      (c) => c.workspaceId === input.workspaceId && c.name === input.name,
    );
    if (existing) {
      throw new BadRequestError(`Channel #${input.name} already exists in this workspace.`);
    }
    const now = new Date().toISOString();
    const channel: ChatChannelRecord = {
      id: `ch-${crypto.randomUUID().slice(0, 8)}`,
      workspaceId: input.workspaceId,
      name: input.name,
      topic: input.topic,
      isPrivate: input.isPrivate,
      memberIds: input.isPrivate
        ? Array.from(new Set([input.createdBy, ...(input.memberIds ?? [])]))
        : undefined,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    };
    db.chatChannels.push(channel);
    return channel;
  }

  async listMessages(
    channelId: string,
    workspaceId: string,
    limit: number,
  ): Promise<ChatMessageRecord[]> {
    return db.chatMessages
      .filter((m) => m.channelId === channelId && m.workspaceId === workspaceId)
      .slice(-limit);
  }

  async createMessage(input: {
    channelId: string;
    workspaceId: string;
    authorId: string;
    authorName?: string;
    authorAvatar?: string;
    message: string;
    attachments: Record<string, unknown>[];
  }): Promise<ChatMessageRecord> {
    const now = new Date().toISOString();
    const msg: ChatMessageRecord = {
      id: crypto.randomUUID(),
      channelId: input.channelId,
      workspaceId: input.workspaceId,
      authorId: input.authorId,
      authorName: input.authorName || 'Teammate',
      authorAvatar: input.authorAvatar,
      message: input.message,
      attachments: input.attachments,
      isEdited: false,
      createdAt: now,
      updatedAt: now,
    };
    db.chatMessages.push(msg);
    return msg;
  }
}

export class SupabaseNotificationRepository implements INotificationRepository {
  private mapRow(row: Record<string, unknown>): NotificationRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      userId: String(row.user_id),
      actorId: row.actor_id ? String(row.actor_id) : undefined,
      type: String(row.type) as NotificationRecord['type'],
      title: String(row.title),
      message: String(row.message),
      entityType: String(row.entity_type) as NotificationRecord['entityType'],
      entityId: String(row.entity_id),
      isRead: Boolean(row.is_read),
      readAt: row.read_at ? String(row.read_at) : undefined,
      createdAt: String(row.created_at),
    };
  }

  async listForUser(
    workspaceId: string,
    userId: string,
    unreadOnly: boolean,
    accessToken?: string,
  ): Promise<NotificationRecord[]> {
    if (!isUuid(workspaceId) || !isUuid(userId)) return [];
    const client = getScopedClient(accessToken);
    let q = client
      .from('notifications')
      .select(
        'id,workspace_id,user_id,actor_id,type,title,message,entity_type,entity_id,is_read,read_at,created_at',
      )
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);
    if (unreadOnly) q = q.eq('is_read', false);

    const { data, error } = await q;
    if (error) mapSupabaseError(error, 'notifications.listForUser');
    return (data || []).map((r) => this.mapRow(r));
  }

  async getUnreadCount(workspaceId: string, userId: string, accessToken?: string): Promise<number> {
    if (!isUuid(workspaceId) || !isUuid(userId)) return 0;
    const client = getScopedClient(accessToken);
    const { count, error } = await client
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) mapSupabaseError(error, 'notifications.getUnreadCount');
    return count ?? 0;
  }

  async create(
    input: Omit<NotificationRecord, 'id' | 'isRead' | 'readAt' | 'createdAt'>,
  ): Promise<NotificationRecord> {
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('notifications')
      .insert({
        workspace_id: input.workspaceId,
        user_id: input.userId,
        actor_id: input.actorId && isUuid(input.actorId) ? input.actorId : null,
        type: input.type,
        title: input.title,
        message: input.message,
        entity_type: input.entityType,
        entity_id: isUuid(input.entityId) ? input.entityId : input.workspaceId,
      })
      .select(
        'id,workspace_id,user_id,actor_id,type,title,message,entity_type,entity_id,is_read,read_at,created_at',
      )
      .single();

    if (error) mapSupabaseError(error, 'notifications.create');
    return this.mapRow(data);
  }

  async markAsRead(
    workspaceId: string,
    userId: string,
    notificationId: string,
    accessToken?: string,
  ): Promise<NotificationRecord | null> {
    if (!isUuid(notificationId) || !isUuid(workspaceId) || !isUuid(userId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId)
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .select(
        'id,workspace_id,user_id,actor_id,type,title,message,entity_type,entity_id,is_read,read_at,created_at',
      )
      .maybeSingle();

    if (error) mapSupabaseError(error, 'notifications.markAsRead');
    return data ? this.mapRow(data) : null;
  }

  async markAllAsRead(workspaceId: string, userId: string, accessToken?: string): Promise<number> {
    if (!isUuid(workspaceId) || !isUuid(userId)) return 0;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .eq('is_read', false)
      .select('id');

    if (error) mapSupabaseError(error, 'notifications.markAllAsRead');
    return (data || []).length;
  }
}

export class InMemoryNotificationTestRepository implements INotificationRepository {
  async listForUser(
    workspaceId: string,
    userId: string,
    unreadOnly: boolean,
  ): Promise<NotificationRecord[]> {
    return db.notifications
      .filter(
        (n) => n.workspaceId === workspaceId && n.userId === userId && (!unreadOnly || !n.isRead),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUnreadCount(workspaceId: string, userId: string): Promise<number> {
    return db.notifications.filter(
      (n) => n.workspaceId === workspaceId && n.userId === userId && !n.isRead,
    ).length;
  }

  async create(
    input: Omit<NotificationRecord, 'id' | 'isRead' | 'readAt' | 'createdAt'>,
  ): Promise<NotificationRecord> {
    const record: NotificationRecord = {
      id: crypto.randomUUID(),
      ...input,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.push(record);
    return record;
  }

  async markAsRead(
    workspaceId: string,
    userId: string,
    notificationId: string,
  ): Promise<NotificationRecord | null> {
    const notification = db.notifications.find(
      (n) => n.id === notificationId && n.workspaceId === workspaceId && n.userId === userId,
    );
    if (!notification) return null;
    notification.isRead = true;
    notification.readAt = new Date().toISOString();
    return notification;
  }

  async markAllAsRead(workspaceId: string, userId: string): Promise<number> {
    const now = new Date().toISOString();
    let count = 0;
    for (const n of db.notifications) {
      if (n.workspaceId === workspaceId && n.userId === userId && !n.isRead) {
        n.isRead = true;
        n.readAt = now;
        count++;
      }
    }
    return count;
  }
}

export class SupabaseSocialAccountRepository implements ISocialAccountRepository {
  private mapRow(row: Record<string, unknown>): SocialAccountRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      platform: String(row.platform) as SocialPlatform,
      accountName: String(row.account_name),
      platformAccountId: String(row.platform_account_id),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
      accountType: String(row.account_type) as PlatformAccountType,
      status: String(row.status) as SocialAccountStatus,
      tokenExpiresAt: row.token_expires_at ? String(row.token_expires_at) : undefined,
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  async listByWorkspace(workspaceId: string, accessToken?: string): Promise<SocialAccountRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('social_accounts')
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) mapSupabaseError(error, 'socialAccounts.listByWorkspace');
    return (data || []).map((r) => this.mapRow(r));
  }

  async listActiveByWorkspace(workspaceId: string): Promise<SocialAccountRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('social_accounts')
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .eq('workspace_id', workspaceId)
      .eq('status', 'active');

    if (error) mapSupabaseError(error, 'socialAccounts.listActiveByWorkspace');
    return (data || []).map((r) => this.mapRow(r));
  }

  async getById(
    accountId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<SocialAccountRecord | null> {
    if (!isUuid(accountId) || !isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('social_accounts')
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .eq('id', accountId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'socialAccounts.getById');
    return data ? this.mapRow(data) : null;
  }

  async getByIdForWorker(accountId: string): Promise<SocialAccountRecord | null> {
    if (!isUuid(accountId)) return null;
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('social_accounts')
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .eq('id', accountId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'socialAccounts.getByIdForWorker');
    return data ? this.mapRow(data) : null;
  }

  async findByPlatformAccount(
    workspaceId: string,
    platform: SocialPlatform,
    platformAccountId: string,
  ): Promise<SocialAccountRecord | null> {
    if (!isUuid(workspaceId)) return null;
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('social_accounts')
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .eq('workspace_id', workspaceId)
      .eq('platform', platform)
      .eq('platform_account_id', platformAccountId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'socialAccounts.findByPlatformAccount');
    return data ? this.mapRow(data) : null;
  }

  async upsert(input: {
    workspaceId: string;
    platform: SocialPlatform;
    accountName: string;
    platformAccountId: string;
    avatarUrl?: string;
    accountType: PlatformAccountType;
    status: SocialAccountStatus;
    tokenExpiresAt?: string;
    metadata: Record<string, unknown>;
  }): Promise<SocialAccountRecord> {
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('social_accounts')
      .upsert(
        {
          workspace_id: input.workspaceId,
          platform: input.platform,
          account_name: input.accountName,
          platform_account_id: input.platformAccountId,
          avatar_url: input.avatarUrl ?? null,
          account_type: input.accountType,
          status: input.status,
          token_expires_at: input.tokenExpiresAt ?? null,
          metadata: input.metadata,
        },
        { onConflict: 'workspace_id,platform,platform_account_id' },
      )
      .select(
        'id,workspace_id,platform,account_name,platform_account_id,avatar_url,account_type,status,token_expires_at,metadata,created_at,updated_at',
      )
      .single();

    if (error) mapSupabaseError(error, 'socialAccounts.upsert');
    return this.mapRow(data);
  }

  async updateStatusAndExpiry(
    accountId: string,
    status: SocialAccountStatus,
    tokenExpiresAt?: string,
  ): Promise<void> {
    if (!isUuid(accountId)) return;
    const client = getSupabaseAdmin();
    const updates: Record<string, unknown> = { status };
    if (tokenExpiresAt) updates.token_expires_at = tokenExpiresAt;
    const { error } = await client.from('social_accounts').update(updates).eq('id', accountId);
    if (error) mapSupabaseError(error, 'socialAccounts.updateStatusAndExpiry');
  }

  async delete(accountId: string, workspaceId: string, accessToken?: string): Promise<boolean> {
    if (!isUuid(accountId) || !isUuid(workspaceId)) return false;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('social_accounts')
      .delete()
      .eq('id', accountId)
      .eq('workspace_id', workspaceId)
      .select('id');

    if (error) mapSupabaseError(error, 'socialAccounts.delete');
    return (data || []).length > 0;
  }
}

export class InMemorySocialAccountTestRepository implements ISocialAccountRepository {
  async listByWorkspace(workspaceId: string): Promise<SocialAccountRecord[]> {
    return db.socialAccounts.filter((a) => a.workspaceId === workspaceId);
  }

  async listActiveByWorkspace(workspaceId: string): Promise<SocialAccountRecord[]> {
    return db.socialAccounts.filter((a) => a.workspaceId === workspaceId && a.status === 'active');
  }

  async getById(accountId: string, workspaceId: string): Promise<SocialAccountRecord | null> {
    return (
      db.socialAccounts.find((a) => a.id === accountId && a.workspaceId === workspaceId) ?? null
    );
  }

  async getByIdForWorker(accountId: string): Promise<SocialAccountRecord | null> {
    return db.socialAccounts.find((a) => a.id === accountId) ?? null;
  }

  async findByPlatformAccount(
    workspaceId: string,
    platform: SocialPlatform,
    platformAccountId: string,
  ): Promise<SocialAccountRecord | null> {
    return (
      db.socialAccounts.find(
        (a) =>
          a.workspaceId === workspaceId &&
          a.platform === platform &&
          a.platformAccountId === platformAccountId,
      ) ?? null
    );
  }

  async upsert(input: {
    workspaceId: string;
    platform: SocialPlatform;
    accountName: string;
    platformAccountId: string;
    avatarUrl?: string;
    accountType: PlatformAccountType;
    status: SocialAccountStatus;
    tokenExpiresAt?: string;
    metadata: Record<string, unknown>;
  }): Promise<SocialAccountRecord> {
    const existing = await this.findByPlatformAccount(
      input.workspaceId,
      input.platform,
      input.platformAccountId,
    );
    const now = new Date().toISOString();
    if (existing) {
      existing.accountName = input.accountName;
      existing.avatarUrl = input.avatarUrl || existing.avatarUrl;
      existing.status = input.status;
      existing.tokenExpiresAt = input.tokenExpiresAt;
      existing.metadata = { ...existing.metadata, ...input.metadata };
      existing.updatedAt = now;
      return existing;
    }
    const created: SocialAccountRecord = {
      id: crypto.randomUUID(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    db.socialAccounts.push(created);
    return created;
  }

  async updateStatusAndExpiry(
    accountId: string,
    status: SocialAccountStatus,
    tokenExpiresAt?: string,
  ): Promise<void> {
    const account = db.socialAccounts.find((a) => a.id === accountId);
    if (!account) return;
    account.status = status;
    if (tokenExpiresAt) account.tokenExpiresAt = tokenExpiresAt;
    account.updatedAt = new Date().toISOString();
  }

  async delete(accountId: string, workspaceId: string): Promise<boolean> {
    const idx = db.socialAccounts.findIndex(
      (a) => a.id === accountId && a.workspaceId === workspaceId,
    );
    if (idx < 0) return false;
    db.socialAccounts.splice(idx, 1);
    return true;
  }
}

export class SupabaseAnalyticsRepository implements IAnalyticsRepository {
  private mapMetric(row: Record<string, unknown>): AnalyticsMetricRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      postId: row.post_id ? String(row.post_id) : undefined,
      socialAccountId: row.social_account_id ? String(row.social_account_id) : undefined,
      platform: String(row.platform) as SocialPlatform,
      views: Number(row.views || 0),
      likes: Number(row.likes || 0),
      comments: Number(row.comments || 0),
      shares: Number(row.shares || 0),
      impressions: Number(row.impressions || 0),
      clicks: Number(row.clicks || 0),
      watchTimeSeconds: Number(row.watch_time_seconds || 0),
      rawPayload: (row.raw_payload as Record<string, unknown>) || {},
      recordedAt: String(row.recorded_at),
    };
  }

  private mapSnapshot(row: Record<string, unknown>): AnalyticsSnapshotRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      periodType: String(row.period_type) as AnalyticsSnapshotRecord['periodType'],
      periodStart: String(row.period_start),
      periodEnd: String(row.period_end),
      totalReach: Number(row.total_reach || 0),
      totalImpressions: Number(row.total_impressions || 0),
      totalEngagements: Number(row.total_engagements || 0),
      avgEngagementRate: Number(row.avg_engagement_rate || 0),
      audienceGrowth: Number(row.audience_growth || 0),
      platformBreakdown: (row.platform_breakdown as Record<string, unknown>) || {},
      recordedAt: String(row.recorded_at),
    };
  }

  async insertMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord> {
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('analytics_metrics')
      .insert({
        workspace_id: record.workspaceId,
        post_id: record.postId && isUuid(record.postId) ? record.postId : null,
        social_account_id:
          record.socialAccountId && isUuid(record.socialAccountId) ? record.socialAccountId : null,
        platform: record.platform,
        views: record.views,
        likes: record.likes,
        comments: record.comments,
        shares: record.shares,
        impressions: record.impressions,
        clicks: record.clicks,
        watch_time_seconds: record.watchTimeSeconds,
        raw_payload: record.rawPayload,
        recorded_at: record.recordedAt || new Date().toISOString(),
      })
      .select('*')
      .single();

    if (error) mapSupabaseError(error, 'analytics.insertMetric');
    return this.mapMetric(data);
  }

  async replaceDailyAccountMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord> {
    const client = getSupabaseAdmin();
    const dayPrefix = (record.recordedAt || new Date().toISOString()).split('T')[0];
    if (record.socialAccountId && isUuid(record.socialAccountId)) {
      await client
        .from('analytics_metrics')
        .delete()
        .eq('workspace_id', record.workspaceId)
        .eq('social_account_id', record.socialAccountId)
        .gte('recorded_at', `${dayPrefix}T00:00:00.000Z`)
        .lte('recorded_at', `${dayPrefix}T23:59:59.999Z`);
    }
    return this.insertMetric(record);
  }

  async listMetrics(
    workspaceId: string,
    sinceIso?: string,
    accessToken?: string,
  ): Promise<AnalyticsMetricRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    let q = client
      .from('analytics_metrics')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('recorded_at', { ascending: true })
      .limit(1000);
    if (sinceIso) q = q.gte('recorded_at', sinceIso);

    const { data, error } = await q;
    if (error) mapSupabaseError(error, 'analytics.listMetrics');
    return (data || []).map((r) => this.mapMetric(r));
  }

  async listMetricsForWorker(
    workspaceId: string,
    sinceIso?: string,
  ): Promise<AnalyticsMetricRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getSupabaseAdmin();
    let q = client
      .from('analytics_metrics')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('recorded_at', { ascending: true })
      .limit(1000);
    if (sinceIso) q = q.gte('recorded_at', sinceIso);

    const { data, error } = await q;
    if (error) mapSupabaseError(error, 'analytics.listMetricsForWorker');
    return (data || []).map((r) => this.mapMetric(r));
  }

  async upsertDailySnapshot(
    snapshot: Omit<AnalyticsSnapshotRecord, 'id' | 'recordedAt'> & {
      id?: string;
      recordedAt?: string;
    },
  ): Promise<AnalyticsSnapshotRecord> {
    const client = getSupabaseAdmin();
    const { data, error } = await client
      .from('analytics_snapshots')
      .upsert(
        {
          workspace_id: snapshot.workspaceId,
          period_type: snapshot.periodType,
          period_start: snapshot.periodStart,
          period_end: snapshot.periodEnd,
          total_reach: snapshot.totalReach,
          total_impressions: snapshot.totalImpressions,
          total_engagements: snapshot.totalEngagements,
          avg_engagement_rate: snapshot.avgEngagementRate,
          audience_growth: snapshot.audienceGrowth,
          platform_breakdown: snapshot.platformBreakdown,
          recorded_at: snapshot.recordedAt || new Date().toISOString(),
        },
        { onConflict: 'workspace_id,period_type,period_start' },
      )
      .select('*')
      .single();

    if (error) mapSupabaseError(error, 'analytics.upsertDailySnapshot');
    return this.mapSnapshot(data);
  }

  async getLatestSnapshot(
    workspaceId: string,
    accessToken?: string,
  ): Promise<AnalyticsSnapshotRecord | null> {
    if (!isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('analytics_snapshots')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('period_start', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'analytics.getLatestSnapshot');
    return data ? this.mapSnapshot(data) : null;
  }
}

export class InMemoryAnalyticsTestRepository implements IAnalyticsRepository {
  async insertMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord> {
    const created: AnalyticsMetricRecord = {
      id: record.id || crypto.randomUUID(),
      ...record,
      recordedAt: record.recordedAt || new Date().toISOString(),
    };
    db.analyticsMetrics.push(created);
    return created;
  }

  async replaceDailyAccountMetric(
    record: Omit<AnalyticsMetricRecord, 'id' | 'recordedAt'> & { id?: string; recordedAt?: string },
  ): Promise<AnalyticsMetricRecord> {
    const dayPrefix = (record.recordedAt || new Date().toISOString()).split('T')[0];
    db.analyticsMetrics = db.analyticsMetrics.filter(
      (m) =>
        !(
          m.workspaceId === record.workspaceId &&
          m.socialAccountId &&
          m.socialAccountId === record.socialAccountId &&
          m.recordedAt.startsWith(dayPrefix)
        ),
    );
    return this.insertMetric(record);
  }

  async listMetrics(workspaceId: string, sinceIso?: string): Promise<AnalyticsMetricRecord[]> {
    const sinceMs = sinceIso ? new Date(sinceIso).getTime() : 0;
    return db.analyticsMetrics.filter(
      (m) =>
        m.workspaceId === workspaceId && (!sinceIso || new Date(m.recordedAt).getTime() >= sinceMs),
    );
  }

  async listMetricsForWorker(
    workspaceId: string,
    sinceIso?: string,
  ): Promise<AnalyticsMetricRecord[]> {
    return this.listMetrics(workspaceId, sinceIso);
  }

  async upsertDailySnapshot(
    snapshot: Omit<AnalyticsSnapshotRecord, 'id' | 'recordedAt'> & {
      id?: string;
      recordedAt?: string;
    },
  ): Promise<AnalyticsSnapshotRecord> {
    const idx = db.analyticsSnapshots.findIndex(
      (s) =>
        s.workspaceId === snapshot.workspaceId &&
        s.periodType === snapshot.periodType &&
        s.periodStart === snapshot.periodStart,
    );
    const saved: AnalyticsSnapshotRecord = {
      id: snapshot.id || crypto.randomUUID(),
      ...snapshot,
      recordedAt: snapshot.recordedAt || new Date().toISOString(),
    };
    if (idx >= 0) db.analyticsSnapshots[idx] = saved;
    else db.analyticsSnapshots.push(saved);
    return saved;
  }

  async getLatestSnapshot(workspaceId: string): Promise<AnalyticsSnapshotRecord | null> {
    const matching = db.analyticsSnapshots
      .filter((s) => s.workspaceId === workspaceId)
      .sort((a, b) => new Date(b.periodStart).getTime() - new Date(a.periodStart).getTime());
    return matching[0] ?? null;
  }
}

export interface RepositoryOverrides {
  profileRepo?: IProfileRepository;
  postRepo?: IPostRepository;
  invitationRepo?: IInvitationRepository;
  workspaceRepo?: IWorkspaceRepository;
  mediaRepo?: IMediaRepository;
  chatRepo?: IChatRepository;
  notificationRepo?: INotificationRepository;
  socialAccountRepo?: ISocialAccountRepository;
  analyticsRepo?: IAnalyticsRepository;
  creativeProjectRepo?: ICreativeProjectRepository;
  twoFactorRepo?: ITwoFactorRepository;
  accountDeletionRepo?: IAccountDeletionRepository;
  authRevocationRepo?: IAuthSessionRevocationRepository;
}

export interface ITwoFactorRepository {
  getByUserId(userId: string): Promise<TwoFactorRecord | null>;
  getActiveByUserId(userId: string): Promise<TwoFactorRecord | null>;
  saveRecord(record: TwoFactorRecord): Promise<TwoFactorRecord>;
  consumeRecoveryCode(userId: string, code: string): Promise<boolean>;
}

export interface IAccountDeletionRepository {
  findPendingByUserId(userId: string): Promise<AccountDeletionRequest | null>;
  createPending(record: AccountDeletionRequest): Promise<AccountDeletionRequest>;
  cancelPending(userId: string): Promise<AccountDeletionRequest | null>;
}

export interface IAuthSessionRevocationRepository {
  getSessionEpoch(userId: string): Promise<number>;
  getSessionEpochRecord(userId: string): Promise<{ epoch: number; updatedAtMs: number }>;
  bumpSessionEpoch(userId: string): Promise<number>;
  isTokenRevoked(jti: string): Promise<boolean>;
  revokeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'access' | 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<void>;
  consumeOneTimeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<boolean>;
}

export class SupabaseCreativeProjectRepository implements ICreativeProjectRepository {
  private mapRow(row: Record<string, unknown>): CreativeProjectRecord {
    return {
      id: String(row.id),
      workspaceId: String(row.workspace_id),
      authorId: String(row.author_id),
      title: String(row.title),
      mode: String(row.mode) as CreativeProjectRecord['mode'],
      projectState: (row.project_state as Record<string, unknown>) || {},
      lastExportMediaId: row.last_export_media_id ? String(row.last_export_media_id) : undefined,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  async listByWorkspace(
    workspaceId: string,
    accessToken?: string,
  ): Promise<CreativeProjectRecord[]> {
    if (!isUuid(workspaceId)) return [];
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('creative_projects')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false })
      .limit(100);
    if (error) mapSupabaseError(error, 'creativeProjects.listByWorkspace');
    return (data || []).map((row) => this.mapRow(row as Record<string, unknown>));
  }

  async getById(
    projectId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<CreativeProjectRecord | null> {
    if (!isUuid(projectId) || !isUuid(workspaceId)) return null;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('creative_projects')
      .select('*')
      .eq('id', projectId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();
    if (error) mapSupabaseError(error, 'creativeProjects.getById');
    return data ? this.mapRow(data as Record<string, unknown>) : null;
  }

  async upsert(
    input: {
      id?: string;
      workspaceId: string;
      authorId: string;
      title: string;
      mode: 'clipper' | 'voice' | 'motion';
      projectState: Record<string, unknown>;
      lastExportMediaId?: string;
    },
    accessToken?: string,
  ): Promise<CreativeProjectRecord> {
    const client = getScopedClient(accessToken);
    if (input.lastExportMediaId) {
      if (!isUuid(input.lastExportMediaId)) {
        throw new ForbiddenError('lastExportMediaId must belong to the active workspace.');
      }
      const ownedMedia = await supabaseMediaRepo.getById(
        input.lastExportMediaId,
        input.workspaceId,
        accessToken,
      );
      if (!ownedMedia) {
        throw new ForbiddenError('lastExportMediaId does not belong to the authorized workspace.');
      }
    }

    if (input.id && isUuid(input.id)) {
      const { data, error } = await client
        .from('creative_projects')
        .update({
          title: input.title,
          mode: input.mode,
          project_state: input.projectState,
          last_export_media_id: isUuid(input.lastExportMediaId) ? input.lastExportMediaId : null,
        })
        .eq('id', input.id)
        .eq('workspace_id', input.workspaceId)
        .select('*')
        .maybeSingle();
      if (error) mapSupabaseError(error, 'creativeProjects.update');
      if (data) return this.mapRow(data as Record<string, unknown>);
      throw new ForbiddenError('Creative project does not exist in the active workspace.');
    }

    const { data, error } = await client
      .from('creative_projects')
      .insert({
        id: crypto.randomUUID(),
        workspace_id: input.workspaceId,
        author_id: input.authorId,
        title: input.title,
        mode: input.mode,
        project_state: input.projectState,
        last_export_media_id: isUuid(input.lastExportMediaId) ? input.lastExportMediaId : null,
      })
      .select('*')
      .single();
    if (error) mapSupabaseError(error, 'creativeProjects.insert');
    return this.mapRow(data as Record<string, unknown>);
  }

  async delete(projectId: string, workspaceId: string, accessToken?: string): Promise<boolean> {
    if (!isUuid(projectId) || !isUuid(workspaceId)) return false;
    const client = getScopedClient(accessToken);
    const { data, error } = await client
      .from('creative_projects')
      .delete()
      .eq('id', projectId)
      .eq('workspace_id', workspaceId)
      .select('id')
      .maybeSingle();
    if (error) mapSupabaseError(error, 'creativeProjects.delete');
    return Boolean(data);
  }
}

export class InMemoryCreativeProjectTestRepository implements ICreativeProjectRepository {
  async listByWorkspace(workspaceId: string): Promise<CreativeProjectRecord[]> {
    return db.creativeProjects
      .filter((p) => p.workspaceId === workspaceId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getById(projectId: string, workspaceId: string): Promise<CreativeProjectRecord | null> {
    return (
      db.creativeProjects.find((p) => p.id === projectId && p.workspaceId === workspaceId) ?? null
    );
  }

  async upsert(input: {
    id?: string;
    workspaceId: string;
    authorId: string;
    title: string;
    mode: 'clipper' | 'voice' | 'motion';
    projectState: Record<string, unknown>;
    lastExportMediaId?: string;
  }): Promise<CreativeProjectRecord> {
    if (input.lastExportMediaId) {
      const ownedMedia = db.media.find(
        (m) => m.id === input.lastExportMediaId && m.workspaceId === input.workspaceId,
      );
      if (!ownedMedia) {
        throw new ForbiddenError('lastExportMediaId does not belong to the authorized workspace.');
      }
    }

    const now = new Date().toISOString();
    if (input.id) {
      const anyMatch = db.creativeProjects.find((p) => p.id === input.id);
      if (anyMatch && anyMatch.workspaceId !== input.workspaceId) {
        throw new ForbiddenError('Creative project does not belong to the active workspace.');
      }
      if (anyMatch) {
        anyMatch.title = input.title;
        anyMatch.mode = input.mode;
        anyMatch.projectState = input.projectState;
        anyMatch.lastExportMediaId = input.lastExportMediaId;
        anyMatch.updatedAt = now;
        return anyMatch;
      }
      throw new NotFoundError(`Creative project '${input.id}' not found in workspace.`);
    }
    const created: CreativeProjectRecord = {
      id: crypto.randomUUID(),
      workspaceId: input.workspaceId,
      authorId: input.authorId,
      title: input.title,
      mode: input.mode,
      projectState: input.projectState,
      lastExportMediaId: input.lastExportMediaId,
      createdAt: now,
      updatedAt: now,
    };
    db.creativeProjects.unshift(created);
    return created;
  }

  async delete(projectId: string, workspaceId: string): Promise<boolean> {
    const idx = db.creativeProjects.findIndex(
      (p) => p.id === projectId && p.workspaceId === workspaceId,
    );
    if (idx === -1) return false;
    db.creativeProjects.splice(idx, 1);
    return true;
  }
}

const supabaseCreativeProjectRepo = new SupabaseCreativeProjectRepository();
const memoryCreativeProjectRepo = new InMemoryCreativeProjectTestRepository();

const supabaseProfileRepo = new SupabaseProfileRepository();
const supabasePostRepo = new SupabasePostRepository();
const supabaseInvitationRepo = new SupabaseInvitationRepository();
const supabaseWorkspaceRepo = new SupabaseWorkspaceRepository();
const supabaseMediaRepo = new SupabaseMediaRepository();
const supabaseChatRepo = new SupabaseChatRepository();
const supabaseNotificationRepo = new SupabaseNotificationRepository();
export function hashRecoveryCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim().toUpperCase()).digest('hex');
}

export class SupabaseTwoFactorRepository implements ITwoFactorRepository {
  private mapRow(row: Record<string, unknown>): TwoFactorRecord {
    const encrypted = String(row.secret_encrypted);
    const secret = encrypted.startsWith('v1:') ? tokenManager.decryptToken(encrypted) : encrypted;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      secret,
      recoveryCodes: [],
      status: String(row.status) as TwoFactorStatus,
      enabledAt: row.enabled_at ? String(row.enabled_at) : undefined,
      disabledAt: row.disabled_at ? String(row.disabled_at) : undefined,
      createdAt: String(row.created_at),
    };
  }

  async getByUserId(userId: string): Promise<TwoFactorRecord | null> {
    if (!isUuid(userId)) return null;
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('user_two_factor')
      .select('id,user_id,secret_encrypted,status,enabled_at,disabled_at,created_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'twoFactor.getByUserId');
    return data ? this.mapRow(data) : null;
  }

  async getActiveByUserId(userId: string): Promise<TwoFactorRecord | null> {
    const record = await this.getByUserId(userId);
    if (!record || record.status === 'disabled') return null;
    return record;
  }

  async saveRecord(record: TwoFactorRecord): Promise<TwoFactorRecord> {
    const admin = getSupabaseAdmin();
    const secretEncrypted = record.secret.startsWith('v1:')
      ? record.secret
      : tokenManager.encryptToken(record.secret);
    const payload: Record<string, unknown> = {
      id: record.id,
      user_id: record.userId,
      secret_encrypted: secretEncrypted,
      status: record.status,
      enabled_at: record.enabledAt ?? null,
      disabled_at: record.disabledAt ?? null,
    };
    if (record.recoveryCodes.length > 0) {
      payload.recovery_codes_hashes = record.recoveryCodes.map(hashRecoveryCode);
    }

    const { data, error } = await admin
      .from('user_two_factor')
      .upsert(payload, { onConflict: 'user_id' })
      .select('id,user_id,secret_encrypted,status,enabled_at,disabled_at,created_at')
      .single();

    if (error) mapSupabaseError(error, 'twoFactor.saveRecord');
    return {
      ...this.mapRow(data),
      recoveryCodes: record.recoveryCodes,
    };
  }

  async consumeRecoveryCode(userId: string, code: string): Promise<boolean> {
    if (!isUuid(userId)) return false;
    const targetHash = hashRecoveryCode(code);
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('user_two_factor')
      .select('recovery_codes_hashes,status')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'twoFactor.consumeRecoveryCode.select');
    if (!data || data.status !== 'enabled') return false;
    const hashes = Array.isArray(data.recovery_codes_hashes)
      ? (data.recovery_codes_hashes as unknown[]).map(String)
      : [];
    if (!hashes.includes(targetHash)) return false;

    const remaining = hashes.filter((h) => h !== targetHash);
    const { data: updated, error: updateErr } = await admin
      .from('user_two_factor')
      .update({ recovery_codes_hashes: remaining })
      .eq('user_id', userId)
      .eq('status', 'enabled')
      .eq('recovery_codes_hashes', hashes)
      .select('user_id');

    if (updateErr) mapSupabaseError(updateErr, 'twoFactor.consumeRecoveryCode.update');
    return Array.isArray(updated) && updated.length > 0;
  }
}

export class InMemoryTwoFactorTestRepository implements ITwoFactorRepository {
  async getByUserId(userId: string): Promise<TwoFactorRecord | null> {
    return db.twoFactorRecords.find((r) => r.userId === userId) ?? null;
  }

  async getActiveByUserId(userId: string): Promise<TwoFactorRecord | null> {
    return db.twoFactorRecords.find((r) => r.userId === userId && r.status !== 'disabled') ?? null;
  }

  async saveRecord(record: TwoFactorRecord): Promise<TwoFactorRecord> {
    const cloned: TwoFactorRecord = {
      ...record,
      recoveryCodes: [...record.recoveryCodes],
    };
    const idx = db.twoFactorRecords.findIndex((r) => r.userId === record.userId);
    if (idx === -1) {
      db.twoFactorRecords.push(cloned);
    } else {
      db.twoFactorRecords[idx] = cloned;
    }
    return {
      ...cloned,
      recoveryCodes: [...cloned.recoveryCodes],
    };
  }

  async consumeRecoveryCode(userId: string, code: string): Promise<boolean> {
    const record = db.twoFactorRecords.find((r) => r.userId === userId && r.status === 'enabled');
    if (!record) return false;
    const normalized = code.trim().toUpperCase();
    const idx = record.recoveryCodes.findIndex((c) => c.trim().toUpperCase() === normalized);
    if (idx === -1) return false;
    record.recoveryCodes.splice(idx, 1);
    return true;
  }
}

export class SupabaseAccountDeletionRepository implements IAccountDeletionRepository {
  private mapRow(row: Record<string, unknown>): AccountDeletionRequest {
    return {
      id: String(row.id),
      userId: String(row.user_id),
      email: String(row.email),
      reason: row.reason ? String(row.reason) : undefined,
      status: String(row.status) as AccountDeletionRequest['status'],
      scheduledAt: String(row.scheduled_at),
      createdAt: String(row.created_at),
      completedAt: row.completed_at ? String(row.completed_at) : undefined,
      cancelledAt: row.cancelled_at ? String(row.cancelled_at) : undefined,
    };
  }

  async findPendingByUserId(userId: string): Promise<AccountDeletionRequest | null> {
    if (!isUuid(userId)) return null;
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('account_deletion_requests')
      .select('id,user_id,email,reason,status,scheduled_at,completed_at,cancelled_at,created_at')
      .eq('user_id', userId)
      .eq('status', 'pending')
      .maybeSingle();

    if (error) mapSupabaseError(error, 'accountDeletion.findPending');
    return data ? this.mapRow(data) : null;
  }

  async createPending(record: AccountDeletionRequest): Promise<AccountDeletionRequest> {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('account_deletion_requests')
      .insert({
        id: record.id,
        user_id: record.userId,
        email: record.email,
        reason: record.reason ?? null,
        status: 'pending',
        scheduled_at: record.scheduledAt,
      })
      .select('id,user_id,email,reason,status,scheduled_at,completed_at,cancelled_at,created_at')
      .single();

    if (error) mapSupabaseError(error, 'accountDeletion.createPending');
    return this.mapRow(data);
  }

  async cancelPending(userId: string): Promise<AccountDeletionRequest | null> {
    if (!isUuid(userId)) return null;
    const admin = getSupabaseAdmin();
    const cancelledAt = new Date().toISOString();
    const { data, error } = await admin
      .from('account_deletion_requests')
      .update({ status: 'cancelled', cancelled_at: cancelledAt })
      .eq('user_id', userId)
      .eq('status', 'pending')
      .select('id,user_id,email,reason,status,scheduled_at,completed_at,cancelled_at,created_at')
      .maybeSingle();

    if (error) mapSupabaseError(error, 'accountDeletion.cancelPending');
    return data ? this.mapRow(data) : null;
  }
}

export class InMemoryAccountDeletionTestRepository implements IAccountDeletionRepository {
  async findPendingByUserId(userId: string): Promise<AccountDeletionRequest | null> {
    return (
      db.accountDeletionRequests.find((r) => r.userId === userId && r.status === 'pending') ?? null
    );
  }

  async createPending(record: AccountDeletionRequest): Promise<AccountDeletionRequest> {
    db.accountDeletionRequests.push(record);
    return record;
  }

  async cancelPending(userId: string): Promise<AccountDeletionRequest | null> {
    const record = db.accountDeletionRequests.find(
      (r) => r.userId === userId && r.status === 'pending',
    );
    if (!record) return null;
    record.status = 'cancelled';
    record.cancelledAt = new Date().toISOString();
    return record;
  }
}

export class SupabaseAuthSessionRevocationRepository implements IAuthSessionRevocationRepository {
  async getSessionEpochRecord(userId: string): Promise<{ epoch: number; updatedAtMs: number }> {
    if (!isUuid(userId)) return { epoch: 1, updatedAtMs: 0 };
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('auth_session_epochs')
      .select('session_epoch,updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'authRevocation.getSessionEpoch');
    const epoch = data && typeof data.session_epoch === 'number' ? data.session_epoch : 1;
    const updatedAtMs = data?.updated_at ? Date.parse(String(data.updated_at)) || 0 : 0;
    return { epoch, updatedAtMs };
  }

  async getSessionEpoch(userId: string): Promise<number> {
    const rec = await this.getSessionEpochRecord(userId);
    return rec.epoch;
  }

  async bumpSessionEpoch(userId: string): Promise<number> {
    if (!isUuid(userId)) return 1;
    const admin = getSupabaseAdmin();
    const current = await this.getSessionEpoch(userId);
    const nextEpoch = current + 1;
    const { error } = await admin
      .from('auth_session_epochs')
      .upsert(
        {
          user_id: userId,
          session_epoch: nextEpoch,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      );

    if (error) mapSupabaseError(error, 'authRevocation.bumpSessionEpoch');
    return nextEpoch;
  }

  async isTokenRevoked(jti: string): Promise<boolean> {
    if (!jti) return false;
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('revoked_auth_tokens')
      .select('jti,expires_at')
      .eq('jti', jti)
      .maybeSingle();

    if (error) mapSupabaseError(error, 'authRevocation.isTokenRevoked');
    return Boolean(data);
  }

  async revokeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'access' | 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<void> {
    const admin = getSupabaseAdmin();
    const { error } = await admin.from('revoked_auth_tokens').upsert(
      {
        jti: params.jti,
        user_id: params.userId && isUuid(params.userId) ? params.userId : null,
        purpose: params.purpose,
        expires_at: new Date(params.expiresAtMs).toISOString(),
      },
      { onConflict: 'jti', ignoreDuplicates: true },
    );

    if (error) mapSupabaseError(error, 'authRevocation.revokeToken');
  }

  async consumeOneTimeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<boolean> {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('revoked_auth_tokens')
      .insert({
        jti: params.jti,
        user_id: params.userId && isUuid(params.userId) ? params.userId : null,
        purpose: params.purpose,
        expires_at: new Date(params.expiresAtMs).toISOString(),
      })
      .select('jti');

    if (error) {
      if (error.code === '23505') return false;
      mapSupabaseError(error, 'authRevocation.consumeOneTimeToken');
    }
    return Array.isArray(data) && data.length > 0;
  }
}

export class InMemoryAuthSessionRevocationTestRepository
  implements IAuthSessionRevocationRepository
{
  private epochs = new Map<string, { epoch: number; updatedAtMs: number }>();
  private revokedJtis = new Map<string, number>();

  private prune(): void {
    const now = Date.now();
    for (const [jti, exp] of this.revokedJtis.entries()) {
      if (now > exp) this.revokedJtis.delete(jti);
    }
  }

  async getSessionEpochRecord(userId: string): Promise<{ epoch: number; updatedAtMs: number }> {
    return this.epochs.get(userId) ?? { epoch: 1, updatedAtMs: 0 };
  }

  async getSessionEpoch(userId: string): Promise<number> {
    return (await this.getSessionEpochRecord(userId)).epoch;
  }

  async bumpSessionEpoch(userId: string): Promise<number> {
    const prev = await this.getSessionEpochRecord(userId);
    const next = prev.epoch + 1;
    this.epochs.set(userId, { epoch: next, updatedAtMs: Date.now() });
    return next;
  }

  async isTokenRevoked(jti: string): Promise<boolean> {
    this.prune();
    return this.revokedJtis.has(jti);
  }

  async revokeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'access' | 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<void> {
    this.prune();
    this.revokedJtis.set(params.jti, params.expiresAtMs);
  }

  async consumeOneTimeToken(params: {
    jti: string;
    userId?: string;
    purpose: 'refresh' | '2fa_challenge' | 'oauth_code';
    expiresAtMs: number;
  }): Promise<boolean> {
    this.prune();
    if (this.revokedJtis.has(params.jti)) return false;
    this.revokedJtis.set(params.jti, params.expiresAtMs);
    return true;
  }
}

const supabaseSocialAccountRepo = new SupabaseSocialAccountRepository();
const supabaseAnalyticsRepo = new SupabaseAnalyticsRepository();
const supabaseTwoFactorRepo = new SupabaseTwoFactorRepository();
const supabaseAccountDeletionRepo = new SupabaseAccountDeletionRepository();
const supabaseAuthRevocationRepo = new SupabaseAuthSessionRevocationRepository();

const memoryPostRepo = new InMemoryPostTestRepository();
const memoryInvitationRepo = new InMemoryInvitationTestRepository();
const memoryMediaRepo = new InMemoryMediaTestRepository();
const memoryChatRepo = new InMemoryChatTestRepository();
const memoryNotificationRepo = new InMemoryNotificationTestRepository();
const memorySocialAccountRepo = new InMemorySocialAccountTestRepository();
const memoryAnalyticsRepo = new InMemoryAnalyticsTestRepository();
const memoryTwoFactorRepo = new InMemoryTwoFactorTestRepository();
const memoryAccountDeletionRepo = new InMemoryAccountDeletionTestRepository();
const memoryAuthRevocationRepo = new InMemoryAuthSessionRevocationTestRepository();

let testOverrides: RepositoryOverrides | null = null;

export function setRepositoryOverrides(overrides: RepositoryOverrides | null): void {
  testOverrides = overrides;
}

function assertNotUnconfiguredProduction(): void {
  if (isPersistentStoreRequired() && !isSupabaseConfigured()) {
    throw new ServiceUnavailableError(
      'DATABASE_UNCONFIGURED: Persistent PostgreSQL database is required in production.',
    );
  }
}

export function getProfileRepository(): IProfileRepository | null {
  if (testOverrides?.profileRepo) return testOverrides.profileRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseProfileRepo : null;
}

export function getPostRepository(): IPostRepository {
  if (testOverrides?.postRepo) return testOverrides.postRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabasePostRepo : memoryPostRepo;
}

export function getInvitationRepository(): IInvitationRepository {
  if (testOverrides?.invitationRepo) return testOverrides.invitationRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseInvitationRepo : memoryInvitationRepo;
}

export function getWorkspaceRepository(): IWorkspaceRepository | null {
  if (testOverrides?.workspaceRepo) return testOverrides.workspaceRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseWorkspaceRepo : null;
}

export function getMediaRepository(): IMediaRepository {
  if (testOverrides?.mediaRepo) return testOverrides.mediaRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseMediaRepo : memoryMediaRepo;
}

export function getChatRepository(): IChatRepository {
  if (testOverrides?.chatRepo) return testOverrides.chatRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseChatRepo : memoryChatRepo;
}

export function getNotificationRepository(): INotificationRepository {
  if (testOverrides?.notificationRepo) return testOverrides.notificationRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseNotificationRepo : memoryNotificationRepo;
}

export function getSocialAccountRepository(): ISocialAccountRepository {
  if (testOverrides?.socialAccountRepo) return testOverrides.socialAccountRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseSocialAccountRepo : memorySocialAccountRepo;
}

export function getAnalyticsRepository(): IAnalyticsRepository {
  if (testOverrides?.analyticsRepo) return testOverrides.analyticsRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseAnalyticsRepo : memoryAnalyticsRepo;
}

export function getCreativeProjectRepository(): ICreativeProjectRepository {
  if (testOverrides?.creativeProjectRepo) return testOverrides.creativeProjectRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseCreativeProjectRepo : memoryCreativeProjectRepo;
}

export function getTwoFactorRepository(): ITwoFactorRepository {
  if (testOverrides?.twoFactorRepo) return testOverrides.twoFactorRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseTwoFactorRepo : memoryTwoFactorRepo;
}

export function getAccountDeletionRepository(): IAccountDeletionRepository {
  if (testOverrides?.accountDeletionRepo) return testOverrides.accountDeletionRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseAccountDeletionRepo : memoryAccountDeletionRepo;
}

export function getAuthSessionRevocationRepository(): IAuthSessionRevocationRepository {
  if (testOverrides?.authRevocationRepo) return testOverrides.authRevocationRepo;
  assertNotUnconfiguredProduction();
  return isSupabaseConfigured() ? supabaseAuthRevocationRepo : memoryAuthRevocationRepo;
}

export async function resolveOwnedEntityWorkspaceId(
  entity: 'post' | 'socialAccount' | 'invitation' | 'chatChannel' | 'media' | 'creativeProject',
  id: string,
  accessToken?: string,
): Promise<string | null> {
  assertNotUnconfiguredProduction();
  if (!isSupabaseConfigured()) {
    switch (entity) {
      case 'post':
        return db.posts.find((p) => p.id === id)?.workspaceId ?? null;
      case 'socialAccount':
        return db.socialAccounts.find((a) => a.id === id)?.workspaceId ?? null;
      case 'invitation':
        return db.invitations.find((i) => i.id === id)?.workspaceId ?? null;
      case 'chatChannel':
        return db.chatChannels.find((c) => c.id === id)?.workspaceId ?? null;
      case 'media':
        return db.media.find((m) => m.id === id)?.workspaceId ?? null;
      case 'creativeProject':
        return db.creativeProjects.find((p) => p.id === id)?.workspaceId ?? null;
    }
  }

  if (!isUuid(id)) return null;
  const client = getScopedClient(accessToken, true);
  const tableMap = {
    post: 'posts',
    socialAccount: 'social_accounts',
    invitation: 'workspace_invitations',
    chatChannel: 'chat_channels',
    media: 'media_assets',
    creativeProject: 'creative_projects',
  } as const;

  const { data, error } = await client
    .from(tableMap[entity])
    .select('workspace_id')
    .eq('id', id)
    .maybeSingle();

  if (error) mapSupabaseError(error, `resolveOwnedEntityWorkspaceId.${entity}`);
  return data?.workspace_id ? String(data.workspace_id) : null;
}
