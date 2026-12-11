import { Request, Response, NextFunction } from 'express';
import { workspaceService } from '../services/workspaceService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function listWorkspaces(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaces = await workspaceService.listUserWorkspaces(req.user.id, req.accessToken);
    res.status(200).json({ data: workspaces });
  } catch (err) {
    next(err);
  }
}

export async function getWorkspace(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const workspace = await workspaceService.getWorkspaceById(id, req.accessToken);
    res.status(200).json({ data: workspace });
  } catch (err) {
    next(err);
  }
}

export async function createWorkspace(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { name, slug, timezone } = req.body;
    const created = await workspaceService.createWorkspace(
      req.user.id,
      name,
      slug,
      timezone,
      req.accessToken,
    );
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateWorkspace(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const updated = await workspaceService.updateWorkspace(id, req.body, req.accessToken);
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function listMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const members = await workspaceService.listMembers(id, req.accessToken);
    res.status(200).json({ data: members });
  } catch (err) {
    next(err);
  }
}

export async function updateMemberRole(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const { memberId } = req.params;
    const { role } = req.body;
    const updated = await workspaceService.updateMemberRole(
      id,
      memberId,
      role,
      req.workspace?.role || 'viewer',
      req.accessToken,
    );
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function removeMember(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const { memberId } = req.params;
    await workspaceService.removeMember(
      id,
      memberId,
      req.workspace?.role || 'viewer',
      req.accessToken,
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function getWorkspaceSettings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const settings = await workspaceService.getSettings(id, req.accessToken);
    res.status(200).json({ data: settings });
  } catch (err) {
    next(err);
  }
}

export async function updateWorkspaceSettings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const updated = await workspaceService.updateSettings(
      id,
      req.body,
      req.user?.id,
      req.accessToken,
    );
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function listWorkspaceActivity(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const logs = await workspaceService.listActivityLogs(id, limit, req.accessToken);
    res.status(200).json({ data: logs });
  } catch (err) {
    next(err);
  }
}

export async function getAdminOverview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const overview = await workspaceService.getAdminOverview(id, req.accessToken);
    res.status(200).json({ data: overview });
  } catch (err) {
    next(err);
  }
}

export async function approveAccessRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || !req.workspace) throw new UnauthorizedError();
    const id = getWorkspaceId(req);
    const { requestId, userId, email, role, permissions } = req.body;
    const member = await workspaceService.approveAccessRequest({
      workspaceId: id,
      actorId: req.user.id,
      actorRole: req.workspace.role,
      requestId,
      userId,
      email,
      role,
      permissions,
      accessToken: req.accessToken,
    });
    res.status(200).json({ data: member });
  } catch (err) {
    next(err);
  }
}

export async function rejectAccessRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || !req.workspace) throw new UnauthorizedError();
    const id = getWorkspaceId(req);
    const { requestId, userId, reason } = req.body;
    await workspaceService.rejectAccessRequest({
      workspaceId: id,
      actorId: req.user.id,
      actorRole: req.workspace.role,
      requestId,
      userId,
      reason,
      accessToken: req.accessToken,
    });
    res.status(200).json({ message: 'Access request rejected or revoked' });
  } catch (err) {
    next(err);
  }
}

export async function updateMemberPermissions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || !req.workspace) throw new UnauthorizedError();
    const id = getWorkspaceId(req);
    const { memberId } = req.params;
    const { role, permissions } = req.body;
    const updated = await workspaceService.updateMemberPermissions({
      workspaceId: id,
      memberId,
      actorId: req.user.id,
      actorRole: req.workspace.role,
      role,
      permissions: permissions || {},
      accessToken: req.accessToken,
    });
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminPolicy(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = getWorkspaceId(req);
    const { requireMemberApproval, approvedEmailAllowlist } = req.body;
    const updated = await workspaceService.updateSettings(
      id,
      { requireMemberApproval, approvedEmailAllowlist },
      req.user?.id,
      req.accessToken,
    );
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}
