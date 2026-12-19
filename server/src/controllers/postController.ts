import { Request, Response, NextFunction } from 'express';
import { postService } from '../services/postService.js';
import { bulkScheduleService } from '../services/bulkScheduleService.js';
import { PLATFORM_CAPABILITY_MATRIX } from '../integrations/core/providerInterface.js';
import { publishingEngine } from '../scheduler/publishingEngine.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function listPosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { limit, cursor, status, platform, search } = req.query;

    const result = await postService.listPosts(
      workspaceId,
      {
        limit: limit ? parseInt(limit as string, 10) : undefined,
        cursor: cursor as string,
        status: status as string,
        platform: platform as string,
        search: search as string,
      },
      req.accessToken,
    );

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    const post = await postService.getPostById(id, workspaceId, req.accessToken);
    res.status(200).json({ data: post });
  } catch (err) {
    next(err);
  }
}

export async function createPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);

    const post = await postService.createPost(workspaceId, req.user.id, req.body, {
      accessToken: req.accessToken,
      actorRole: req.workspace?.role,
    });
    res.status(201).json({ data: post });
  } catch (err) {
    next(err);
  }
}

export async function updatePost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    const updated = await postService.updatePost(id, workspaceId, req.body, {
      accessToken: req.accessToken,
      actorRole: req.workspace?.role,
    });
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deletePost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    await postService.deletePost(id, workspaceId, req.accessToken);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function approvePost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    const approved = await postService.approvePost(id, workspaceId, req.user.id, req.accessToken);
    res.status(200).json({ data: approved });
  } catch (err) {
    next(err);
  }
}

export async function rejectPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    const { reason } = req.body;
    const rejected = await postService.rejectPost(
      id,
      workspaceId,
      req.user.id,
      reason || 'Rejected by reviewer',
      req.accessToken,
    );
    res.status(200).json({ data: rejected });
  } catch (err) {
    next(err);
  }
}

export async function publishNow(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const { id } = req.params;
    const result = await publishingEngine.publishNow(
      workspaceId,
      id,
      req.user.id,
      req.workspace?.role,
    );
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export function getCapabilityMatrix(_req: Request, res: Response): void {
  res.status(200).json({ data: PLATFORM_CAPABILITY_MATRIX });
}

export async function bulkImportPosts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const result = await bulkScheduleService.bulkImportCsv(
      workspaceId,
      req.user.id,
      req.body.csv,
      {
        accessToken: req.accessToken,
        actorRole: req.workspace?.role,
      },
    );
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function getAutoSlots(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const slots = await bulkScheduleService.computeAutoSlots(
      workspaceId,
      req.body,
      req.accessToken,
    );
    res.status(200).json({ data: slots });
  } catch (err) {
    next(err);
  }
}
