import crypto from 'crypto';
import { db, CommentRecord } from '../database/repository.js';
import { realtimeService } from './realtimeService.js';
import { NotFoundError, ForbiddenError } from '../utils/problemDetails.js';
import { WorkspaceRole } from '../types/auth.js';

export class CommentService {
  public async listComments(workspaceId: string, postId: string): Promise<CommentRecord[]> {
    const post = db.posts.find((p) => p.id === postId && p.workspaceId === workspaceId);
    if (!post) {
      throw new NotFoundError(`Post ${postId} not found in workspace.`);
    }

    return db.comments
      .filter((c) => c.postId === postId && c.workspaceId === workspaceId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  public async createComment(params: {
    workspaceId: string;
    postId: string;
    authorId: string;
    authorName?: string;
    authorAvatar?: string;
    content: string;
    parentId?: string;
  }): Promise<CommentRecord> {
    const post = db.posts.find(
      (p) => p.id === params.postId && p.workspaceId === params.workspaceId,
    );
    if (!post) {
      throw new NotFoundError(`Post ${params.postId} not found in workspace.`);
    }

    const comment: CommentRecord = {
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      postId: params.postId,
      authorId: params.authorId,
      authorName: params.authorName || 'Teammate',
      authorAvatar: params.authorAvatar || '',
      content: params.content,
      parentId: params.parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.comments.push(comment);

    // Broadcast Realtime Event
    const postChannel = realtimeService.getPostChannel(params.postId);
    await realtimeService.broadcast(postChannel, 'comment:created', {
      comment,
      postId: params.postId,
    });

    const wsChannel = realtimeService.getWorkspaceChannel(params.workspaceId);
    await realtimeService.broadcast(wsChannel, 'comment:new', {
      postId: params.postId,
      authorName: comment.authorName,
      commentId: comment.id,
    });

    return comment;
  }

  public async deleteComment(params: {
    workspaceId: string;
    postId: string;
    commentId: string;
    userId: string;
    userRole: WorkspaceRole;
  }): Promise<void> {
    const commentIndex = db.comments.findIndex(
      (c) =>
        c.id === params.commentId &&
        c.postId === params.postId &&
        c.workspaceId === params.workspaceId,
    );

    if (commentIndex < 0) {
      throw new NotFoundError(`Comment ${params.commentId} not found.`);
    }

    const comment = db.comments[commentIndex];
    const canDelete =
      params.userRole === 'owner' ||
      params.userRole === 'admin' ||
      comment.authorId === params.userId;

    if (!canDelete) {
      throw new ForbiddenError(
        'You can only delete your own comments unless you are a workspace admin or owner.',
      );
    }

    db.comments.splice(commentIndex, 1);

    // Broadcast deletion
    const postChannel = realtimeService.getPostChannel(params.postId);
    await realtimeService.broadcast(postChannel, 'comment:deleted', {
      commentId: params.commentId,
      postId: params.postId,
    });
  }
}

export const commentService = new CommentService();
