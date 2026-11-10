import { Request, Response, NextFunction } from 'express';
import { workspaceService } from '../services/workspaceService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';

export async function listWorkspaces(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const workspaces = await workspaceService.listUserWorkspaces(req.user.id);
    res.status(200).json({ data: workspaces });
  } catch (err) {
    next(err);
  }
}

export async function getWorkspace(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const workspace = await workspaceService.getWorkspaceById(id);
    res.status(200).json({ data: workspace });
  } catch (err) {
    next(err);
  }
}

export async function createWorkspace(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { name, slug } = req.body;
    const created = await workspaceService.createWorkspace(req.user.id, name, slug);
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

export async function listMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const members = await workspaceService.listMembers(id);
    res.status(200).json({ data: members });
  } catch (err) {
    next(err);
  }
}
