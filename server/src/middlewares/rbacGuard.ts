import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/problemDetails.js';
import { AutomationCapability, WorkspaceRole, resolveMemberPermissions } from '../types/auth.js';
import { workspaceService } from '../services/workspaceService.js';
import { db } from '../database/repository.js';
import { resolveOwnedEntityWorkspaceId } from '../database/persistentRepositories.js';
import { isSupabaseConfigured } from '../config/env.js';

/** Entity types that own a workspace_id used for tenant scoping. */
type OwnedEntityType =
  | 'post'
  | 'socialAccount'
  | 'invitation'
  | 'chatChannel'
  | 'media'
  | 'creativeProject';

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

interface OwnedEntityRule {
  entity: OwnedEntityType;
  label: string;
  idParam: 'id' | 'postId' | 'channelId';
  matches: (req: Request) => boolean;
}

/** Route rules that resolve an owned entity's workspace from its stored record. */
const OWNED_ENTITY_RULES: OwnedEntityRule[] = [
  {
    entity: 'post',
    label: 'post',
    idParam: 'id',
    matches: (req) =>
      (req.baseUrl.endsWith('/posts') ||
        req.baseUrl.includes('/posts/') ||
        req.path.includes('/posts/')) &&
      Boolean(req.params.id || req.params.postId),
  },
  {
    entity: 'socialAccount',
    label: 'social account',
    idParam: 'id',
    matches: (req) => req.path.includes('/social/accounts/') && Boolean(req.params.id),
  },
  {
    entity: 'invitation',
    label: 'invitation',
    idParam: 'id',
    matches: (req) =>
      (req.baseUrl.endsWith('/invitations') || req.baseUrl.includes('/invitations/')) &&
      Boolean(req.params.id),
  },
  {
    entity: 'chatChannel',
    label: 'channel',
    idParam: 'channelId',
    matches: (req) => req.path.includes('/chat/channels/') && Boolean(req.params.channelId),
  },
  {
    entity: 'media',
    label: 'media asset',
    idParam: 'id',
    matches: (req) =>
      (req.baseUrl.endsWith('/media') ||
        req.baseUrl.includes('/media/') ||
        req.path.includes('/media/')) &&
      Boolean(req.params.id),
  },
  {
    entity: 'creativeProject',
    label: 'creative project',
    idParam: 'id',
    matches: (req) =>
      (req.baseUrl.endsWith('/creative') ||
        req.baseUrl.includes('/creative/') ||
        req.path.includes('/creative/projects/')) &&
      Boolean(req.params.id),
  },
];

/** Resolve the owning workspace for the first matching owned-entity route rule. */
async function resolveOwnedEntityWorkspace(
  req: Request,
  headerWs: string | undefined,
): Promise<string | undefined> {
  for (const rule of OWNED_ENTITY_RULES) {
    if (!rule.matches(req)) continue;
    const entityId = req.params[rule.idParam] as string | undefined;
    if (!entityId) continue;
    const ownerWsId = await resolveOwnedEntityWorkspaceId(
      rule.entity,
      entityId,
      req.accessToken,
    );
    if (!ownerWsId) {
      throw new NotFoundError(`${rule.label} with ID '${entityId}' was not found.`);
    }
    rejectWorkspaceHeaderMismatch(headerWs, ownerWsId, rule.label);
    return ownerWsId;
  }
  return undefined;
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
      // 2. Owned-entity routes (posts, social accounts, invitations, chat channels,
      //    media assets, creative projects): scope by the entity's owning workspace
      else {
        workspaceId = await resolveOwnedEntityWorkspace(req, headerWs);
      }
      // 3. Explicit route param workspaceId
      if (!workspaceId && req.params.workspaceId) {
        workspaceId = req.params.workspaceId;
      }
      // 4. Payload body workspaceId
      else if (!workspaceId && req.body && typeof req.body.workspaceId === 'string') {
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
      else if (!workspaceId && headerWs) {
        workspaceId = headerWs;
      } else if (!workspaceId && req.query.workspaceId) {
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
