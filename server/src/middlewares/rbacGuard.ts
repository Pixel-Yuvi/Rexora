import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/problemDetails.js';
import { AutomationCapability, WorkspaceRole, resolveMemberPermissions } from '../types/auth.js';
import { workspaceService } from '../services/workspaceService.js';
import { db } from '../database/repository.js';
import { resolveOwnedEntityWorkspaceId } from '../database/persistentRepositories.js';
import { isSupabaseConfigured } from '../config/env.js';

/**
 * Reject a client-supplied X-Workspace-ID header that disagrees with the
 * workspace resolved from the owned object. Workspace context must be derived
 * from the object, never trusted from a header.
 */
function rejectWorkspaceHeaderMismatch(
  headerWs: string | undefined,
  workspaceId: string,
  entity: string,
): void {
  if (headerWs && headerWs !== workspaceId) {
    throw new ForbiddenError(
      `Header X-Workspace-ID does not match the ${entity}'s owning workspace`,
    );
  }
}

export function requireRole(allowedRoles: WorkspaceRole[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      if (!user) {
        throw new UnauthorizedError('User authentication required before evaluating permissions');
      }

      let workspaceId: string | undefined;
      const headerWs = req.headers['x-workspace-id'] as string | undefined;

      // 1. If accessing a workspace route with :id, the route param is the target workspace
      if (
        (req.baseUrl.endsWith('/workspaces') || req.baseUrl.includes('/workspaces/')) &&
        req.params.id
      ) {
        workspaceId = req.params.id;
      }
      // 2. If accessing a post route or nested post route (:id or :postId), resolve post's owning workspace from Postgres/repository
      else if (
        (req.baseUrl.endsWith('/posts') ||
          req.baseUrl.includes('/posts/') ||
          req.path.includes('/posts/')) &&
        (req.params.id || req.params.postId)
      ) {
        const targetPostId = req.params.id || req.params.postId;
        const postWsId = await resolveOwnedEntityWorkspaceId('post', targetPostId, req.accessToken);
        if (!postWsId) {
          throw new NotFoundError(`Post with ID '${targetPostId}' was not found.`);
        }
        workspaceId = postWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'post');
      }
      // 3. SEC-04: Scope social account mutations by the social account's owning workspace
      else if (req.path.includes('/social/accounts/') && req.params.id) {
        const accountWsId = await resolveOwnedEntityWorkspaceId(
          'socialAccount',
          req.params.id,
          req.accessToken,
        );
        if (!accountWsId) {
          throw new NotFoundError(`Social account with ID '${req.params.id}' was not found.`);
        }
        workspaceId = accountWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'social account');
      }
      // 4. SEC-07: Scope invitation revocation by the invitation's owning workspace
      else if (
        (req.baseUrl.endsWith('/invitations') || req.baseUrl.includes('/invitations/')) &&
        req.params.id
      ) {
        const inviteWsId = await resolveOwnedEntityWorkspaceId(
          'invitation',
          req.params.id,
          req.accessToken,
        );
        if (!inviteWsId) {
          throw new NotFoundError(`Invitation with ID '${req.params.id}' was not found.`);
        }
        workspaceId = inviteWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'invitation');
      }
      // 5. Scope chat channel routes by the channel's owning workspace
      else if (req.path.includes('/chat/channels/') && req.params.channelId) {
        const channelWsId = await resolveOwnedEntityWorkspaceId(
          'chatChannel',
          req.params.channelId,
          req.accessToken,
        );
        if (!channelWsId) {
          throw new NotFoundError(`Channel '${req.params.channelId}' was not found.`);
        }
        workspaceId = channelWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'channel');
      }
      // 5b. Scope media asset item routes by the asset's owning workspace
      else if (
        (req.baseUrl.endsWith('/media') ||
          req.baseUrl.includes('/media/') ||
          req.path.includes('/media/')) &&
        req.params.id
      ) {
        const mediaWsId = await resolveOwnedEntityWorkspaceId(
          'media',
          req.params.id,
          req.accessToken,
        );
        if (!mediaWsId) {
          throw new NotFoundError(`Media asset with ID '${req.params.id}' was not found.`);
        }
        workspaceId = mediaWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'media asset');
      }
      // 5c. Scope creative project item routes by the project's owning workspace
      else if (
        (req.baseUrl.endsWith('/creative') ||
          req.baseUrl.includes('/creative/') ||
          req.path.includes('/creative/projects/')) &&
        req.params.id
      ) {
        const projectWsId = await resolveOwnedEntityWorkspaceId(
          'creativeProject',
          req.params.id,
          req.accessToken,
        );
        if (!projectWsId) {
          throw new NotFoundError(`Creative project with ID '${req.params.id}' was not found.`);
        }
        workspaceId = projectWsId;
        rejectWorkspaceHeaderMismatch(headerWs, workspaceId, 'creative project');
      }
      // 6. Explicit route param workspaceId
      else if (req.params.workspaceId) {
        workspaceId = req.params.workspaceId;
      }
      // 7. Payload body workspaceId
      else if (req.body && typeof req.body.workspaceId === 'string') {
        workspaceId = req.body.workspaceId;
        if (headerWs && headerWs !== workspaceId) {
          throw new ForbiddenError(
            'Workspace identifier mismatch between request header and payload body',
          );
        }
      }
      // Header or query parameter (multi-workspace selection; membership is
      // verified below via getMemberRole, so a header can never grant access to
      // a workspace the user is not a member of).
      else if (headerWs) {
        workspaceId = headerWs;
      } else if (req.query.workspaceId) {
        workspaceId = req.query.workspaceId as string;
      }

      if (!workspaceId) {
        throw new ForbiddenError('Workspace identifier is required to enforce access control');
      }

      // Query membership from persistent repository/service (Postgres when configured)
      const member = await workspaceService.getMemberRole(workspaceId, user.id, req.accessToken);

      if (!member) {
        if (!isSupabaseConfigured()) {
          const pendingReq = db.accessRequests.find(
            (r) => r.workspaceId === workspaceId && r.userId === user.id && r.status === 'pending',
          );
          if (pendingReq) {
            throw new ForbiddenError(
              'Your company access request is awaiting Owner/Admin verification',
            );
          }
        }
        throw new ForbiddenError('You are not a registered member of this workspace');
      }

      if (member.status === 'pending') {
        throw new ForbiddenError(
          'Your company access request is awaiting Owner/Admin verification',
        );
      }
      if (member.status === 'rejected') {
        throw new ForbiddenError(
          'Your workspace access request was rejected or revoked by an administrator',
        );
      }

      if (!allowedRoles.includes(member.role)) {
        throw new ForbiddenError(
          `Insufficient permissions. Action requires one of: [${allowedRoles.join(', ')}], but your role is '${member.role}'`,
        );
      }

      req.workspace = {
        workspaceId: member.workspaceId,
        role: member.role,
        permissions: resolveMemberPermissions(member.role, member.permissions),
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireCapability(capability: AutomationCapability) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const ws = req.workspace;
    if (!ws) {
      return next(new ForbiddenError('Workspace authorization context is missing'));
    }
    if (ws.role === 'owner') {
      return next();
    }
    const perms = resolveMemberPermissions(ws.role, ws.permissions);
    if (!perms[capability]) {
      return next(
        new ForbiddenError(
          `Missing required automation capability '${capability}' granted by Workspace Owner/Admin`,
        ),
      );
    }
    next();
  };
}
