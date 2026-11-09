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

const MOCK_WORKSPACES: Workspace[] = [
  {
    id: 'ws_summit',
    name: 'Summit Agency',
    slug: 'summit-agency',
    logoUrl: '/assets/branding/rexora-mark.svg',
    timezone: 'America/Chicago',
    role: 'owner',
    pendingApprovalsCount: 16,
    channelsCount: 6,
    createdAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'ws_nomad',
    name: 'Nomad Gear',
    slug: 'nomad-gear',
    logoUrl: undefined,
    timezone: 'America/Denver',
    role: 'editor',
    pendingApprovalsCount: 3,
    channelsCount: 3,
    createdAt: '2026-02-01T00:00:00Z',
  },
];

const MOCK_CHANNELS: ChannelAccount[] = [
  {
    id: 'chan_yt_1',
    workspaceId: 'ws_summit',
    platform: 'youtube',
    handle: '@SummitHQ',
    displayName: 'Summit Agency Official',
    avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
    status: 'active',
    followersCount: 142000,
    tokenExpiresAt: '2026-12-31T00:00:00Z',
    lastSyncedAt: '2026-11-09T22:30:00Z',
    scopes: ['youtube.upload', 'youtube.readonly'],
  },
  {
    id: 'chan_ig_1',
    workspaceId: 'ws_summit',
    platform: 'instagram',
    handle: '@summitgear',
    displayName: 'Summit Gear Co',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
    status: 'active',
    followersCount: 84300,
    tokenExpiresAt: '2026-11-28T00:00:00Z',
    lastSyncedAt: '2026-11-09T23:15:00Z',
    scopes: ['instagram_basic', 'instagram_content_publish'],
  },
  {
    id: 'chan_fb_1',
    workspaceId: 'ws_summit',
    platform: 'facebook',
    handle: 'SummitApparelPage',
    displayName: 'Summit Official Facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
    status: 'expiring_soon',
    followersCount: 39500,
    tokenExpiresAt: '2026-11-12T00:00:00Z',
    lastSyncedAt: '2026-11-08T18:00:00Z',
    scopes: ['pages_show_list', 'pages_read_engagement'],
  },
];

const MOCK_POSTS: Post[] = [
  {
    id: 'post-8821',
    workspaceId: 'ws_summit',
    authorId: 'usr_elena',
    authorName: 'Elena Rostova',
    masterCaption: 'The new alpine series drops tomorrow at dawn. Engineered for extremes, built for the summit. #alpinelife #outdoorclimbing',
    mediaUrls: ['https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=60'],
    targetChannels: [
      { channelId: 'chan_ig_1', platform: 'instagram', handle: '@summitgear' },
      { channelId: 'chan_yt_1', platform: 'youtube', handle: '@SummitHQ' },
    ],
    status: 'scheduled',
    scheduledAt: '2026-11-14T18:00:00Z',
    retryCount: 0,
    commentsCount: 4,
    likesCount: 1420,
    viewsCount: 18400,
    createdAt: '2026-11-09T14:20:00Z',
    updatedAt: '2026-11-09T15:10:00Z',
  },
  {
    id: 'post-8822',
    workspaceId: 'ws_summit',
    authorId: 'usr_david',
    authorName: 'David Kim',
    masterCaption: 'Behind the scenes at our Colorado shoot. Testing windproof jackets in sub-zero ridge conditions. #summitbehindthescenes',
    mediaUrls: ['https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=60'],
    targetChannels: [{ channelId: 'chan_ig_1', platform: 'instagram', handle: '@summitgear' }],
    status: 'pending_approval',
    retryCount: 0,
    commentsCount: 2,
    createdAt: '2026-11-09T16:00:00Z',
    updatedAt: '2026-11-09T16:00:00Z',
  },
  {
    id: 'post-8823',
    workspaceId: 'ws_summit',
    authorId: 'usr_marcus',
    authorName: 'Marcus Vance',
    masterCaption: 'Weekend expedition announcement! Check our bio link for gear checklists and trail maps.',
    mediaUrls: [],
    targetChannels: [{ channelId: 'chan_fb_1', platform: 'facebook', handle: 'SummitApparelPage' }],
    status: 'published',
    publishedAt: '2026-11-08T19:00:00Z',
    retryCount: 0,
    commentsCount: 18,
    likesCount: 520,
    viewsCount: 8900,
    createdAt: '2026-11-08T10:00:00Z',
    updatedAt: '2026-11-08T19:00:00Z',
  },
];

export class DemoWorkspaceService implements IWorkspaceService {
  async listWorkspaces(): Promise<Workspace[]> {
    return MOCK_WORKSPACES;
  }
  async getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
    return MOCK_WORKSPACES.find((w) => w.slug === slug) || null;
  }
  async createWorkspace(data: { name: string; slug: string; timezone: string }): Promise<Workspace> {
    const ws: Workspace = {
      id: `ws_${Date.now()}`,
      name: data.name,
      slug: data.slug,
      timezone: data.timezone,
      role: 'owner',
      createdAt: new Date().toISOString(),
    };
    MOCK_WORKSPACES.push(ws);
    return ws;
  }
}

export class DemoPostService implements IPostService {
  async listPosts(_workspaceId: string, filter?: { status?: string }): Promise<Post[]> {
    return MOCK_POSTS.filter((p) => {
      if (filter?.status && p.status !== filter.status) return false;
      return true;
    });
  }
  async getPostById(postId: string): Promise<Post | null> {
    return MOCK_POSTS.find((p) => p.id === postId) || null;
  }
  async createPost(data: Partial<Post>): Promise<Post> {
    const post: Post = {
      id: `post-${Date.now()}`,
      workspaceId: data.workspaceId || 'ws_summit',
      authorId: 'usr_current',
      authorName: 'Sarah Jenkins',
      masterCaption: data.masterCaption || '',
      mediaUrls: data.mediaUrls || [],
      targetChannels: data.targetChannels || [],
      status: (data.status as any) || 'draft',
      retryCount: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MOCK_POSTS.unshift(post);
    return post;
  }
  async approvePost(postId: string): Promise<Post> {
    const post = MOCK_POSTS.find((p) => p.id === postId);
    if (!post) throw new Error('Post not found');
    post.status = 'scheduled';
    post.updatedAt = new Date().toISOString();
    return post;
  }
  async rejectPost(postId: string, reason: string): Promise<Post> {
    const post = MOCK_POSTS.find((p) => p.id === postId);
    if (!post) throw new Error('Post not found');
    post.status = 'draft';
    post.failureReason = reason;
    post.updatedAt = new Date().toISOString();
    return post;
  }
}

export class DemoChannelService implements IChannelService {
  async listChannels(workspaceId: string): Promise<ChannelAccount[]> {
    return MOCK_CHANNELS.filter((c) => c.workspaceId === workspaceId || workspaceId === 'ws_summit');
  }
  async syncChannel(channelId: string): Promise<{ success: boolean }> {
    const channel = MOCK_CHANNELS.find((c) => c.id === channelId);
    if (channel) {
      channel.lastSyncedAt = new Date().toISOString();
    }
    return { success: true };
  }
}

export class DemoAnalyticsService implements IAnalyticsService {
  async getOverview(_workspaceId: string, _range?: string): Promise<AnalyticsOverview> {
    return {
      totalReach: {
        label: 'Total Net Reach',
        value: '1.42M',
        changePercent: 18.4,
        isPositive: true,
        history: [24, 38, 45, 62, 58, 89, 142],
      },
      totalEngagement: {
        label: 'Total Engagements',
        value: '84.3K',
        changePercent: 12.8,
        isPositive: true,
        history: [12, 18, 22, 28, 35, 41, 84],
      },
      postsPublished: {
        label: 'Posts Published',
        value: 128,
        changePercent: 8.5,
        isPositive: true,
        history: [8, 12, 15, 22, 19, 24, 28],
      },
      averageEngagementRate: {
        label: 'Avg Engagement Rate',
        value: '4.9%',
        changePercent: -0.3,
        isPositive: false,
        history: [5.2, 5.1, 5.0, 4.8, 4.9, 5.0, 4.9],
      },
      platformBreakdown: [
        { platform: 'youtube', followers: 142000, reach: 780000, engagementRate: 5.6, postsPublished: 24 },
        { platform: 'instagram', followers: 84300, reach: 520000, engagementRate: 4.8, postsPublished: 68 },
        { platform: 'facebook', followers: 39500, reach: 120000, engagementRate: 3.2, postsPublished: 36 },
      ],
      growthHistory: [
        { date: 'Nov 03', youtube: 4200, instagram: 3100, facebook: 1200 },
        { date: 'Nov 04', youtube: 4500, instagram: 3400, facebook: 1300 },
        { date: 'Nov 05', youtube: 5100, instagram: 3900, facebook: 1400 },
        { date: 'Nov 06', youtube: 6200, instagram: 4200, facebook: 1550 },
        { date: 'Nov 07', youtube: 7100, instagram: 4800, facebook: 1700 },
        { date: 'Nov 08', youtube: 8400, instagram: 5600, facebook: 1900 },
        { date: 'Nov 09', youtube: 9600, instagram: 6400, facebook: 2100 },
      ],
    };
  }
}
