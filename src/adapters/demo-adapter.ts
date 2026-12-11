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
import { INITIAL_WORKSPACES, INITIAL_CHANNELS, INITIAL_POSTS, INITIAL_ANALYTICS } from '@/mocks';

export class DemoWorkspaceService implements IWorkspaceService {
  private workspaces: Workspace[] = [...INITIAL_WORKSPACES];

  async listWorkspaces(): Promise<Workspace[]> {
    return [...this.workspaces];
  }

  async getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
    const ws = this.workspaces.find((w) => w.slug === slug);
    return ws ? { ...ws } : null;
  }

  async createWorkspace(data: {
    name: string;
    slug: string;
    timezone: string;
  }): Promise<Workspace> {
    const newWs: Workspace = {
      id: `ws_${Date.now()}`,
      name: data.name,
      slug: data.slug,
      timezone: data.timezone,
      role: 'owner',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.workspaces.push(newWs);
    return newWs;
  }
}

export class DemoPostService implements IPostService {
  private posts: Post[] = [...INITIAL_POSTS];

  async listPosts(_workspaceId: string, filter?: { status?: string }): Promise<Post[]> {
    if (filter?.status && filter.status !== 'all') {
      return this.posts.filter((p) => p.status === filter.status);
    }
    return [...this.posts];
  }

  async getPostById(postId: string): Promise<Post | null> {
    const post = this.posts.find((p) => p.id === postId);
    return post ? { ...post } : null;
  }

  async createPost(data: Partial<Post>): Promise<Post> {
    const newId = `post-${Math.floor(1000 + Math.random() * 9000)}`;
    const post: Post = {
      id: newId,
      workspaceId: 'ws_summit',
      authorId: 'usr_owner',
      authorName: 'the owner',
      authorAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      masterCaption: data.masterCaption || '',
      mediaUrls: data.mediaUrls || [],
      thumbnailUrl: data.thumbnailUrl,
      targetChannels: data.targetChannels || [],
      status: data.status || 'draft',
      scheduledAt: data.scheduledAt,
      retryCount: 0,
      commentsCount: 0,
      likesCount: 0,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.posts.unshift(post);
    return post;
  }

  async approvePost(postId: string): Promise<Post> {
    const post = this.posts.find((p) => p.id === postId);
    if (!post) throw new Error(`Post not found: ${postId}`);
    post.status = 'scheduled';
    post.updatedAt = new Date().toISOString();
    return { ...post };
  }

  async rejectPost(postId: string, reason: string): Promise<Post> {
    const post = this.posts.find((p) => p.id === postId);
    if (!post) throw new Error(`Post not found: ${postId}`);
    post.status = 'draft';
    post.failureReason = reason;
    post.updatedAt = new Date().toISOString();
    return { ...post };
  }
}

export class DemoChannelService implements IChannelService {
  private channels: ChannelAccount[] = [...INITIAL_CHANNELS];

  async listChannels(_workspaceId: string): Promise<ChannelAccount[]> {
    return [...this.channels];
  }

  async syncChannel(channelId: string): Promise<{ success: boolean }> {
    const channel = this.channels.find((c) => c.id === channelId);
    if (channel) {
      channel.lastSyncedAt = new Date().toISOString();
      channel.status = 'active';
    }
    return { success: true };
  }
}

export class DemoAnalyticsService implements IAnalyticsService {
  async getOverview(_workspaceId: string, _range?: string): Promise<AnalyticsOverview> {
    return JSON.parse(JSON.stringify(INITIAL_ANALYTICS));
  }
}
