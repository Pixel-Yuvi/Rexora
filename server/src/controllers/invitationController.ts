import { Request, Response, NextFunction } from 'express';
import { invitationService } from '../services/invitationService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';

export async function createInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { workspaceId, email, role } = req.body;

    const result = await invitationService.createInvitation({
      workspaceId,
      invitedBy: req.user.id,
      email,
      role,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.query.token as string;
    const invitation = await invitationService.verifyInvitation(token);
    res.status(200).json({ data: invitation });
  } catch (err) {
    next(err);
  }
}

export async function acceptInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { token } = req.body;
    const result = await invitationService.acceptInvitation(token, req.user.id);
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function revokeInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const workspaceId = (req.headers['x-workspace-id'] as string) || (req.query.workspaceId as string);
    await invitationService.revokeInvitation(id, workspaceId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
