import { Request, Response, NextFunction } from 'express';
import { mediaService } from '../services/mediaService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function createUploadUrl(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { folderId, fileName, mimeType, fileSizeBytes } = req.body;

    const result = await mediaService.getUploadUrl({
      workspaceId,
      folderId,
      fileName,
      mimeType,
      fileSizeBytes,
    });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function confirmUpload(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    const { folderId, storagePath, fileName, mimeType, fileSizeBytes } = req.body;

    const record = await mediaService.confirmUpload({
      workspaceId,
      folderId,
      storagePath,
      fileName,
      mimeType,
      fileSizeBytes,
      uploaderId: req.user.id,
      accessToken: req.accessToken,
    });

    res.status(201).json({ data: record });
  } catch (err) {
    next(err);
  }
}

export async function listMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const media = await mediaService.listMedia(workspaceId, req.accessToken);
    res.status(200).json({ data: media });
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user || !req.workspace) throw new UnauthorizedError();
    const workspaceId = getWorkspaceId(req);
    await mediaService.deleteMedia({
      mediaId: req.params.id,
      workspaceId,
      actorId: req.user.id,
      actorRole: req.workspace.role,
      accessToken: req.accessToken,
    });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
