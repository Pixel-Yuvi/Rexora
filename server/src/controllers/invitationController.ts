import { Request, Response, NextFunction } from 'express';
import { invitationService } from '../services/invitationService.js';
import { UnauthorizedError, ForbiddenError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function createInvitation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { workspaceId, email, role } = req.body;

    if (req.workspace && req.workspace.workspaceId !== workspaceId) {
      throw new ForbiddenError(
        'Workspace identifier mismatch between authorization context and invitation body',
      );
    }

    const result = await invitationService.createInvitation({
      workspaceId,
      invitedBy: req.user.id,
      actorRole: req.workspace?.role,
      email,
      role,
      accessToken: req.accessToken,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.length <= 2 ? local[0] || '*' : `${local[0]}***${local[local.length - 1]}`;
  return `${visible}@${domain}`;
}

export async function verifyInvitation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.query.token as string;
    const invitation = await invitationService.verifyInvitation(token);
    res.status(200).json({
      data: {
        id: invitation.id,
        workspaceId: invitation.workspaceId,
        emailMasked: maskEmail(invitation.email),
        role: invitation.role,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function acceptInvitation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { token } = req.body;
    const result = await invitationService.acceptInvitation(
      token,
      req.user.id,
      req.user.email,
      req.accessToken,
    );
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function revokeInvitation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    const workspaceId = getWorkspaceId(req);
    await invitationService.revokeInvitation(id, workspaceId, req.accessToken);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
