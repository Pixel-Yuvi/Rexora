import type { Workspace } from '@/types/workspace';
import type { Post } from '@/types/posts';
import type { ChannelAccount } from '@/types/channels';
import type { AnalyticsOverview } from '@/types/analytics';
import type { MediaAsset, TeamMember, TeamRole, ActivityLogEntry } from '@/mocks';

export interface IWorkspaceService {
  listWorkspaces(): Promise<Workspace[]>;
  getWorkspaceBySlug(slug: string): Promise<Workspace | null>;
  createWorkspace(data: { name: string; slug: string; timezone: string }): Promise<Workspace>;
  updateWorkspaceSettings?(
    workspaceId: string,
    settings: {
      name?: string;
      slug?: string;
      timezone?: string;
      requireApproval?: boolean;
      brandVoice?: string;
    },
  ): Promise<Workspace>;
}

export interface IPostService {
  listPosts(workspaceId: string, filter?: { status?: string }): Promise<Post[]>;
  getPostById(postId: string, workspaceId?: string): Promise<Post | null>;
  createPost(data: Partial<Post>): Promise<Post>;
  updatePost?(postId: string, workspaceId: string, data: Partial<Post>): Promise<Post>;
  deletePost?(postId: string, workspaceId: string): Promise<void>;
  approvePost(postId: string, workspaceId?: string): Promise<Post>;
  rejectPost(postId: string, reason: string, workspaceId?: string): Promise<Post>;
}

export interface IChannelService {
  listChannels(workspaceId: string): Promise<ChannelAccount[]>;
  syncChannel(channelId: string): Promise<{ success: boolean }>;
}

export interface IAnalyticsService {
  getOverview(workspaceId: string, range?: string): Promise<AnalyticsOverview>;
}

export interface IMediaService {
  listMedia(workspaceId: string): Promise<MediaAsset[]>;
  uploadFile(workspaceId: string, file: File): Promise<MediaAsset>;
  deleteMedia(mediaId: string, workspaceId: string): Promise<void>;
}

export interface ITeamService {
  listMembers(workspaceId: string): Promise<TeamMember[]>;
  inviteMember(
    workspaceId: string,
    data: { email: string; role: Exclude<TeamRole, 'owner'>; name?: string },
  ): Promise<{ inviteUrl: string; email: string; role: string }>;
  updateMemberRole(workspaceId: string, memberId: string, role: TeamRole): Promise<void>;
  removeMember(workspaceId: string, memberId: string): Promise<void>;
}

export interface IActivityService {
  listActivity(workspaceId: string, limit?: number): Promise<ActivityLogEntry[]>;
}

export interface NotificationApiItem {
  id: string;
  workspaceId: string;
  type: string;
  title: string;
  message: string;
  entityType?: 'post' | 'task' | 'comment' | 'workspace' | 'account';
  entityId?: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface INotificationService {
  listNotifications(
    workspaceId: string,
  ): Promise<{ items: NotificationApiItem[]; unreadCount: number }>;
  markAsRead(workspaceId: string, notificationId: string): Promise<void>;
  markAllRead(workspaceId: string): Promise<void>;
}
