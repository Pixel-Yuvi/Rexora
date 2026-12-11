import { PostRecord, PostVariationRecord } from '../database/repository.js';
import { getPostRepository } from '../database/persistentRepositories.js';
import { SocialPlatform } from '../integrations/core/providerInterface.js';
import { WorkspaceRole } from '../types/auth.js';
import { decodeCursor, encodeCursor } from '../utils/pagination.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/problemDetails.js';
import { workspaceService } from './workspaceService.js';

export interface ListPostsFilter {
  limit?: number;
  cursor?: string;
  status?: string;
  platform?: string;
  search?: string;
}

export interface PaginatedPostsResult {
  data: PostRecord[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number;
}

export class PostService {
  async listPosts(
    workspaceId: string,
    filter: ListPostsFilter,
    accessToken?: string,
  ): Promise<PaginatedPostsResult> {
    const limit = Math.min(Math.max(filter.limit || 10, 1), 50);
    const statuses = filter.status
      ? filter.status
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      : undefined;
    const platforms = filter.platform
      ? filter.platform
          .split(',')
          .map((pl) => pl.trim().toLowerCase())
          .filter(Boolean)
      : undefined;
    const decoded = filter.cursor ? decodeCursor(filter.cursor) : null;

    const repo = getPostRepository();
    const { rows, totalCount } = await repo.listByWorkspace(
      workspaceId,
      {
        limit: limit + 1,
        cursorCreatedAt: decoded?.createdAt,
        cursorId: decoded?.id,
        statuses,
        platforms,
        search: filter.search,
      },
      accessToken,
    );

    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;

    let nextCursor: string | null = null;
    if (hasMore && sliced.length > 0) {
      const lastItem = sliced[sliced.length - 1];
      nextCursor = encodeCursor({
        id: lastItem.id,
        createdAt: lastItem.createdAt,
      });
    }

    return {
      data: sliced,
      nextCursor,
      hasMore,
      totalCount,
    };
  }

  async getPostById(
    postId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<PostRecord> {
    const repo = getPostRepository();
    const post = await repo.getById(postId, workspaceId, accessToken);
    if (!post) {
      throw new NotFoundError(`Post with ID '${postId}' not found in this workspace.`);
    }
    return post;
  }

  async createPost(
    workspaceId: string,
    authorId: string,
    data: {
      title?: string;
      content: string;
      status?: PostRecord['status'];
      scheduledAt?: string;
      targetPlatforms?: string[];
      platformOverrides?: Partial<Record<SocialPlatform, PostVariationRecord>>;
      tags?: string[];
      mediaIds?: string[];
    },
    options?: { accessToken?: string; actorRole?: WorkspaceRole },
  ): Promise<PostRecord> {
    const actorRole = options?.actorRole || 'editor';
    const accessToken = options?.accessToken;

    let initialStatus: PostRecord['status'] = data.status || 'DRAFT';
    if (
      actorRole === 'editor' &&
      (initialStatus === 'APPROVED' ||
        initialStatus === 'PUBLISHED' ||
        initialStatus === 'PUBLISHING')
    ) {
      throw new ForbiddenError(
        'Editors cannot create pre-approved, publishing, or published posts directly.',
      );
    }

    // Enforce workspace approval policy if direct scheduling attempted while requireApproval is enabled
    if (initialStatus === 'SCHEDULED') {
      const settings = await workspaceService.getSettings(workspaceId, accessToken);
      if (settings.requireApproval && actorRole === 'editor') {
        initialStatus = 'PENDING_APPROVAL';
      }
    }

    const derivedTitle =
      data.title && data.title.trim().length >= 3
        ? data.title.trim()
        : data.content.trim().slice(0, 72) || 'Untitled Draft';

    const repo = getPostRepository();
    return repo.create(
      {
        workspaceId,
        authorId,
        title: derivedTitle,
        content: data.content,
        status: initialStatus,
        scheduledAt: data.scheduledAt,
        targetPlatforms: data.targetPlatforms || ['youtube'],
        platformOverrides: data.platformOverrides,
        tags: data.tags || [],
        mediaIds: data.mediaIds || [],
      },
      accessToken,
    );
  }

  async updatePost(
    postId: string,
    workspaceId: string,
    data: Partial<Omit<PostRecord, 'id' | 'workspaceId' | 'authorId' | 'createdAt'>>,
    options?: { accessToken?: string; actorRole?: WorkspaceRole },
  ): Promise<PostRecord> {
    const accessToken = options?.accessToken;
    const actorRole = options?.actorRole || 'editor';
    const post = await this.getPostById(postId, workspaceId, accessToken);

    if (post.status === 'PUBLISHED' || post.status === 'PUBLISHING') {
      throw new BadRequestError(`Cannot modify a post in '${post.status}' status`);
    }

    if (
      actorRole === 'editor' &&
      (data.status === 'APPROVED' ||
        data.status === 'PUBLISHED' ||
        data.status === 'PUBLISHING' ||
        data.status === 'REJECTED')
    ) {
      throw new ForbiddenError(
        'Editors cannot approve, reject, or manually set publishing/published status.',
      );
    }

    let nextStatus = data.status;
    if (nextStatus === 'SCHEDULED' && actorRole === 'editor') {
      const settings = await workspaceService.getSettings(workspaceId, accessToken);
      if (settings.requireApproval) {
        nextStatus = 'PENDING_APPROVAL';
      }
    }

    const repo = getPostRepository();
    return repo.update(
      postId,
      workspaceId,
      {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.content !== undefined ? { content: data.content } : {}),
        ...(nextStatus !== undefined ? { status: nextStatus } : {}),
        ...(data.scheduledAt !== undefined ? { scheduledAt: data.scheduledAt } : {}),
        ...(data.targetPlatforms !== undefined ? { targetPlatforms: data.targetPlatforms } : {}),
        ...(data.platformOverrides !== undefined
          ? { platformOverrides: data.platformOverrides }
          : {}),
        ...(data.tags !== undefined ? { tags: data.tags } : {}),
        ...(data.mediaIds !== undefined ? { mediaIds: data.mediaIds } : {}),
      },
      accessToken,
    );
  }

  async deletePost(postId: string, workspaceId: string, accessToken?: string): Promise<void> {
    const repo = getPostRepository();
    const deleted = await repo.delete(postId, workspaceId, accessToken);
    if (!deleted) {
      throw new NotFoundError(`Post with ID '${postId}' not found.`);
    }
  }

  async approvePost(
    postId: string,
    workspaceId: string,
    approverId: string,
    accessToken?: string,
  ): Promise<PostRecord> {
    const post = await this.getPostById(postId, workspaceId, accessToken);
    if (post.status !== 'PENDING_APPROVAL') {
      throw new BadRequestError(
        `Cannot approve post with status '${post.status}'. Must be PENDING_APPROVAL.`,
      );
    }
    const repo = getPostRepository();
    return repo.update(
      postId,
      workspaceId,
      {
        status: post.scheduledAt ? 'SCHEDULED' : 'APPROVED',
        approvedBy: approverId,
        approvedAt: new Date().toISOString(),
      },
      accessToken,
    );
  }

  async rejectPost(
    postId: string,
    workspaceId: string,
    approverId: string,
    reason: string,
    accessToken?: string,
  ): Promise<PostRecord> {
    const post = await this.getPostById(postId, workspaceId, accessToken);
    if (post.status !== 'PENDING_APPROVAL') {
      throw new BadRequestError(
        `Cannot reject post with status '${post.status}'. Must be PENDING_APPROVAL.`,
      );
    }
    const repo = getPostRepository();
    return repo.update(
      postId,
      workspaceId,
      {
        status: 'REJECTED',
        rejectionReason: reason,
        approvedBy: approverId,
      },
      accessToken,
    );
  }
}

export const postService = new PostService();
