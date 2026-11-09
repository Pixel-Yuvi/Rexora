export type SocialPlatform = 'youtube' | 'instagram' | 'facebook';

export type ChannelStatus = 'active' | 'expiring_soon' | 'disconnected' | 'error';

export interface ChannelAccount {
  id: string;
  workspaceId: string;
  platform: SocialPlatform;
  handle: string;
  displayName: string;
  avatarUrl: string;
  status: ChannelStatus;
  followersCount: number;
  tokenExpiresAt: string;
  lastSyncedAt: string;
  scopes: string[];
}
