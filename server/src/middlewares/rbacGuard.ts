import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../utils/problemDetails.js';
import { WorkspaceRole } from '../types/auth.js';
import { workspaceService } from '../services/workspaceService.js';

export function requireRole(allowedRoles: WorkspaceRole[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      if (!user) {
        throw new UnauthorizedError('User authentication required before evaluating permissions');
      }

      // Extract workspace id/slug from header or route parameters
      const workspaceId =
        (req.headers['x-workspace-id'] as string) ||
        req.params.workspaceId ||
        req.params.id ||
        (req.query.workspaceId as string);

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
        workspaceId,
        role: member.role,
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}
