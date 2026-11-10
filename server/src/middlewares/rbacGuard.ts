import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/problemDetails.js';
import { WorkspaceRole } from '../types/auth.js';
import { workspaceService } from '../services/workspaceService.js';
import { db } from '../database/repository.js';

export function requireRole(allowedRoles: WorkspaceRole[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      if (!user) {
        throw new UnauthorizedError('User authentication required before evaluating permissions');
      }

      let workspaceId: string | undefined;

      // 1. If accessing a workspace route with :id, the route param is the target workspace
      if ((req.baseUrl.endsWith('/workspaces') || req.baseUrl.includes('/workspaces/')) && req.params.id) {
        workspaceId = req.params.id;
      }
      // 2. If accessing a post route with :id, resolve the post's owning workspace
      else if ((req.baseUrl.endsWith('/posts') || req.baseUrl.includes('/posts/')) && req.params.id) {
        const post = db.posts.find((p) => p.id === req.params.id);
        if (!post) {
          throw new NotFoundError(`Post with ID '${req.params.id}' was not found.`);
        }
        workspaceId = post.workspaceId;

        // If client also supplied header, verify they match
        const headerWs = req.headers['x-workspace-id'] as string;
        if (headerWs && headerWs !== workspaceId) {
          throw new ForbiddenError('Header X-Workspace-ID does not match the post\'s owning workspace');
        }
      }
      // 3. If explicit route param workspaceId
      else if (req.params.workspaceId) {
        workspaceId = req.params.workspaceId;
      }
      // 4. If payload body contains workspaceId (e.g. creating invitations, creating workspaces)
      else if (req.body && typeof req.body.workspaceId === 'string') {
        workspaceId = req.body.workspaceId;
        const headerWs = req.headers['x-workspace-id'] as string;
        if (headerWs && headerWs !== workspaceId) {
          throw new ForbiddenError('Workspace identifier mismatch between request header and payload body');
        }
      }
      // 5. Header or query parameter
      else if (req.headers['x-workspace-id']) {
        workspaceId = req.headers['x-workspace-id'] as string;
      } else if (req.query.workspaceId) {
        workspaceId = req.query.workspaceId as string;
      }

      if (!workspaceId) {
        throw new ForbiddenError('Workspace identifier is required to enforce access control');
      }

      // Query membership from repository/service
      const member = await workspaceService.getMemberRole(workspaceId, user.id);

      if (!member) {
        throw new ForbiddenError('You are not a registered member of this workspace');
      }

      if (!allowedRoles.includes(member.role)) {
        throw new ForbiddenError(
          `Insufficient permissions. Action requires one of: [${allowedRoles.join(', ')}], but your role is '${member.role}'`
        );
      }

      req.workspace = {
        workspaceId: member.workspaceId,
        role: member.role,
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}
