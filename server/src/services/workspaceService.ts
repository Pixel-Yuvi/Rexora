import { db, WorkspaceRecord, WorkspaceMemberRecord } from '../database/repository.js';
import { WorkspaceRole } from '../types/auth.js';
import { NotFoundError, ConflictError } from '../utils/problemDetails.js';

export class WorkspaceService {
  async listUserWorkspaces(userId: string): Promise<WorkspaceRecord[]> {
    const userWorkspaceIds = db.members
      .filter((m) => m.userId === userId)
      .map((m) => m.workspaceId);

    return db.workspaces.filter((w) => userWorkspaceIds.includes(w.id));
  }

  async getWorkspaceById(workspaceId: string): Promise<WorkspaceRecord> {
    const ws = db.workspaces.find((w) => w.id === workspaceId);
    if (!ws) {
      throw new NotFoundError(`Workspace with ID '${workspaceId}' does not exist.`);
    }
    return ws;
  }

  async getWorkspaceBySlug(slug: string): Promise<WorkspaceRecord> {
    const ws = db.workspaces.find((w) => w.slug === slug);
    if (!ws) {
      throw new NotFoundError(`Workspace with slug '${slug}' does not exist.`);
    }
    return ws;
  }

  async getMemberRole(workspaceId: string, userId: string): Promise<WorkspaceMemberRecord | null> {
    // Resolve slug if slug passed
    const ws = db.workspaces.find((w) => w.id === workspaceId || w.slug === workspaceId);
    if (!ws) return null;

    const member = db.members.find((m) => m.workspaceId === ws.id && m.userId === userId);
    return member || null;
  }

  async createWorkspace(userId: string, name: string, slug: string): Promise<WorkspaceRecord> {
    const existing = db.workspaces.find((w) => w.slug === slug);
    if (existing) {
      throw new ConflictError(`A workspace with slug '${slug}' already exists.`);
    }

    const newWs: WorkspaceRecord = {
      id: crypto.randomUUID(),
      name,
      slug,
      ownerId: userId,
      plan: 'pro',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.workspaces.push(newWs);

    // Creator is automatically owner
    const member: WorkspaceMemberRecord = {
      id: crypto.randomUUID(),
      workspaceId: newWs.id,
      userId,
      role: 'owner',
      createdAt: new Date().toISOString(),
    };

    db.members.push(member);
    return newWs;
  }

  async listMembers(workspaceId: string): Promise<Array<WorkspaceMemberRecord & { email: string; name: string }>> {
    const members = db.members.filter((m) => m.workspaceId === workspaceId);
    return members.map((m) => ({
      ...m,
      email: m.userId === '11111111-1111-1111-1111-111111111111' ? 'yuvraj@rexora.io' : 'team@rexora.io',
      name: m.userId === '11111111-1111-1111-1111-111111111111' ? 'Yuvraj Verma' : 'Team Member',
    }));
  }

  async updateMemberRole(workspaceId: string, targetUserId: string, newRole: WorkspaceRole): Promise<WorkspaceMemberRecord> {
    const member = db.members.find((m) => m.workspaceId === workspaceId && m.userId === targetUserId);
    if (!member) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    member.role = newRole;
    return member;
  }
}

export const workspaceService = new WorkspaceService();
