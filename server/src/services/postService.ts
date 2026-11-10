import { db, PostRecord } from '../database/repository.js';
import { decodeCursor, encodeCursor } from '../utils/pagination.js';
import { NotFoundError, BadRequestError } from '../utils/problemDetails.js';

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
  async listPosts(workspaceId: string, filter: ListPostsFilter): Promise<PaginatedPostsResult> {
    const limit = Math.min(Math.max(filter.limit || 10, 1), 50);

    let matching = db.posts.filter((p) => p.workspaceId === workspaceId);

    // Apply filters
    if (filter.status) {
      const statuses = filter.status.split(',').map((s) => s.trim().toUpperCase());
      matching = matching.filter((p) => statuses.includes(p.status));
    }

    if (filter.platform) {
      const platforms = filter.platform.split(',').map((pl) => pl.trim().toLowerCase());
      matching = matching.filter((p) => p.targetPlatforms.some((tp) => platforms.includes(tp.toLowerCase())));
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      matching = matching.filter(
        (p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q)
      );
    }

    // Sort descending by createdAt, then id
    matching.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const totalCount = matching.length;

    // Apply Keyset / Cursor Pagination
    let startIndex = 0;
    if (filter.cursor) {
      const decoded = decodeCursor(filter.cursor);
      if (decoded) {
        const foundIndex = matching.findIndex((p) => p.id === decoded.id);
        if (foundIndex !== -1) {
          startIndex = foundIndex + 1;
        }
      }
    }

    const sliced = matching.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < totalCount;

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

  async getPostById(postId: string, workspaceId: string): Promise<PostRecord> {
    const post = db.posts.find((p) => p.id === postId && p.workspaceId === workspaceId);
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
      tags?: string[];
      mediaIds?: string[];
    }
  ): Promise<PostRecord> {
    const newPost: PostRecord = {
      id: crypto.randomUUID(),
      workspaceId,
      authorId,
      title: data.title || 'Untitled Post',
      content: data.content,
      status: data.status || 'DRAFT',
      scheduledAt: data.scheduledAt,
      targetPlatforms: data.targetPlatforms || ['youtube'],
      tags: data.tags || [],
      mediaIds: data.mediaIds || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.posts.unshift(newPost);
    return newPost;
  }

  async updatePost(
    postId: string,
    workspaceId: string,
    data: Partial<Omit<PostRecord, 'id' | 'workspaceId' | 'authorId' | 'createdAt'>>
  ): Promise<PostRecord> {
    const post = await this.getPostById(postId, workspaceId);

    if (post.status === 'PUBLISHED') {
      throw new BadRequestError('Cannot modify a post that has already been published');
    }

    Object.assign(post, data, { updatedAt: new Date().toISOString() });
    return post;
  }

  async deletePost(postId: string, workspaceId: string): Promise<void> {
    const index = db.posts.findIndex((p) => p.id === postId && p.workspaceId === workspaceId);
    if (index === -1) {
      throw new NotFoundError(`Post with ID '${postId}' not found.`);
    }
    db.posts.splice(index, 1);
  }

  async approvePost(postId: string, workspaceId: string, approverId: string): Promise<PostRecord> {
    const post = await this.getPostById(postId, workspaceId);
    if (post.status !== 'PENDING_APPROVAL') {
      throw new BadRequestError(`Cannot approve post with status '${post.status}'. Must be PENDING_APPROVAL.`);
    }
    post.status = post.scheduledAt ? 'SCHEDULED' : 'APPROVED';
    post.approvedBy = approverId;
    post.approvedAt = new Date().toISOString();
    post.updatedAt = new Date().toISOString();
    return post;
  }

  async rejectPost(postId: string, workspaceId: string, approverId: string, reason: string): Promise<PostRecord> {
    const post = await this.getPostById(postId, workspaceId);
    if (post.status !== 'PENDING_APPROVAL') {
      throw new BadRequestError(`Cannot reject post with status '${post.status}'. Must be PENDING_APPROVAL.`);
    }
    post.status = 'REJECTED';
    post.rejectionReason = reason;
    post.approvedBy = approverId;
    post.updatedAt = new Date().toISOString();
    return post;
  }
}

export const postService = new PostService();
