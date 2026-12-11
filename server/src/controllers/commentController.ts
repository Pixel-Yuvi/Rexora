import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { commentService } from '../services/commentService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId, getWorkspaceRole } from '../utils/workspaceHelper.js';
import { uuidString } from '../utils/uuidSchema.js';

export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(2000, 'Comment exceeds 2,000 characters'),
  parentId: uuidString().optional(),
});

export class CommentController {
  public async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const { postId } = req.params;
      const comments = await commentService.listComments(workspaceId, postId);
      res.json({ data: comments });
    } catch (err) {
      next(err);
    }
  }

  public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const { postId } = req.params;
      const { content, parentId } = createCommentSchema.parse(req.body);

      const comment = await commentService.createComment({
        workspaceId,
        postId,
        authorId: req.user.id,
        authorName: req.user.email.split('@')[0],
        content,
        parentId,
      });

      res.status(201).json({ data: comment });
    } catch (err) {
      next(err);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const { postId, commentId } = req.params;

      await commentService.deleteComment({
        workspaceId,
        postId,
        commentId,
        userId: req.user.id,
        userRole: getWorkspaceRole(req),
      });

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

export const commentController = new CommentController();
