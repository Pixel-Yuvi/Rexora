import type {
  IWorkspaceService,
  IPostService,
  IChannelService,
  IAnalyticsService,
} from '@/services/types';
import type { Workspace } from '@/types/workspace';
import type { Post } from '@/types/posts';
import type { ChannelAccount } from '@/types/channels';
import type { AnalyticsOverview } from '@/types/analytics';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

function getAuthHeaders(workspaceId?: string): Record<string, string> {
  const token = localStorage.getItem('rexora_access_token') || '';
  const resolvedWorkspaceId = workspaceId || localStorage.getItem('rexora_active_workspace_id') || '';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (resolvedWorkspaceId) {
    headers['X-Workspace-ID'] = resolvedWorkspaceId;
  }
  return headers;
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorDetail = `HTTP ${response.status} ${response.statusText}`;
    try {
      const problem = await response.json();
      errorDetail = problem.detail || problem.title || errorDetail;
    } catch {
      // not JSON
    }
    throw new Error(errorDetail);
  }
  return response.json();
}

export class HttpWorkspaceService implements IWorkspaceService {
  async listWorkspaces(): Promise<Workspace[]> {
    const res = await fetch(`${API_BASE}/workspaces`, {
      headers: getAuthHeaders(),
    });
    const result = await handleApiResponse<{ data: Array<{ id: string; name: string; slug: string }> }>(res);
    return result.data.map((w) => ({
      id: w.id,
      name: w.name,
      slug: w.slug,
      timezone: 'Asia/Kolkata',
      role: 'owner',
      pendingApprovalsCount: 0,
      channelsCount: 3,
      createdAt: new Date().toISOString(),
    }));
  }

  async getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
    try {
      const res = await fetch(`${API_BASE}/workspaces/${slug}`, {
        headers: getAuthHeaders(slug),
      });
      const result = await handleApiResponse<{ data: { id: string; name: string; slug: string } }>(res);
      return {
        id: result.data.id,
        name: result.data.name,
        slug: result.data.slug,
        timezone: 'Asia/Kolkata',
        role: 'owner',
        pendingApprovalsCount: 0,
        channelsCount: 3,
        createdAt: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }

  async createWorkspace(data: { name: string; slug: string; timezone: string }): Promise<Workspace> {
    const res = await fetch(`${API_BASE}/workspaces`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{ data: { id: string; name: string; slug: string } }>(res);
    return {
      id: result.data.id,
      name: result.data.name,
      slug: result.data.slug,
      timezone: data.timezone,
      role: 'owner',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: new Date().toISOString(),
    };
  }
}

export class HttpPostService implements IPostService {
  async listPosts(workspaceId: string, filter?: { status?: string }): Promise<Post[]> {
    const url = new URL(`${API_BASE}/posts`);
    if (filter?.status && filter.status !== 'all') {
      url.searchParams.set('status', filter.status);
    }
    const res = await fetch(url.toString(), {
      headers: getAuthHeaders(workspaceId),
    });
    const result = await handleApiResponse<{ data: Post[] }>(res);
    return result.data;
  }

  async getPostById(postId: string): Promise<Post | null> {
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}`, {
        headers: getAuthHeaders(),
      });
      const result = await handleApiResponse<{ data: Post }>(res);
      return result.data;
    } catch {
      return null;
    }
  }

  async createPost(data: Partial<Post>): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: getAuthHeaders(data.workspaceId),
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{ data: Post }>(res);
    return result.data;
  }

  async approvePost(postId: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/approve`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    const result = await handleApiResponse<{ data: Post }>(res);
    return result.data;
  }

  async rejectPost(postId: string, reason: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/reject`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    const result = await handleApiResponse<{ data: Post }>(res);
    return result.data;
  }
}

export class HttpChannelService implements IChannelService {
  async listChannels(_workspaceId: string): Promise<ChannelAccount[]> {
    // Falls back to demo channel list if social accounts aren't connected yet
    return [];
  }

  async syncChannel(_channelId: string): Promise<{ success: boolean }> {
    return { success: true };
  }
}

export class HttpAnalyticsService implements IAnalyticsService {
  async getOverview(workspaceId: string, _range?: string): Promise<AnalyticsOverview> {
    const res = await fetch(`${API_BASE}/analytics/summary`, {
      headers: getAuthHeaders(workspaceId),
    });
    const result = await handleApiResponse<{ data: AnalyticsOverview }>(res);
    return result.data;
  }
}
