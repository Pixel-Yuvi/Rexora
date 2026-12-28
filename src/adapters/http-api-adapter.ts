import type {
  IWorkspaceService,
  IPostService,
  IChannelService,
  IAnalyticsService,
  IMediaService,
  ITeamService,
  IActivityService,
  INotificationService,
  NotificationApiItem,
} from '@/services/types';
import type { Workspace } from '@/types/workspace';
import type { Post, PostStatus } from '@/types/posts';
import type { ChannelAccount, SocialPlatform } from '@/types/channels';
import type { AnalyticsOverview } from '@/types/analytics';
import type {
  MediaAsset,
  TeamMember,
  TeamRole,
  ActivityLogEntry,
  ChatChannel,
  ChatMessage,
} from '@/mocks';
import { API_BASE, authService, getCsrfToken, getInMemoryAccessToken } from '@/services/auth';

interface BackendPostRecord {
  id: string;
  workspaceId: string;
  authorId: string;
  title?: string;
  content: string;
  status: string;
  scheduledAt?: string;
  publishedAt?: string;
  targetPlatforms?: string[];
  platformOverrides?: Partial<
    Record<
      SocialPlatform,
      { customCaption?: string; content?: string; title?: string; firstComment?: string }
    >
  >;
  mediaIds?: string[];
  tags?: string[];
  retryCount?: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

const VALID_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getAuthHeaders(workspaceId?: string): Record<string, string> {
  const token = getInMemoryAccessToken();
  const csrfToken = getCsrfToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }
  if (workspaceId) {
    headers['X-Workspace-ID'] = workspaceId;
  }
  return headers;
}

async function apiFetch(
  input: string,
  init: NonNullable<Parameters<typeof fetch>[1]> = {},
  workspaceId?: string,
): Promise<Response> {
  const mergedHeaders = {
    ...getAuthHeaders(workspaceId),
    ...(init.headers as Record<string, string> | undefined),
  };
  let res = await fetch(input, {
    ...init,
    credentials: 'include',
    headers: mergedHeaders,
  });

  if (res.status === 401) {
    const refreshed = await authService.refreshSession();
    if (refreshed) {
      res = await fetch(input, {
        ...init,
        credentials: 'include',
        headers: {
          ...getAuthHeaders(workspaceId),
          ...(init.headers as Record<string, string> | undefined),
        },
      });
    }
  }
  return res;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly title?: string;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(params: {
    status: number;
    detail: string;
    code?: string;
    title?: string;
    errors?: Array<{ field: string; message: string }>;
  }) {
    super(params.detail);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.title = params.title;
    this.errors = params.errors;
  }
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorDetail = `HTTP ${response.status} ${response.statusText}`;
    let errorCode: string | undefined;
    let errorTitle: string | undefined;
    let errorFields: Array<{ field: string; message: string }> | undefined;
    try {
      const problem = await response.json();
      errorDetail = problem.detail || problem.title || errorDetail;
      errorCode = typeof problem.code === 'string' ? problem.code : undefined;
      errorTitle = typeof problem.title === 'string' ? problem.title : undefined;
      if (Array.isArray(problem.errors)) {
        errorFields = problem.errors;
      }
    } catch {
      // not JSON
    }
    throw new ApiError({
      status: response.status,
      detail: errorDetail,
      code: errorCode,
      title: errorTitle,
      errors: errorFields,
    });
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

function mapBackendPostToUi(row: BackendPostRecord): Post {
  const normalizedStatus = (row.status || 'DRAFT').toLowerCase() as PostStatus;
  const platforms = (
    row.targetPlatforms && row.targetPlatforms.length > 0 ? row.targetPlatforms : ['youtube']
  ) as SocialPlatform[];

  const mappedOverrides: Post['platformOverrides'] = row.platformOverrides
    ? (Object.fromEntries(
        Object.entries(row.platformOverrides).map(([k, v]) => [
          k,
          v
            ? {
                customCaption: v.customCaption ?? v.content,
                title: v.title,
                firstComment: v.firstComment,
              }
            : undefined,
        ]),
      ) as Post['platformOverrides'])
    : undefined;

  return {
    id: row.id,
    workspaceId: row.workspaceId,
    authorId: row.authorId,
    authorName: 'Workspace Author',
    masterCaption: row.content || row.title || '',
    platformOverrides: mappedOverrides,
    mediaUrls: row.mediaIds || [],
    targetChannels: platforms.map((p) => ({
      channelId: `chan_${p}_1`,
      platform: p,
      handle: p === 'youtube' ? '@RexoraStudio' : p === 'instagram' ? '@rexora_hq' : 'RexoraPage',
    })),
    status: normalizedStatus,
    scheduledAt: row.scheduledAt,
    publishedAt: row.publishedAt,
    failureReason: row.lastError,
    retryCount: row.retryCount ?? 0,
    commentsCount: 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapUiPostToBackend(data: Partial<Post>): Record<string, unknown> {
  const caption = (data.masterCaption || '').trim();
  const payload: Record<string, unknown> = {};

  if (caption) {
    payload.title = caption.slice(0, 72).length >= 3 ? caption.slice(0, 72) : `${caption} Post`;
    payload.content = caption.length >= 5 ? caption : caption.padEnd(5, ' ');
  }
  if (data.status) {
    payload.status = data.status.toUpperCase();
  }
  if (data.scheduledAt !== undefined) {
    payload.scheduledAt = data.scheduledAt;
  }
  if (data.targetChannels && data.targetChannels.length > 0) {
    payload.targetPlatforms = Array.from(new Set(data.targetChannels.map((c) => c.platform)));
  }
  if (data.platformOverrides) {
    payload.platformOverrides = Object.fromEntries(
      Object.entries(data.platformOverrides).map(([k, v]) => [
        k,
        v
          ? {
              content: v.customCaption,
              title: v.title,
              firstComment: v.firstComment,
            }
          : undefined,
      ]),
    );
  }
  if (data.mediaUrls !== undefined) {
    const validIds = data.mediaUrls.filter((u) => VALID_UUID_REGEX.test(u));
    payload.mediaIds = validIds;
  }

  return payload;
}

export class HttpWorkspaceService implements IWorkspaceService {
  async listWorkspaces(): Promise<Workspace[]> {
    const res = await apiFetch(`${API_BASE}/workspaces`);
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        name: string;
        slug: string;
        role?: Workspace['role'];
        timezone?: string;
        createdAt?: string;
      }>;
    }>(res);
    return result.data.map((w) => ({
      id: w.id,
      name: w.name,
      slug: w.slug,
      timezone: w.timezone || 'Asia/Kolkata',
      role: w.role || 'viewer',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: w.createdAt || new Date().toISOString(),
    }));
  }

  async getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
    const res = await apiFetch(`${API_BASE}/workspaces/${encodeURIComponent(slug)}`);
    if (res.status === 404 || res.status === 403) {
      return null;
    }
    const result = await handleApiResponse<{
      data: {
        id: string;
        name: string;
        slug: string;
        role?: Workspace['role'];
        timezone?: string;
        createdAt?: string;
      };
    }>(res);
    return {
      id: result.data.id,
      name: result.data.name,
      slug: result.data.slug,
      timezone: result.data.timezone || 'Asia/Kolkata',
      role: result.data.role || 'viewer',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: result.data.createdAt || new Date().toISOString(),
    };
  }

  async createWorkspace(data: {
    name: string;
    slug: string;
    timezone: string;
  }): Promise<Workspace> {
    const res = await apiFetch(`${API_BASE}/workspaces`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      data: { id: string; name: string; slug: string; createdAt?: string };
    }>(res);
    return {
      id: result.data.id,
      name: result.data.name,
      slug: result.data.slug,
      timezone: data.timezone,
      role: 'owner',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: result.data.createdAt || new Date().toISOString(),
    };
  }

  async getSettings(workspaceId: string): Promise<{
    requireApproval: boolean;
    defaultTimezone: string;
    brandVoice: string;
  }> {
    const res = await apiFetch(
      `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/settings`,
      {},
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: { requireApproval: boolean; defaultTimezone: string; brandVoice: string };
    }>(res);
    return result.data;
  }

  async updateWorkspaceSettings(
    workspaceId: string,
    updates: {
      name?: string;
      slug?: string;
      timezone?: string;
      requireApproval?: boolean;
      brandVoice?: string;
    },
  ): Promise<Workspace> {
    let updatedWorkspace: { id: string; name: string; slug: string; createdAt?: string } | null =
      null;
    if (updates.name !== undefined || updates.slug !== undefined) {
      const wsRes = await apiFetch(
        `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...(updates.name !== undefined ? { name: updates.name } : {}),
            ...(updates.slug !== undefined ? { slug: updates.slug } : {}),
          }),
        },
        workspaceId,
      );
      const wsJson = await handleApiResponse<{
        data: { id: string; name: string; slug: string; createdAt?: string };
      }>(wsRes);
      updatedWorkspace = wsJson.data;
    }

    if (
      updates.requireApproval !== undefined ||
      updates.timezone !== undefined ||
      updates.brandVoice !== undefined
    ) {
      const sRes = await apiFetch(
        `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/settings`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...(updates.requireApproval !== undefined
              ? { requireApproval: updates.requireApproval }
              : {}),
            ...(updates.timezone !== undefined ? { defaultTimezone: updates.timezone } : {}),
            ...(updates.brandVoice !== undefined ? { brandVoice: updates.brandVoice } : {}),
          }),
        },
        workspaceId,
      );
      await handleApiResponse(sRes);
    }

    if (updatedWorkspace) {
      return {
        id: updatedWorkspace.id,
        name: updatedWorkspace.name,
        slug: updatedWorkspace.slug,
        timezone: updates.timezone || 'Asia/Kolkata',
        role: 'owner',
        pendingApprovalsCount: 0,
        channelsCount: 0,
        createdAt: updatedWorkspace.createdAt || new Date().toISOString(),
      };
    }

    const refreshed = await this.getWorkspaceBySlug(workspaceId);
    return (
      refreshed || {
        id: workspaceId,
        name: updates.name || 'Workspace',
        slug: updates.slug || workspaceId,
        timezone: updates.timezone || 'Asia/Kolkata',
        role: 'owner',
        pendingApprovalsCount: 0,
        channelsCount: 0,
        createdAt: new Date().toISOString(),
      }
    );
  }
}

export class HttpPostService implements IPostService {
  async listPosts(workspaceId: string, filter?: { status?: string }): Promise<Post[]> {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    const url = new URL(`${API_BASE}/posts`, origin);
    url.searchParams.set('limit', '50');
    if (filter?.status && filter.status !== 'all') {
      url.searchParams.set('status', filter.status);
    }
    const res = await apiFetch(url.toString(), {}, workspaceId);
    const result = await handleApiResponse<{ data: BackendPostRecord[] }>(res);
    return result.data.map(mapBackendPostToUi);
  }

  async getPostById(postId: string, workspaceId?: string): Promise<Post | null> {
    const res = await apiFetch(`${API_BASE}/posts/${encodeURIComponent(postId)}`, {}, workspaceId);
    if (res.status === 404) return null;
    const result = await handleApiResponse<{ data: BackendPostRecord }>(res);
    return mapBackendPostToUi(result.data);
  }

  async createPost(data: Partial<Post>): Promise<Post> {
    const body = mapUiPostToBackend(data);
    if (!body.targetPlatforms) {
      body.targetPlatforms = ['youtube'];
    }
    const res = await apiFetch(
      `${API_BASE}/posts`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      data.workspaceId,
    );
    const result = await handleApiResponse<{ data: BackendPostRecord }>(res);
    return mapBackendPostToUi(result.data);
  }

  async updatePost(postId: string, workspaceId: string, data: Partial<Post>): Promise<Post> {
    const body = mapUiPostToBackend(data);
    const res = await apiFetch(
      `${API_BASE}/posts/${encodeURIComponent(postId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ data: BackendPostRecord }>(res);
    return mapBackendPostToUi(result.data);
  }

  async deletePost(postId: string, workspaceId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/posts/${encodeURIComponent(postId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse<void>(res);
  }

  async approvePost(postId: string, workspaceId?: string): Promise<Post> {
    const res = await apiFetch(
      `${API_BASE}/posts/${encodeURIComponent(postId)}/approve`,
      { method: 'POST' },
      workspaceId,
    );
    const result = await handleApiResponse<{ data: BackendPostRecord }>(res);
    return mapBackendPostToUi(result.data);
  }

  async rejectPost(postId: string, reason: string, workspaceId?: string): Promise<Post> {
    const res = await apiFetch(
      `${API_BASE}/posts/${encodeURIComponent(postId)}/reject`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ data: BackendPostRecord }>(res);
    return mapBackendPostToUi(result.data);
  }

  async publishNow(postId: string, workspaceId?: string): Promise<unknown> {
    const res = await apiFetch(
      `${API_BASE}/posts/${encodeURIComponent(postId)}/publish-now`,
      { method: 'POST' },
      workspaceId,
    );
    return handleApiResponse(res);
  }
}

export class HttpChannelService implements IChannelService {
  async listChannels(workspaceId: string): Promise<ChannelAccount[]> {
    const res = await apiFetch(`${API_BASE}/social/accounts`, {}, workspaceId);
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        platform: 'youtube' | 'instagram' | 'facebook';
        accountName: string;
        platformAccountId: string;
        avatarUrl?: string;
        status: string;
        tokenExpiresAt?: string;
        metadata?: Record<string, unknown>;
        createdAt?: string;
      }>;
    }>(res);

    return result.data.map((a) => {
      const meta = a.metadata || {};
      const followers = Number(meta.followerCount ?? meta.subscriberCount ?? meta.fanCount ?? 0);
      const expiryMs = a.tokenExpiresAt ? new Date(a.tokenExpiresAt).getTime() : 0;
      const isExpiringSoon =
        a.status === 'active' && expiryMs > 0 && expiryMs - Date.now() < 7 * 86400000;
      return {
        id: a.id,
        workspaceId,
        platform: a.platform,
        displayName: a.accountName,
        handle: String(meta.customUrl || a.accountName),
        avatarUrl: a.avatarUrl || '',
        status:
          a.status === 'active' ? (isExpiringSoon ? 'expiring_soon' : 'active') : 'disconnected',
        followersCount: Number.isFinite(followers) ? followers : 0,
        tokenExpiresAt: a.tokenExpiresAt || '',
        lastSyncedAt: a.createdAt || new Date().toISOString(),
        scopes: [`${a.platform}.publish`, `${a.platform}.analytics`],
      };
    });
  }

  async syncChannel(channelId: string, workspaceId?: string): Promise<{ success: boolean }> {
    const res = await apiFetch(
      `${API_BASE}/social/accounts/${encodeURIComponent(channelId)}/refresh`,
      { method: 'POST' },
      workspaceId,
    );
    await handleApiResponse(res);
    return { success: true };
  }

  async initiateConnect(
    platform: string,
    redirectUri: string,
    workspaceId?: string,
  ): Promise<{ authorizationUrl: string; state: string }> {
    const res = await apiFetch(
      `${API_BASE}/auth/social/${encodeURIComponent(platform)}/connect?redirectUri=${encodeURIComponent(redirectUri)}`,
      {},
      workspaceId,
    );
    return handleApiResponse(res);
  }

  async disconnect(channelId: string, workspaceId?: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/social/accounts/${encodeURIComponent(channelId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse(res);
  }
}

export interface AnalyticsSummaryResponse {
  totalReach: number;
  totalImpressions: number;
  totalEngagements: number;
  avgEngagementRate: number;
  audienceGrowth: number;
  period: string;
  provenance: 'live_synced' | 'unconnected' | 'sandbox_demo';
}

export interface AnalyticsTrendPointResponse {
  date: string;
  youtube: number;
  instagram: number;
  facebook: number;
  total: number;
  provenance: 'live_synced' | 'unconnected' | 'sandbox_demo';
}

export interface PlatformBreakdownItemResponse {
  share: number;
  reach: number;
  engagement: number;
  provenance: 'live_synced' | 'unconnected' | 'sandbox_demo';
}

export interface AnalyticsLeaderboardItemResponse {
  postId: string;
  title: string;
  platform: SocialPlatform;
  publishedAt: string;
  views: number;
  engagements: number;
  engagementRate: number;
  shares: number;
  comments: number;
}

export class HttpAnalyticsService implements IAnalyticsService {
  async getOverview(workspaceId: string, _range?: string): Promise<AnalyticsOverview> {
    const summary = await this.getSummary(workspaceId);
    const trends = await this.getTrends(
      workspaceId,
      _range === '90d' ? 90 : _range === '30d' ? 30 : 7,
    );
    const breakdown = await this.getBreakdown(workspaceId);
    return {
      totalReach: {
        label: 'Total Reach',
        value: summary.totalReach.toLocaleString(),
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      totalEngagement: {
        label: 'Engagements',
        value: summary.totalEngagements.toLocaleString(),
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      postsPublished: {
        label: 'Posts Published',
        value: 0,
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      averageEngagementRate: {
        label: 'Avg Engagement Rate',
        value: `${summary.avgEngagementRate}%`,
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      growthHistory: trends.map((t) => ({
        date: t.date,
        youtube: t.youtube,
        instagram: t.instagram,
        facebook: t.facebook,
      })),
      platformBreakdown: (['youtube', 'instagram', 'facebook'] as const).map((p) => ({
        platform: p,
        reach: breakdown[p]?.reach || 0,
        engagementRate: breakdown[p]?.engagement || 0,
        followers: 0,
        postsPublished: 0,
      })),
    };
  }

  async getSummary(workspaceId: string): Promise<AnalyticsSummaryResponse> {
    const res = await apiFetch(`${API_BASE}/analytics/summary`, {}, workspaceId);
    const result = await handleApiResponse<{ data: AnalyticsSummaryResponse }>(res);
    return result.data;
  }

  async getTrends(workspaceId: string, days = 7): Promise<AnalyticsTrendPointResponse[]> {
    const res = await apiFetch(`${API_BASE}/analytics/trends?days=${days}`, {}, workspaceId);
    const result = await handleApiResponse<{ data: AnalyticsTrendPointResponse[] }>(res);
    return result.data;
  }

  async getBreakdown(workspaceId: string): Promise<Record<string, PlatformBreakdownItemResponse>> {
    const res = await apiFetch(`${API_BASE}/analytics/breakdown`, {}, workspaceId);
    const result = await handleApiResponse<{ data: Record<string, PlatformBreakdownItemResponse> }>(
      res,
    );
    return result.data;
  }

  async getLeaderboard(
    workspaceId: string,
    limit = 5,
  ): Promise<AnalyticsLeaderboardItemResponse[]> {
    const res = await apiFetch(`${API_BASE}/analytics/leaderboard?limit=${limit}`, {}, workspaceId);
    const result = await handleApiResponse<{ data: AnalyticsLeaderboardItemResponse[] }>(res);
    return result.data;
  }

  async syncMetrics(workspaceId: string): Promise<void> {
    const res = await apiFetch(`${API_BASE}/analytics/sync`, { method: 'POST' }, workspaceId);
    await handleApiResponse(res);
  }
}

export class HttpMediaService implements IMediaService {
  private mapBackendMedia(row: {
    id: string;
    workspaceId: string;
    storagePath: string;
    publicUrl: string;
    fileName?: string;
    mimeType?: string;
    fileSizeBytes?: number;
    mediaType?: 'image' | 'video' | 'audio' | 'document';
    createdAt: string;
  }): MediaAsset {
    const fileName = row.fileName || 'untitled-asset';
    const mediaType = row.mediaType || 'image';
    const cleanTitle = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ') || fileName;
    const fileType: MediaAsset['fileType'] =
      mediaType === 'video' ? 'video' : mediaType === 'audio' ? 'audio' : 'image';
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      title: cleanTitle,
      filename: fileName,
      fileType,
      mimeType: row.mimeType || 'image/png',
      sizeBytes: row.fileSizeBytes ?? 0,
      width: fileType === 'audio' ? 0 : 1080,
      height: fileType === 'video' ? 1920 : fileType === 'audio' ? 0 : 1080,
      aspectRatio: fileType === 'video' ? '9:16' : '16:9',
      url: row.publicUrl,
      thumbnailUrl: fileType === 'audio' ? '' : row.publicUrl,
      tags: ['vault', mediaType],
      usedInPostIds: [],
      createdAt: row.createdAt,
    };
  }

  async listMedia(workspaceId: string): Promise<MediaAsset[]> {
    const res = await apiFetch(`${API_BASE}/media`, {}, workspaceId);
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        workspaceId: string;
        storagePath: string;
        publicUrl: string;
        fileName: string;
        mimeType: string;
        fileSizeBytes: number;
        mediaType: 'image' | 'video' | 'audio' | 'document';
        createdAt: string;
      }>;
    }>(res);
    return result.data.map((m) => this.mapBackendMedia(m));
  }

  async uploadFile(workspaceId: string, file: File): Promise<MediaAsset> {
    const mimeType = file.type || 'image/jpeg';
    const fileSizeBytes = Math.max(1, file.size);
    const urlRes = await apiFetch(
      `${API_BASE}/media/upload-url`,
      {
        method: 'POST',
        body: JSON.stringify({
          fileName: file.name,
          mimeType,
          fileSizeBytes,
        }),
      },
      workspaceId,
    );
    const signed = await handleApiResponse<{ uploadUrl: string; storagePath: string }>(urlRes);

    const uploadPut = await fetch(signed.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': mimeType },
      body: file,
    });
    if (!uploadPut.ok) {
      throw new Error(`Storage upload failed (HTTP ${uploadPut.status}).`);
    }

    const confirmRes = await apiFetch(
      `${API_BASE}/media/confirm`,
      {
        method: 'POST',
        body: JSON.stringify({
          storagePath: signed.storagePath,
          fileName: file.name,
          mimeType,
          fileSizeBytes,
        }),
      },
      workspaceId,
    );
    const confirmed = await handleApiResponse<{
      data: {
        id: string;
        workspaceId: string;
        storagePath: string;
        publicUrl: string;
        fileName: string;
        mimeType: string;
        fileSizeBytes: number;
        mediaType: 'image' | 'video' | 'audio' | 'document';
        createdAt: string;
      };
    }>(confirmRes);
    return this.mapBackendMedia(confirmed.data);
  }

  async deleteMedia(mediaId: string, workspaceId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/media/${encodeURIComponent(mediaId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse<void>(res);
  }
}

export class HttpTeamService implements ITeamService {
  async listMembers(workspaceId: string): Promise<TeamMember[]> {
    const res = await apiFetch(
      `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/members`,
      {},
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        userId: string;
        workspaceId: string;
        name: string;
        email: string;
        role: TeamRole;
        avatarUrl?: string;
        status?: 'pending' | 'approved' | 'rejected';
        permissions?: TeamMember['permissions'];
        createdAt: string;
      }>;
    }>(res);
    return result.data.map((m) => ({
      id: m.id,
      workspaceId: m.workspaceId,
      name: m.name || m.email.split('@')[0] || 'Member',
      email: m.email,
      role: m.role,
      avatarUrl: m.avatarUrl || '',
      twoFactorEnabled: false,
      status: m.status === 'rejected' ? 'suspended' : 'active',
      lastActiveAt: m.createdAt,
      joinedAt: m.createdAt,
      permissions: m.permissions,
    }));
  }

  async inviteMember(
    workspaceId: string,
    data: { email: string; role: Exclude<TeamRole, 'owner'>; name?: string },
  ): Promise<{ inviteUrl: string; email: string; role: string }> {
    const res = await apiFetch(
      `${API_BASE}/invitations`,
      {
        method: 'POST',
        body: JSON.stringify({
          workspaceId,
          email: data.email,
          role: data.role,
        }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{
      inviteToken: string;
      invitation: { email: string; role: string };
    }>(res);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      inviteUrl: `${origin}/invite/${result.inviteToken}`,
      email: result.invitation.email,
      role: result.invitation.role,
    };
  }

  async updateMemberRole(workspaceId: string, memberId: string, role: TeamRole): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(memberId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
      workspaceId,
    );
    await handleApiResponse(res);
  }

  async removeMember(workspaceId: string, memberId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(memberId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse<void>(res);
  }
}

export class HttpActivityService implements IActivityService {
  async listActivity(workspaceId: string, limit = 50): Promise<ActivityLogEntry[]> {
    const res = await apiFetch(
      `${API_BASE}/workspaces/${encodeURIComponent(workspaceId)}/activity?limit=${limit}`,
      {},
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        workspaceId: string;
        actorId?: string;
        action: string;
        entityType: string;
        entityId?: string;
        details?: Record<string, unknown>;
        createdAt: string;
      }>;
    }>(res);

    return result.data.map((row) => {
      const actionLower = row.action.toLowerCase();
      const mappedAction: ActivityLogEntry['action'] = actionLower.includes('approve')
        ? 'approve'
        : actionLower.includes('reject')
          ? 'reject'
          : actionLower.includes('delete') || actionLower.includes('revoke')
            ? 'delete'
            : actionLower.includes('invite')
              ? 'invite'
              : actionLower.includes('publish')
                ? 'publish'
                : actionLower.includes('schedule')
                  ? 'schedule'
                  : actionLower.includes('update')
                    ? 'update'
                    : 'create';

      const mappedCategory: ActivityLogEntry['category'] =
        actionLower.includes('approv') || actionLower.includes('reject')
          ? 'approvals'
          : actionLower.includes('member') || actionLower.includes('invit')
            ? 'team'
            : actionLower.includes('setting') || actionLower.includes('policy')
              ? 'settings'
              : row.entityType === 'channel'
                ? 'channels'
                : 'content';

      const mappedTargetType: ActivityLogEntry['targetEntityType'] =
        row.entityType === 'post' ||
        row.entityType === 'channel' ||
        row.entityType === 'media' ||
        row.entityType === 'member'
          ? row.entityType
          : 'workspace';

      const detailSummary =
        typeof row.details === 'string'
          ? row.details
          : row.details && Object.keys(row.details).length > 0
            ? `${row.action} (${Object.entries(row.details)
                .slice(0, 2)
                .map(([k, v]) => `${k}: ${String(v)}`)
                .join(', ')})`
            : row.action;

      return {
        id: row.id,
        workspaceId: row.workspaceId,
        actorId: row.actorId || 'system',
        actorName: row.actorId ? `User ${row.actorId.slice(0, 8)}` : 'System',
        actorAvatar: '',
        action: mappedAction,
        category: mappedCategory,
        description: detailSummary,
        targetEntityId: row.entityId || row.workspaceId,
        targetEntityType: mappedTargetType,
        timestamp: row.createdAt,
      };
    });
  }
}

export class HttpNotificationService implements INotificationService {
  async listNotifications(
    workspaceId: string,
  ): Promise<{ items: NotificationApiItem[]; unreadCount: number }> {
    const res = await apiFetch(`${API_BASE}/notifications`, {}, workspaceId);
    const result = await handleApiResponse<{
      data: NotificationApiItem[];
      meta?: { unreadCount?: number };
    }>(res);
    return {
      items: result.data,
      unreadCount: result.meta?.unreadCount ?? result.data.filter((n) => !n.isRead).length,
    };
  }

  async markAsRead(workspaceId: string, notificationId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/notifications/${encodeURIComponent(notificationId)}/read`,
      { method: 'PATCH' },
      workspaceId,
    );
    await handleApiResponse(res);
  }

  async markAllRead(workspaceId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/notifications/read-all`,
      { method: 'POST' },
      workspaceId,
    );
    await handleApiResponse(res);
  }
}

export class HttpChatService {
  async listChannels(workspaceId: string): Promise<ChatChannel[]> {
    const res = await apiFetch(`${API_BASE}/chat/channels`, {}, workspaceId);
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        name: string;
        topic?: string;
        isPrivate: boolean;
      }>;
    }>(res);

    return result.data.map((c) => ({
      id: c.id,
      name: c.name,
      isPrivate: Boolean(c.isPrivate),
      isDirectMessage: false,
      topic: c.topic,
      unreadCount: 0,
    }));
  }

  async createChannel(
    workspaceId: string,
    payload: { name: string; topic?: string; isPrivate?: boolean },
  ): Promise<ChatChannel> {
    const res = await apiFetch(
      `${API_BASE}/chat/channels`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: { id: string; name: string; topic?: string; isPrivate: boolean };
    }>(res);
    return {
      id: result.data.id,
      name: result.data.name,
      isPrivate: Boolean(result.data.isPrivate),
      isDirectMessage: false,
      topic: result.data.topic,
      unreadCount: 0,
    };
  }

  async listMessages(workspaceId: string, channelId: string): Promise<ChatMessage[]> {
    const res = await apiFetch(
      `${API_BASE}/chat/channels/${encodeURIComponent(channelId)}/messages`,
      {},
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: Array<{
        id: string;
        channelId: string;
        authorId: string;
        authorName?: string;
        authorAvatar?: string;
        message: string;
        createdAt: string;
      }>;
    }>(res);

    return result.data.map((m) => ({
      id: m.id,
      channelId: m.channelId,
      senderId: m.authorId,
      senderName: m.authorName || 'Teammate',
      senderAvatar: m.authorAvatar || '',
      text: m.message,
      timestamp: new Date(m.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      reactions: [],
    }));
  }

  async sendMessage(workspaceId: string, channelId: string, message: string): Promise<ChatMessage> {
    const res = await apiFetch(
      `${API_BASE}/chat/channels/${encodeURIComponent(channelId)}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{
      data: {
        id: string;
        channelId: string;
        authorId: string;
        authorName?: string;
        authorAvatar?: string;
        message: string;
        createdAt: string;
      };
    }>(res);
    return {
      id: result.data.id,
      channelId: result.data.channelId,
      senderId: result.data.authorId,
      senderName: result.data.authorName || 'Teammate',
      senderAvatar: result.data.authorAvatar || '',
      text: result.data.message,
      timestamp: new Date(result.data.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      reactions: [],
    };
  }
}

export interface CreativeProjectDto {
  id: string;
  workspaceId: string;
  authorId: string;
  title: string;
  mode: 'clipper' | 'voice' | 'motion';
  projectState: Record<string, unknown>;
  lastExportMediaId?: string;
  createdAt: string;
  updatedAt: string;
}

export class HttpCreativeProjectService {
  async listProjects(workspaceId: string): Promise<CreativeProjectDto[]> {
    const res = await apiFetch(`${API_BASE}/creative/projects`, {}, workspaceId);
    const result = await handleApiResponse<{ data: CreativeProjectDto[] }>(res);
    return result.data;
  }

  async saveProject(
    workspaceId: string,
    payload: {
      id?: string;
      title: string;
      mode: 'clipper' | 'voice' | 'motion';
      projectState: Record<string, unknown>;
      lastExportMediaId?: string;
    },
  ): Promise<CreativeProjectDto> {
    const res = await apiFetch(
      `${API_BASE}/creative/projects`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ data: CreativeProjectDto }>(res);
    return result.data;
  }

  async deleteProject(projectId: string, workspaceId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/creative/projects/${encodeURIComponent(projectId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse<void>(res);
  }
}

export interface CreativeAssistResultDto {
  task: string;
  providerUsed: 'free_ofm' | 'beichen_explicit' | 'deterministic_local';
  modelUsed: string;
  outputText: string;
  items: string[];
  brandVoiceApplied: string;
  capabilitiesNote: string;
}

export class HttpCreativeAiService {
  async runCreativeAssist(
    workspaceId: string,
    payload: {
      task:
        | 'voiceover_script'
        | 'transcript_polish'
        | 'chapter_markers'
        | 'podcast_summary'
        | 'cleanup_suggestions'
        | 'translate_transcript';
      sourceText: string;
      targetLanguage?: string;
      durationSeconds?: number;
      provider?: 'free' | 'beichen';
      model?: 'deepseek-v4.1-flash' | 'deepseek-v4-pro';
    },
  ): Promise<CreativeAssistResultDto> {
    const res = await apiFetch(
      `${API_BASE}/ai/creative-assist`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ data: CreativeAssistResultDto }>(res);
    return result.data;
  }
}

export type StorageProviderId = 'local' | 'telegram_bot' | 'terabox';

export type StorageConnectionStatus =
  | 'disconnected'
  | 'connected'
  | 'error'
  | 'pending_approval';

export interface StorageCapabilities {
  supportsConnect: boolean;
  supportsListFiles: boolean;
  supportsGetMetadata: boolean;
  supportsUpload: boolean;
  supportsDownload: boolean;
  supportsDelete: boolean;
  supportsCreateFolder: boolean;
  supportsFolders: boolean;
  supportsQuota: boolean;
  supportsFileCount: boolean;
  supportsVerifyConnection: boolean;
  supportsStreaming: boolean;
  maxUploadBytes: number | null;
  maxDownloadBytes: number | null;
  requiresPersistentIndexForListing: boolean;
  notes?: string;
}

export interface StorageQuota {
  supported: boolean;
  usedBytes: number | null;
  availableBytes: number | null;
  totalBytes: number | null;
  fileCount: number | null;
  measuredAt: string;
  note?: string;
}

export interface StorageOperationRecord {
  action: string;
  status: 'ok' | 'error';
  at: string;
  message?: string;
}

export interface StorageProviderCatalogEntry {
  providerId: StorageProviderId;
  displayName: string;
  available: boolean;
  capabilities: StorageCapabilities;
}

export interface StorageDeviceSummary {
  connectionId: string;
  workspaceId: string;
  providerId: StorageProviderId;
  displayName: string;
  status: StorageConnectionStatus;
  destination: string | null;
  isDefault: boolean;
  capabilities: StorageCapabilities;
  quota: StorageQuota;
  lastOperation: StorageOperationRecord | null;
  connectedAt: string | null;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
  updatedAt: string;
}

export interface StorageDeviceListResult {
  connections: StorageDeviceSummary[];
}

export interface StorageVerifyResult {
  ok: boolean;
  providerId: StorageProviderId;
  checkedAt: string;
  details?: Record<string, string | number | boolean | null>;
  error?: string;
}

export class HttpStorageService {
  async listProviders(workspaceId: string): Promise<StorageProviderCatalogEntry[]> {
    const res = await apiFetch(`${API_BASE}/storage/providers`, {}, workspaceId);
    const result = await handleApiResponse<{ providers: StorageProviderCatalogEntry[] }>(res);
    return result.providers;
  }

  async listConnections(workspaceId: string): Promise<StorageDeviceListResult> {
    const res = await apiFetch(`${API_BASE}/storage/connections`, {}, workspaceId);
    const result = await handleApiResponse<StorageDeviceListResult>(res);
    return { connections: result.connections };
  }

  async connectLocal(
    workspaceId: string,
    payload: {
      displayName?: string;
      setAsDefault?: boolean;
      maxFileSizeBytes?: number;
    } = {},
  ): Promise<StorageDeviceSummary> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections`,
      {
        method: 'POST',
        body: JSON.stringify({
          providerId: 'local',
          ...(payload.displayName ? { displayName: payload.displayName } : {}),
          ...(payload.setAsDefault !== undefined ? { setAsDefault: payload.setAsDefault } : {}),
          config:
            payload.maxFileSizeBytes !== undefined
              ? { maxFileSizeBytes: payload.maxFileSizeBytes }
              : {},
        }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ connection: StorageDeviceSummary }>(res);
    return result.connection;
  }

  async connectTelegram(
    workspaceId: string,
    payload: {
      botToken: string;
      chatId: string;
      displayName?: string;
      setAsDefault?: boolean;
    },
  ): Promise<StorageDeviceSummary> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections`,
      {
        method: 'POST',
        body: JSON.stringify({
          providerId: 'telegram_bot',
          ...(payload.displayName ? { displayName: payload.displayName } : {}),
          ...(payload.setAsDefault !== undefined ? { setAsDefault: payload.setAsDefault } : {}),
          config: {
            botToken: payload.botToken,
            chatId: payload.chatId,
          },
        }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ connection: StorageDeviceSummary }>(res);
    return result.connection;
  }

  async connectTeraboxAttempt(workspaceId: string): Promise<StorageDeviceSummary> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections`,
      {
        method: 'POST',
        body: JSON.stringify({
          providerId: 'terabox',
          config: {},
        }),
      },
      workspaceId,
    );
    const result = await handleApiResponse<{ connection: StorageDeviceSummary }>(res);
    return result.connection;
  }

  async verifyConnection(workspaceId: string, connectionId: string): Promise<StorageVerifyResult> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections/${encodeURIComponent(connectionId)}/verify`,
      { method: 'POST' },
      workspaceId,
    );
    const result = await handleApiResponse<{ verification: StorageVerifyResult }>(res);
    return result.verification;
  }

  async setDefaultConnection(
    workspaceId: string,
    connectionId: string,
  ): Promise<StorageDeviceSummary> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections/${encodeURIComponent(connectionId)}/default`,
      { method: 'POST' },
      workspaceId,
    );
    const result = await handleApiResponse<{ connection: StorageDeviceSummary }>(res);
    return result.connection;
  }

  async disconnectConnection(
    workspaceId: string,
    connectionId: string,
  ): Promise<StorageDeviceSummary> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections/${encodeURIComponent(connectionId)}/disconnect`,
      { method: 'POST' },
      workspaceId,
    );
    const result = await handleApiResponse<{ connection: StorageDeviceSummary }>(res);
    return result.connection;
  }

  async removeConnection(workspaceId: string, connectionId: string): Promise<void> {
    const res = await apiFetch(
      `${API_BASE}/storage/connections/${encodeURIComponent(connectionId)}`,
      { method: 'DELETE' },
      workspaceId,
    );
    await handleApiResponse<void>(res);
  }
}

export const httpWorkspaceService = new HttpWorkspaceService();
export const httpPostService = new HttpPostService();
export const httpChannelService = new HttpChannelService();
export const httpAnalyticsService = new HttpAnalyticsService();
export const httpMediaService = new HttpMediaService();
export const httpTeamService = new HttpTeamService();
export const httpActivityService = new HttpActivityService();
export const httpNotificationService = new HttpNotificationService();
export const httpChatService = new HttpChatService();
export const httpCreativeProjectService = new HttpCreativeProjectService();
export const httpCreativeAiService = new HttpCreativeAiService();
export const httpStorageService = new HttpStorageService();
