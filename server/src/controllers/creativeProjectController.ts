import { Request, Response, NextFunction } from 'express';
import { getCreativeProjectRepository } from '../database/persistentRepositories.js';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function listCreativeProjects(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const items = await getCreativeProjectRepository().listByWorkspace(
      workspaceId,
      req.accessToken,
    );
    res.status(200).json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function saveCreativeProject(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const { id, title, mode, projectState, lastExportMediaId } = req.body;
    const saved = await getCreativeProjectRepository().upsert(
      {
        id,
        workspaceId,
        authorId: req.user.id,
        title,
        mode,
        projectState,
        lastExportMediaId,
      },
      req.accessToken,
    );
    res.status(200).json({ data: saved });
  } catch (err) {
    next(err);
  }
}

export async function deleteCreativeProject(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || !req.workspace) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const repo = getCreativeProjectRepository();
    const existing = await repo.getById(req.params.id, workspaceId, req.accessToken);
    if (!existing) {
      throw new NotFoundError(`Creative project '${req.params.id}' not found in workspace.`);
    }
    if (
      req.workspace.role !== 'owner' &&
      req.workspace.role !== 'admin' &&
      existing.authorId !== req.user.id
    ) {
      throw new ForbiddenError(
        'Only Workspace Owners, Admins, or the project author may delete this project.',
      );
    }
    const deleted = await repo.delete(req.params.id, workspaceId, req.accessToken);
    if (!deleted) {
      throw new NotFoundError(`Creative project '${req.params.id}' not found in workspace.`);
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
