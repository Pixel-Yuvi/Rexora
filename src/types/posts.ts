import type { SocialPlatform } from './channels';

export type PostStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'scheduled'
  | 'publishing'
  | 'published'
  | 'failed'
  | 'cancelled';

export interface PostChannelOverride {
  channelId: string;
  platform: SocialPlatform;
  customCaption?: string;
  customMediaUrl?: string;
  firstComment?: string;
}

export interface Post {
  id: string;
  workspaceId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  masterCaption: string;
  platformOverrides?: Partial<
    Record<
      SocialPlatform,
      {
        customCaption?: string;
        title?: string;
        firstComment?: string;
      }
    >
  >;
  mediaUrls: string[];
  thumbnailUrl?: string;
  targetChannels: Array<{
    channelId: string;
    platform: SocialPlatform;
    handle: string;
  }>;
  status: PostStatus;
  scheduledAt?: string;
  publishedAt?: string;
  externalPermalinks?: Record<string, string>;
  failureReason?: string;
  retryCount: number;
  commentsCount: number;
  likesCount?: number;
  viewsCount?: number;
  createdAt: string;
  updatedAt: string;
}
