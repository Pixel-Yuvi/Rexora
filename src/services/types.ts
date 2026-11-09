import type { Workspace } from '@/types/workspace';
import type { Post } from '@/types/posts';
import type { ChannelAccount } from '@/types/channels';
import type { AnalyticsOverview } from '@/types/analytics';

export interface IWorkspaceService {
  listWorkspaces(): Promise<Workspace[]>;
  getWorkspaceBySlug(slug: string): Promise<Workspace | null>;
  createWorkspace(data: { name: string; slug: string; timezone: string }): Promise<Workspace>;
}

export interface IPostService {
  listPosts(workspaceId: string, filter?: { status?: string }): Promise<Post[]>;
  getPostById(postId: string): Promise<Post | null>;
  createPost(data: Partial<Post>): Promise<Post>;
  approvePost(postId: string): Promise<Post>;
  rejectPost(postId: string, reason: string): Promise<Post>;
}

export interface IChannelService {
  listChannels(workspaceId: string): Promise<ChannelAccount[]>;
  syncChannel(channelId: string): Promise<{ success: boolean }>;
}

export interface IAnalyticsService {
  getOverview(workspaceId: string, range?: string): Promise<AnalyticsOverview>;
}
