import { db, WorkspaceInvitationRecord, WorkspaceMemberRecord } from '../database/repository.js';
import { WorkspaceRole } from '../types/auth.js';
import { generateSecureToken, hashToken } from '../utils/crypto.js';
import { BadRequestError, NotFoundError } from '../utils/problemDetails.js';

export interface CreateInvitationResult {
  invitation: WorkspaceInvitationRecord;
  inviteToken: string;
  inviteUrl: string;
}

export class InvitationService {
  async createInvitation(params: {
    workspaceId: string;
    invitedBy: string;
    email: string;
    role: WorkspaceRole;
  }): Promise<CreateInvitationResult> {
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);

    // 7-day expiration
    const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

    const record: WorkspaceInvitationRecord = {
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      invitedBy: params.invitedBy,
      email: params.email.toLowerCase(),
      role: params.role,
      tokenHash,
      expiresAt,
      createdAt: new Date().toISOString(),
    };

    db.invitations.push(record);

    return {
      invitation: record,
      inviteToken: rawToken,
      inviteUrl: `https://rexora.io/auth/invitations/accept?token=${rawToken}`,
    };
  }

  async verifyInvitation(rawToken: string): Promise<WorkspaceInvitationRecord> {
    const tokenHash = hashToken(rawToken);
    const invitation = db.invitations.find((inv) => inv.tokenHash === tokenHash);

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

  async acceptInvitation(rawToken: string, userId: string): Promise<{ workspaceId: string; role: WorkspaceRole }> {
    const invitation = await this.verifyInvitation(rawToken);

    // Create or update workspace member
    const existingMember = db.members.find(
      (m) => m.workspaceId === invitation.workspaceId && m.userId === userId
    );

    if (existingMember) {
      existingMember.role = invitation.role;
    } else {
      const newMember: WorkspaceMemberRecord = {
        id: crypto.randomUUID(),
        workspaceId: invitation.workspaceId,
        userId,
        role: invitation.role,
        createdAt: new Date().toISOString(),
      };
      db.members.push(newMember);
    }

    invitation.acceptedAt = new Date().toISOString();

    return {
      workspaceId: invitation.workspaceId,
      role: invitation.role,
    };
  }

  async revokeInvitation(invitationId: string, workspaceId: string): Promise<void> {
    const invite = db.invitations.find((i) => i.id === invitationId && i.workspaceId === workspaceId);
    if (!invite) {
      throw new NotFoundError('Invitation record not found');
    }
    invite.revokedAt = new Date().toISOString();
  }

  async listPending(workspaceId: string): Promise<WorkspaceInvitationRecord[]> {
    return db.invitations.filter(
      (i) => i.workspaceId === workspaceId && !i.acceptedAt && !i.revokedAt
    );
  }
}

export const invitationService = new InvitationService();
