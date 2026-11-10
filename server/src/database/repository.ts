import { WorkspaceRole } from '../types/auth.js';

export interface WorkspaceRecord {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  plan: 'starter' | 'pro' | 'agency' | 'enterprise';
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberRecord {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: string;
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

export interface PostRecord {
  id: string;
  workspaceId: string;
  authorId: string;
  title: string;
  content: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
  scheduledAt?: string;
  publishedAt?: string;
  targetPlatforms: string[];
  mediaIds: string[];
  tags: string[];
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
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
  mediaType: 'image' | 'video' | 'document';
  uploaderId: string;
  createdAt: string;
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

  public posts: PostRecord[] = [
    {
      id: 'p1111111-1111-1111-1111-111111111111',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      authorId: '11111111-1111-1111-1111-111111111111',
      title: 'Q4 Product Launch Announcement',
      content: 'Introducing Rexora v2.0: The sovereign social command deck built for high-tempo agencies.',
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
      content: 'Behind the scenes at Lumina Studio. Production is in full swing for the Winter Drop.',
      status: 'PENDING_APPROVAL',
      targetPlatforms: ['instagram', 'facebook'],
      mediaIds: [],
      tags: ['teaser'],
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  public media: MediaAssetRecord[] = [];
  public activityLogs: ActivityLogRecord[] = [];
}

export const db = new InMemoryDatabase();
