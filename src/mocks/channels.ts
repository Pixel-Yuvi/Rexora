import type { ChannelAccount } from '@/types/channels';

export const INITIAL_CHANNELS: ChannelAccount[] = [
  {
    id: 'chan_yt_1',
    workspaceId: 'ws_summit',
    platform: 'youtube',
    handle: '@SummitHQ',
    displayName: 'Summit Agency Official',
    avatarUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
    status: 'active',
    followersCount: 142800,
    tokenExpiresAt: '2026-12-31T00:00:00Z',
    lastSyncedAt: '2026-11-10T05:30:00Z',
    scopes: ['youtube.upload', 'youtube.readonly', 'youtube.force-ssl'],
  },
  {
    id: 'chan_ig_1',
    workspaceId: 'ws_summit',
    platform: 'instagram',
    handle: '@summitgear',
    displayName: 'Summit Gear Co',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    status: 'active',
    followersCount: 84350,
    tokenExpiresAt: '2026-11-28T00:00:00Z',
    lastSyncedAt: '2026-11-10T05:45:00Z',
    scopes: [
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_comments',
      'instagram_manage_insights',
    ],
  },
  {
    id: 'chan_fb_1',
    workspaceId: 'ws_summit',
    platform: 'facebook',
    handle: 'SummitApparelPage',
    displayName: 'Summit Official Facebook',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    status: 'expiring_soon',
    followersCount: 39520,
    tokenExpiresAt: '2026-11-14T00:00:00Z',
    lastSyncedAt: '2026-11-09T22:15:00Z',
    scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
  },
];
