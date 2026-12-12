import {
  WorkspaceRole,
  MemberAccessStatus,
  MemberPermissions,
  TwoFactorRecord as StoredTwoFactorRecord,
  AccountDeletionRequest as StoredAccountDeletionRequest,
} from '../types/auth.js';
import {
  SocialPlatform,
  PlatformAccountType,
  SocialAccountStatus,
} from '../integrations/core/providerInterface.js';

export interface WorkspaceRecord {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  plan: 'starter' | 'pro' | 'agency' | 'enterprise';
  role?: WorkspaceRole;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberRecord {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  status?: MemberAccessStatus;
  permissions?: MemberPermissions;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface AccessRequestRecord {
  id: string;
  workspaceId: string;
  userId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider: 'email' | 'google' | 'github';
  requestedRole: WorkspaceRole;
  status: MemberAccessStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceInvitationRecord {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceRole;
  invitedBy: string;
  tokenHash: string;
  expiresAt: string;
  acceptedAt?: string;
  revokedAt?: string;
  createdAt: string;
}

export interface SocialAccountRecord {
  id: string;
  workspaceId: string;
  platform: SocialPlatform;
  accountName: string;
  platformAccountId: string;
  avatarUrl?: string;
  accountType: PlatformAccountType;
  status: SocialAccountStatus;
  tokenExpiresAt?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedSocialTokenRecord {
  accountId: string;
  accessTokenEncrypted: string;
  refreshTokenEncrypted?: string;
  encryptionKeyId: string;
  scopes: string[];
  updatedAt: string;
}

export interface PostTargetRecord {
  id: string;
  postId: string;
  socialAccountId: string;
  platform: SocialPlatform;
  platformPostId?: string;
  platformUrl?: string;
  status: 'PENDING' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
  errorDetails?: string;
  publishedAt?: string;
  createdAt: string;
}

export interface PostVariationRecord {
  title?: string;
  content?: string;
  tags?: string[];
  firstComment?: string;
}

export interface PostRecord {
  id: string;
  workspaceId: string;
  authorId: string;
  title: string;
  content: string;
  status:
    | 'DRAFT'
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'REJECTED'
    | 'SCHEDULED'
    | 'PUBLISHING'
    | 'PUBLISHED'
    | 'PARTIALLY_PUBLISHED'
    | 'FAILED'
    | 'CANCELLED';
  scheduledAt?: string;
  publishedAt?: string;
  targetPlatforms: string[];
  platformOverrides?: Partial<Record<SocialPlatform, PostVariationRecord>>;
  mediaIds: string[];
  tags: string[];
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  retryCount?: number;
  maxRetries?: number;
  lastError?: string;
  idempotencyKey?: string;
  leaseExpiresAt?: string;
  claimedByWorker?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublishingJobRecord {
  id: string;
  workspaceId: string;
  postId: string;
  postTargetId?: string;
  scheduledFor: string;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  attempts: number;
  maxAttempts: number;
  lastError?: string;
  lockedAt?: string;
  lockedBy?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  workspaceId: string;
  folderId?: string;
  storagePath: string;
  publicUrl: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  mediaType: 'image' | 'video' | 'audio' | 'document';
  uploaderId: string;
  createdAt: string;
}

export interface CreativeProjectRecord {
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

export interface CommentRecord {
  id: string;
  workspaceId: string;
  postId: string;
  mediaId?: string;
  authorId: string;
  authorName?: string;
  authorAvatar?: string;
  content: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatChannelRecord {
  id: string;
  workspaceId: string;
  name: string;
  topic?: string;
  isPrivate: boolean;
  memberIds?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceSettingsRecord {
  workspaceId: string;
  requireApproval: boolean;
  requireMemberApproval?: boolean;
  approvedEmailAllowlist?: string[];
  defaultTimezone: string;
  brandVoice: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  id: string;
  channelId: string;
  workspaceId: string;
  authorId: string;
  authorName?: string;
  authorAvatar?: string;
  message: string;
  attachments: Record<string, unknown>[];
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  workspaceId: string;
  userId: string;
  actorId?: string;
  actorName?: string;
  type:
    | 'post_assigned'
    | 'approval_requested'
    | 'post_approved'
    | 'post_rejected'
    | 'post_published'
    | 'post_failed'
    | 'mention'
    | 'team_invite'
    | 'system';
  title: string;
  message: string;
  entityType: 'post' | 'task' | 'comment' | 'workspace' | 'account';
  entityId: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface AnalyticsSnapshotRecord {
  id: string;
  workspaceId: string;
  periodType: 'hourly' | 'daily' | 'weekly' | 'monthly';
  periodStart: string;
  periodEnd: string;
  totalReach: number;
  totalImpressions: number;
  totalEngagements: number;
  avgEngagementRate: number;
  audienceGrowth: number;
  platformBreakdown: Record<string, unknown>;
  recordedAt: string;
}

export interface AnalyticsMetricRecord {
  id: string;
  workspaceId: string;
  postId?: string;
  socialAccountId?: string;
  platform: SocialPlatform;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
  clicks: number;
  watchTimeSeconds: number;
  rawPayload: Record<string, unknown>;
  recordedAt: string;
}

export interface ActivityLogRecord {
  id: string;
  workspaceId: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: Record<string, unknown>;
  createdAt: string;
}

class InMemoryDatabase {
  public workspaces: WorkspaceRecord[] = [
    {
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      name: 'Acuity Media Agency',
      slug: 'acuity-media',
      ownerId: '11111111-1111-1111-1111-111111111111',
      plan: 'agency',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      name: 'Lumina Brand Studio',
      slug: 'lumina-brand',
      ownerId: '22222222-2222-2222-2222-222222222222',
      plan: 'pro',
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  public members: WorkspaceMemberRecord[] = [
    {
      id: 'm1',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      userId: '11111111-1111-1111-1111-111111111111',
      role: 'owner',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'm2',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      userId: '22222222-2222-2222-2222-222222222222',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'm3',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'editor',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'm4',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      userId: '44444444-4444-4444-4444-444444444444',
      role: 'viewer',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'm5',
      workspaceId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      userId: '22222222-2222-2222-2222-222222222222',
      role: 'owner',
      createdAt: new Date().toISOString(),
    },
  ];

  public invitations: WorkspaceInvitationRecord[] = [];
  public accessRequests: AccessRequestRecord[] = [];

  public socialAccounts: SocialAccountRecord[] = [
    {
      id: 'sa-yt-1',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      platform: 'youtube',
      accountName: 'Rexora Studios',
      platformAccountId: 'UC_rexora_official',
      avatarUrl: undefined,
      accountType: 'channel',
      status: 'active',
      tokenExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      metadata: { subscriberCount: 48200, customUrl: '@rexorastudios' },
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'sa-ig-1',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      platform: 'instagram',
      accountName: '@rexora_hq',
      platformAccountId: 'ig_178414000000001',
      avatarUrl: undefined,
      accountType: 'creator',
      status: 'active',
      tokenExpiresAt: new Date(Date.now() + 45 * 86400000).toISOString(),
      metadata: { followerCount: 92400, mediaCount: 342 },
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'sa-fb-1',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      platform: 'facebook',
      accountName: 'Rexora Technologies',
      platformAccountId: 'fb_page_1092837465',
      avatarUrl: undefined,
      accountType: 'page',
      status: 'active',
      tokenExpiresAt: new Date(Date.now() + 50 * 86400000).toISOString(),
      metadata: { fanCount: 31500 },
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  public encryptedTokens: EncryptedSocialTokenRecord[] = [];
  public postTargets: PostTargetRecord[] = [];

  public posts: PostRecord[] = [
    {
      id: 'p1111111-1111-1111-1111-111111111111',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      authorId: '11111111-1111-1111-1111-111111111111',
      title: 'Q4 Product Launch Announcement',
      content:
        'Introducing Rexora v2.0: The sovereign social command deck built for high-tempo agencies.',
      status: 'PUBLISHED',
      scheduledAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      publishedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      targetPlatforms: ['youtube', 'instagram'],
      mediaIds: [],
      tags: ['launch', 'q4'],
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'p2222222-2222-2222-2222-222222222222',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      authorId: '33333333-3333-3333-3333-333333333333',
      title: 'Weekly Engineering Digest #42',
      content: 'Zero-latency UI and Emil Kowalski motion curves in React 19.',
      status: 'SCHEDULED',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      targetPlatforms: ['youtube'],
      mediaIds: [],
      tags: ['engineering'],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'p3333333-3333-3333-3333-333333333333',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      authorId: '33333333-3333-3333-3333-333333333333',
      title: 'Holiday Campaign Teaser Reel',
      content:
        'Behind the scenes at Lumina Studio. Production is in full swing for the Winter Drop.',
      status: 'PENDING_APPROVAL',
      targetPlatforms: ['instagram', 'facebook'],
      mediaIds: [],
      tags: ['teaser'],
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  public publishingJobs: PublishingJobRecord[] = [];
  public media: MediaAssetRecord[] = [];
  public creativeProjects: CreativeProjectRecord[] = [];
  public comments: CommentRecord[] = [];
  public chatChannels: ChatChannelRecord[] = [
    {
      id: 'ch-general',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      name: 'general',
      topic: 'General agency discussion and company announcements',
      isPrivate: false,
      createdBy: '11111111-1111-1111-1111-111111111111',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'ch-content-ops',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      name: 'content-ops',
      topic: 'Post planning, calendar reviews, and publishing coordination',
      isPrivate: false,
      createdBy: '11111111-1111-1111-1111-111111111111',
      createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  public chatMessages: ChatMessageRecord[] = [];
  public notifications: NotificationRecord[] = [];
  public analyticsSnapshots: AnalyticsSnapshotRecord[] = [];
  public analyticsMetrics: AnalyticsMetricRecord[] = [];
  public activityLogs: ActivityLogRecord[] = [];
  public workspaceSettings: WorkspaceSettingsRecord[] = [
    {
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      requireApproval: true,
      defaultTimezone: 'America/New_York',
      brandVoice: 'Authoritative, precision-engineered agency strategist',
      updatedAt: new Date().toISOString(),
    },
    {
      workspaceId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      requireApproval: false,
      defaultTimezone: 'Europe/London',
      brandVoice: 'Bold editorial creative studio',
      updatedAt: new Date().toISOString(),
    },
  ];
  // ── Two‑factor records (in‑memory; persisted to Postgres when configured) ──
  public twoFactorRecords: StoredTwoFactorRecord[] = [];

  // ── Account‑deletion requests (in‑memory; persisted to Postgres when configured) ──
  public accountDeletionRequests: StoredAccountDeletionRequest[] = [];

}

export const db = new InMemoryDatabase();
