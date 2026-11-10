import { Request, Response, NextFunction } from 'express';
import { mediaService } from '../services/mediaService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';

export async function createUploadUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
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

export async function confirmUpload(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const { folderId, storagePath, fileName, mimeType, fileSizeBytes } = req.body;

    const record = await mediaService.confirmUpload({
      workspaceId,
      folderId,
      storagePath,
      fileName,
      mimeType,
      fileSizeBytes,
      uploaderId: req.user.id,
    });

    res.status(201).json({ data: record });
  } catch (err) {
    next(err);
  }
}

export async function listMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const media = await mediaService.listMedia(workspaceId);
    res.status(200).json({ data: media });
  } catch (err) {
    next(err);
  }
}
