import { WorkspaceInvitationRecord } from '../database/repository.js';
import { getInvitationRepository } from '../database/persistentRepositories.js';
import { WorkspaceRole } from '../types/auth.js';
import { generateSecureToken, hashToken } from '../utils/crypto.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/problemDetails.js';

export interface CreateInvitationResult {
  invitation: WorkspaceInvitationRecord;
  inviteToken: string;
  inviteUrl: string;
}

export class InvitationService {
  async createInvitation(params: {
    workspaceId: string;
    invitedBy: string;
    actorRole?: WorkspaceRole;
    email: string;
    role: WorkspaceRole;
    accessToken?: string;
  }): Promise<CreateInvitationResult> {
    if (params.role === 'owner') {
      throw new ForbiddenError('Cannot create invitations with the owner role.');
    }
    if (params.role === 'admin' && params.actorRole && params.actorRole !== 'owner') {
      throw new ForbiddenError('Only the Workspace Owner can invite members with the admin role.');
    }

    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

    const repo = getInvitationRepository();
    const record = await repo.create(
      {
        workspaceId: params.workspaceId,
        invitedBy: params.invitedBy,
        email: params.email.trim().toLowerCase(),
        role: params.role,
        tokenHash,
        expiresAt,
      },
      params.accessToken,
    );

    return {
      invitation: record,
      inviteToken: rawToken,
      inviteUrl: `https://rexora.io/auth/invitations/accept?token=${rawToken}`,
    };
  }

  async verifyInvitation(rawToken: string): Promise<WorkspaceInvitationRecord> {
    if (!rawToken || !rawToken.trim()) {
      throw new NotFoundError('Invalid invitation token or invite no longer exists');
    }
    const tokenHash = hashToken(rawToken.trim());
    const repo = getInvitationRepository();
    const invitation = await repo.findByTokenHash(tokenHash);

    if (!invitation) {
      throw new NotFoundError('Invalid invitation token or invite no longer exists');
    }

    if (invitation.revokedAt) {
      throw new BadRequestError('This invitation has been revoked by an administrator');
    }

    if (invitation.acceptedAt) {
      throw new BadRequestError('This invitation has already been accepted');
    }

    if (new Date(invitation.expiresAt) < new Date()) {
      throw new BadRequestError('This invitation link has expired (valid for 7 days)');
    }

    return invitation;
  }

  async acceptInvitation(
    rawToken: string,
    userId: string,
    userEmail?: string,
    accessToken?: string,
  ): Promise<{ workspaceId: string; role: WorkspaceRole }> {
    const invitation = await this.verifyInvitation(rawToken);

    // SEC-05: Strict non-empty verified email match required
    const normalizedUserEmail = (userEmail || '').trim().toLowerCase();
    if (!normalizedUserEmail || invitation.email.trim().toLowerCase() !== normalizedUserEmail) {
      throw new ForbiddenError('Invitation email does not match your authenticated account');
    }

    const repo = getInvitationRepository();
    return repo.acceptAtomic(
      {
        invitationId: invitation.id,
        tokenHash: invitation.tokenHash,
        workspaceId: invitation.workspaceId,
        userId,
        userEmail: normalizedUserEmail,
        role: invitation.role,
        invitedBy: invitation.invitedBy,
      },
      accessToken,
    );
  }

  async revokeInvitation(
    invitationId: string,
    workspaceId: string,
    accessToken?: string,
  ): Promise<void> {
    const repo = getInvitationRepository();
    await repo.revoke(invitationId, workspaceId, accessToken);
  }

  async listPending(
    workspaceId: string,
    accessToken?: string,
  ): Promise<WorkspaceInvitationRecord[]> {
    const repo = getInvitationRepository();
    return repo.listPending(workspaceId, accessToken);
  }
}

export const invitationService = new InvitationService();
