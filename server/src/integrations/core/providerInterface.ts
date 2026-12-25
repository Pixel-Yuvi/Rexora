export type SocialPlatform =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'x'
  | 'linkedin'
  | 'twitch';

export const ALL_SOCIAL_PLATFORMS: readonly SocialPlatform[] = [
  'youtube',
  'instagram',
  'facebook',
  'tiktok',
  'x',
  'linkedin',
  'twitch',
] as const;

export type PlatformAccountType = 'channel' | 'business' | 'creator' | 'page';

export type SocialAccountStatus = 'active' | 'expired' | 'error' | 'revoked';

export interface PlatformCapabilities {
  supportsText: boolean;
  supportsImage: boolean;
  supportsVideo: boolean;
  supportsReels: boolean;
  supportsShorts: boolean;
  supportsCarousels: boolean;
  supportsDirectPublish: boolean;
  supportsScheduledPublish: boolean;
  supportsAnalytics: boolean;
  maxCaptionLength: number;
  maxMediaCount: number;
  maxVideoDurationSeconds: number;
  maxVideoSizeBytes: number;
  maxImageSizeBytes: number;
  allowedAspectRatios: string[];
}

export const PLATFORM_CAPABILITY_MATRIX: Record<SocialPlatform, PlatformCapabilities> = {
  youtube: {
    supportsText: false, // YouTube requires video upload
    supportsImage: false,
    supportsVideo: true,
    supportsReels: false,
    supportsShorts: true,
    supportsCarousels: false,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 5000, // Description max
    maxMediaCount: 1,
    maxVideoDurationSeconds: 43200, // 12 hours
    maxVideoSizeBytes: 256 * 1024 * 1024 * 1024, // 256 GB
    maxImageSizeBytes: 0,
    allowedAspectRatios: ['16:9', '9:16'],
  },
  instagram: {
    supportsText: false, // Instagram requires media (photo/video/reel)
    supportsImage: true,
    supportsVideo: true,
    supportsReels: true,
    supportsShorts: false,
    supportsCarousels: true,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 2200,
    maxMediaCount: 10,
    maxVideoDurationSeconds: 900, // 15 mins for Reels
    maxVideoSizeBytes: 100 * 1024 * 1024, // 100 MB
    maxImageSizeBytes: 8 * 1024 * 1024, // 8 MB
    allowedAspectRatios: ['1:1', '4:5', '9:16', '16:9'],
  },
  facebook: {
    supportsText: true, // Facebook supports text-only status updates
    supportsImage: true,
    supportsVideo: true,
    supportsReels: true,
    supportsShorts: false,
    supportsCarousels: true,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 63206,
    maxMediaCount: 10,
    maxVideoDurationSeconds: 14400, // 4 hours
    maxVideoSizeBytes: 1024 * 1024 * 1024, // 1 GB
    maxImageSizeBytes: 10 * 1024 * 1024, // 10 MB
    allowedAspectRatios: ['16:9', '9:16', '1:1', '4:5'],
  },
  tiktok: {
    supportsText: false,
    supportsImage: true, // Photo carousels supported via Content Posting API
    supportsVideo: true,
    supportsReels: true,
    supportsShorts: false,
    supportsCarousels: true,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 2200,
    maxMediaCount: 35,
    maxVideoDurationSeconds: 600, // 10 minutes
    maxVideoSizeBytes: 4 * 1024 * 1024 * 1024, // 4 GB
    maxImageSizeBytes: 20 * 1024 * 1024, // 20 MB
    allowedAspectRatios: ['9:16', '1:1', '16:9'],
  },
  x: {
    supportsText: true,
    supportsImage: true,
    supportsVideo: true,
    supportsReels: false,
    supportsShorts: false,
    supportsCarousels: false,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 280,
    maxMediaCount: 4,
    maxVideoDurationSeconds: 140,
    maxVideoSizeBytes: 512 * 1024 * 1024, // 512 MB
    maxImageSizeBytes: 5 * 1024 * 1024, // 5 MB
    allowedAspectRatios: ['16:9', '1:1', '9:16', '4:5'],
  },
  linkedin: {
    supportsText: true,
    supportsImage: true,
    supportsVideo: true,
    supportsReels: false,
    supportsShorts: false,
    supportsCarousels: true,
    supportsDirectPublish: true,
    supportsScheduledPublish: true,
    supportsAnalytics: true,
    maxCaptionLength: 3000,
    maxMediaCount: 9,
    maxVideoDurationSeconds: 600, // 10 minutes
    maxVideoSizeBytes: 5 * 1024 * 1024 * 1024, // 5 GB
    maxImageSizeBytes: 8 * 1024 * 1024, // 8 MB
    allowedAspectRatios: ['16:9', '1:1', '4:5', '9:16'],
  },
  twitch: {
    supportsText: false,
    supportsImage: false,
    supportsVideo: true,
    supportsReels: false,
    supportsShorts: true,
    supportsCarousels: false,
    supportsDirectPublish: false, // Clips/stream metadata via Helix API
    supportsScheduledPublish: true, // Stream schedule segments
    supportsAnalytics: true,
    maxCaptionLength: 140, // Stream title limit
    maxMediaCount: 1,
    maxVideoDurationSeconds: 3600,
    maxVideoSizeBytes: 1024 * 1024 * 1024,
    maxImageSizeBytes: 0,
    allowedAspectRatios: ['16:9', '9:16'],
  },
};

export interface MediaItem {
  id?: string;
  url: string;
  mimeType: string;
  mediaType: 'image' | 'video';
  fileSizeBytes: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  aspectRatio?: string;
  thumbnailUrl?: string;
}

export interface PublishPostPayload {
  postId: string;
  workspaceId: string;
  content: string;
  media?: MediaItem[];
  title?: string; // YouTube video title
  tags?: string[];
  privacyStatus?: 'private' | 'unlisted' | 'public';
  scheduledAt?: string;
  isShortsOrReels?: boolean;
}

export interface PublishResult {
  success: boolean;
  platform: SocialPlatform;
  platformPostId?: string;
  platformUrl?: string;
  publishedAt: string;
  error?: string;
  errorCode?: string;
  retryable?: boolean;
  rawResponse?: Record<string, unknown>;
}

export interface TokenExchangeResult {
  accessToken: string;
  refreshToken?: string;
  expiresInSeconds?: number;
  tokenExpiresAt?: Date;
  scopes: string[];
  platformAccountId: string;
  accountName: string;
  avatarUrl?: string;
  accountType: PlatformAccountType;
  metadata?: Record<string, unknown>;
}

export interface NormalizedMetrics {
  views: number;
  impressions: number;
  reach: number;
  engagements: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  watchTimeSeconds: number;
  subscribersGained?: number;
  rawPayload: Record<string, unknown>;
}

export interface AnalyticsQueryOptions {
  platformAccountId: string;
  startDate: string; // ISO 8601 YYYY-MM-DD
  endDate: string; // ISO 8601 YYYY-MM-DD
  metrics?: string[];
}

export interface ISocialConnector {
  readonly platform: SocialPlatform;
  getAuthorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string;
  exchangeCode(
    code: string,
    redirectUri: string,
    codeVerifier?: string,
  ): Promise<TokenExchangeResult>;
  refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }>;
  publishPost(
    account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult>;
  getAnalytics(
    account: { platformAccountId: string; accessToken: string },
    options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics>;
  revokeToken?(token: string): Promise<void>;
  validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] };
}
