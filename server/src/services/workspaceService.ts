import crypto from 'crypto';
import {
  db,
  AccessRequestRecord,
  WorkspaceRecord,
  WorkspaceMemberRecord,
  WorkspaceSettingsRecord,
  ActivityLogRecord,
} from '../database/repository.js';
import {
  AuthUser,
  MemberAccessStatus,
  MemberPermissions,
  WorkspaceRole,
  resolveMemberPermissions,
} from '../types/auth.js';
import { env, isPersistentStoreRequired, isSupabaseConfigured } from '../config/env.js';
import { getWorkspaceRepository } from '../database/persistentRepositories.js';
import { getSupabaseAdmin, getSupabaseForUser } from '../integrations/supabase.js';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ServiceUnavailableError,
  UnauthorizedError,
} from '../utils/problemDetails.js';
import { authService } from './authService.js';

export interface ResolvedMembershipSummary {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  role: WorkspaceRole;
  status: MemberAccessStatus;
  permissions: MemberPermissions;
}

export class WorkspaceService {
  private useLiveSupabase(accessToken?: string): boolean {
    if (isPersistentStoreRequired() && !isSupabaseConfigured()) {
      throw new ServiceUnavailableError('Persistent Supabase database configuration is required.');
    }
    if (isPersistentStoreRequired()) {
      if (!accessToken) {
        throw new UnauthorizedError('Authenticated session token is required.');
      }
      return true;
    }
    return isSupabaseConfigured() && Boolean(accessToken);
  }

  async listUserWorkspaces(userId: string, accessToken?: string): Promise<WorkspaceRecord[]> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.listForUser(userId, accessToken);
    }

    const userWorkspaceIds = db.members
      .filter((m) => m.userId === userId)
      .map((m) => m.workspaceId);

    return db.workspaces.filter((w) => userWorkspaceIds.includes(w.id));
  }

  async getWorkspaceById(workspaceId: string, accessToken?: string): Promise<WorkspaceRecord> {
    const repo = getWorkspaceRepository();
    if (repo) {
      const ws = await repo.getByIdOrSlug(workspaceId, accessToken);
      if (!ws) {
        throw new NotFoundError(`Workspace with ID '${workspaceId}' does not exist.`);
      }
      return ws;
    }

    const ws = db.workspaces.find((w) => w.id === workspaceId);
    if (!ws) {
      throw new NotFoundError(`Workspace with ID '${workspaceId}' does not exist.`);
    }
    return ws;
  }

  async getWorkspaceBySlug(slug: string, accessToken?: string): Promise<WorkspaceRecord> {
    const repo = getWorkspaceRepository();
    if (repo) {
      const ws = await repo.getByIdOrSlug(slug, accessToken);
      if (!ws) {
        throw new NotFoundError(`Workspace with slug '${slug}' does not exist.`);
      }
      return ws;
    }

    const ws = db.workspaces.find((w) => w.slug === slug);
    if (!ws) {
      throw new NotFoundError(`Workspace with slug '${slug}' does not exist.`);
    }
    return ws;
  }

  async getMemberRole(
    workspaceId: string,
    userId: string,
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord | null> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.getMemberRole(workspaceId, userId, accessToken);
    }

    // Resolve slug if slug passed
    const ws = db.workspaces.find((w) => w.id === workspaceId || w.slug === workspaceId);
    if (!ws) return null;

    const member = db.members.find((m) => m.workspaceId === ws.id && m.userId === userId);
    return member || null;
  }

  private getPrimaryWorkspace(): WorkspaceRecord {
    return db.workspaces[0];
  }

  private isAllowlistedEmail(email: string, allowlist: string[] = []): boolean {
    const normalized = email.trim().toLowerCase();
    const domain = normalized.includes('@') ? normalized.split('@')[1] : '';
    return allowlist.some((entry) => {
      const rule = entry.trim().toLowerCase();
      if (!rule) return false;
      if (rule.startsWith('@')) {
        return `@${domain}` === rule;
      }
      return normalized === rule;
    });
  }

  /**
   * Resolves a signed-in user's company access status.
   * Unverified outsiders are held in pending_approval until verified by Owner/Admin.
   */
  async resolveUserAccess(
    user: AuthUser,
    accessToken?: string,
  ): Promise<{
    accessStatus: 'approved' | 'pending_approval' | 'rejected';
    membership: ResolvedMembershipSummary | null;
  }> {
    if (this.useLiveSupabase(accessToken)) {
      const configuredOwnerEmail = env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
      const userEmail = user.email.trim().toLowerCase();

      if (configuredOwnerEmail && userEmail === configuredOwnerEmail) {
        const admin = getSupabaseAdmin();
        const { data, error } = await admin.rpc('bootstrap_configured_owner', {
          p_user_id: user.id,
          p_owner_email: configuredOwnerEmail,
        });
        if (error) {
          throw new BadRequestError(error.message);
        }
        return data as {
          accessStatus: 'approved' | 'pending_approval' | 'rejected';
          membership: ResolvedMembershipSummary | null;
        };
      }

      const client = getSupabaseForUser(accessToken!);
      const { data, error } = await client.rpc('resolve_my_workspace_access');
      if (error) {
        throw new BadRequestError(error.message);
      }
      return data as {
        accessStatus: 'approved' | 'pending_approval' | 'rejected';
        membership: ResolvedMembershipSummary | null;
      };
    }

    const primaryWs = this.getPrimaryWorkspace();
    const normalizedEmail = user.email.trim().toLowerCase();

    // 1. Existing member match (by userId or deterministic email link)
    const member = db.members.find((m) => m.userId === user.id);
    if (member) {
      const ws = db.workspaces.find((w) => w.id === member.workspaceId) || primaryWs;
      const status = member.status ?? 'approved';
      if (status === 'pending') {
        return { accessStatus: 'pending_approval', membership: null };
      }
      if (status === 'rejected') {
        return { accessStatus: 'rejected', membership: null };
      }
      return {
        accessStatus: 'approved',
        membership: {
          workspaceId: ws.id,
          workspaceName: ws.name,
          workspaceSlug: ws.slug,
          role: member.role,
          status: 'approved',
          permissions: resolveMemberPermissions(member.role, member.permissions),
        },
      };
    }

    // 2. Explicit owner email override (ADMIN_OWNER_EMAIL) gets immediate Owner authority
    if (env.ADMIN_OWNER_EMAIL && normalizedEmail === env.ADMIN_OWNER_EMAIL.trim().toLowerCase()) {
      const ownerMember: WorkspaceMemberRecord = {
        id: crypto.randomUUID(),
        workspaceId: primaryWs.id,
        userId: user.id,
        role: 'owner',
        status: 'approved',
        permissions: resolveMemberPermissions('owner'),
        approvedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      db.members.push(ownerMember);
      return {
        accessStatus: 'approved',
        membership: {
          workspaceId: primaryWs.id,
          workspaceName: primaryWs.name,
          workspaceSlug: primaryWs.slug,
          role: 'owner',
          status: 'approved',
          permissions: resolveMemberPermissions('owner'),
        },
      };
    }

    // 3. Check if already rejected
    const existingReq = db.accessRequests.find(
      (r) =>
        r.workspaceId === primaryWs.id &&
        (r.userId === user.id || r.email.toLowerCase() === normalizedEmail),
    );
    if (existingReq?.status === 'rejected') {
      return { accessStatus: 'rejected', membership: null };
    }

    // 4. Check company access policy & allowlist
    const settings = await this.getSettings(primaryWs.id);
    const requireApproval = settings.requireMemberApproval ?? true;
    const isAllowlisted = this.isAllowlistedEmail(normalizedEmail, settings.approvedEmailAllowlist);

    if (!requireApproval || isAllowlisted) {
      const role: WorkspaceRole = 'editor';
      const permissions = resolveMemberPermissions(role);
      const newMember: WorkspaceMemberRecord = {
        id: crypto.randomUUID(),
        workspaceId: primaryWs.id,
        userId: user.id,
        role,
        status: 'approved',
        permissions,
        approvedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      db.members.push(newMember);
      if (existingReq) {
        existingReq.status = 'approved';
        existingReq.reviewedAt = new Date().toISOString();
        existingReq.updatedAt = new Date().toISOString();
      }
      return {
        accessStatus: 'approved',
        membership: {
          workspaceId: primaryWs.id,
          workspaceName: primaryWs.name,
          workspaceSlug: primaryWs.slug,
          role,
          status: 'approved',
          permissions,
        },
      };
    }

    // 5. Enqueue or refresh pending verification request
    const now = new Date().toISOString();
    if (!existingReq) {
      db.accessRequests.unshift({
        id: crypto.randomUUID(),
        workspaceId: primaryWs.id,
        userId: user.id,
        email: normalizedEmail,
        fullName: user.fullName || normalizedEmail.split('@')[0] || 'Applicant',
        avatarUrl: user.avatarUrl,
        provider: user.provider || 'email',
        requestedRole: 'editor',
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });
    } else {
      existingReq.userId = user.id;
      existingReq.fullName = user.fullName || existingReq.fullName;
      existingReq.avatarUrl = user.avatarUrl || existingReq.avatarUrl;
      existingReq.updatedAt = now;
    }

    return { accessStatus: 'pending_approval', membership: null };
  }

  async createWorkspace(
    userId: string,
    name: string,
    slug: string,
    timezone = 'Asia/Kolkata',
    accessToken?: string,
  ): Promise<WorkspaceRecord> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.create(userId, name, slug, timezone, accessToken);
    }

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
      status: 'approved',
      permissions: resolveMemberPermissions('owner'),
      createdAt: new Date().toISOString(),
    };

    db.members.push(member);
    return newWs;
  }

  async updateWorkspace(
    workspaceId: string,
    updates: { name?: string; slug?: string },
    accessToken?: string,
  ): Promise<WorkspaceRecord> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.update(workspaceId, updates, accessToken);
    }
    const ws = db.workspaces.find((w) => w.id === workspaceId);
    if (!ws) throw new NotFoundError(`Workspace '${workspaceId}' does not exist.`);
    if (
      updates.slug &&
      updates.slug !== ws.slug &&
      db.workspaces.some((w) => w.slug === updates.slug)
    ) {
      throw new ConflictError(`A workspace with slug '${updates.slug}' already exists.`);
    }
    if (updates.name) ws.name = updates.name;
    if (updates.slug) ws.slug = updates.slug;
    ws.updatedAt = new Date().toISOString();
    return ws;
  }

  async listMembers(
    workspaceId: string,
    accessToken?: string,
  ): Promise<Array<WorkspaceMemberRecord & { email: string; name: string; avatarUrl?: string }>> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.listMembers(workspaceId, accessToken);
    }

    const members = db.members.filter((m) => m.workspaceId === workspaceId);
    const enriched = await Promise.all(
      members.map(async (m) => {
        const user = await authService.getUserById(m.userId);
        return {
          ...m,
          email: user?.email ?? `member-${m.userId.slice(0, 8)}@rexora.io`,
          name: user?.fullName ?? 'Workspace Member',
          avatarUrl: user?.avatarUrl,
        };
      }),
    );
    return enriched;
  }

  async updateMemberRole(
    workspaceId: string,
    targetUserIdOrMemberId: string,
    newRole: WorkspaceRole,
    actorRole: WorkspaceRole = 'owner',
    accessToken?: string,
  ): Promise<WorkspaceMemberRecord> {
    if ((newRole === 'owner' || newRole === 'admin') && actorRole !== 'owner') {
      throw new ForbiddenError('Only the Workspace Owner can assign Owner or Admin roles.');
    }

    const repo = getWorkspaceRepository();
    if (repo) {
      const existing = await repo.getMemberRole(workspaceId, targetUserIdOrMemberId, accessToken);
      if (!existing) {
        throw new NotFoundError('Member record not found in specified workspace.');
      }
      if ((existing.role === 'owner' || existing.role === 'admin') && actorRole !== 'owner') {
        throw new ForbiddenError(
          'Only the Workspace Owner can modify an Owner or Admin membership.',
        );
      }
      return repo.updateMemberRole(workspaceId, targetUserIdOrMemberId, newRole, accessToken);
    }

    const member = db.members.find(
      (m) =>
        m.workspaceId === workspaceId &&
        (m.userId === targetUserIdOrMemberId || m.id === targetUserIdOrMemberId),
    );
    if (!member) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    if ((member.role === 'owner' || member.role === 'admin') && actorRole !== 'owner') {
      throw new ForbiddenError('Only the Workspace Owner can modify an Owner or Admin membership.');
    }

    if (member.role === 'owner' && newRole !== 'owner') {
      const owners = db.members.filter((m) => m.workspaceId === workspaceId && m.role === 'owner');
      if (owners.length <= 1) {
        throw new BadRequestError('Cannot demote the sole owner of a workspace.');
      }
    }

    member.role = newRole;
    member.permissions = resolveMemberPermissions(newRole);
    return member;
  }

  async removeMember(
    workspaceId: string,
    targetUserIdOrMemberId: string,
    actorRole: WorkspaceRole = 'owner',
    accessToken?: string,
  ): Promise<boolean> {
    const repo = getWorkspaceRepository();
    if (repo) {
      const existing = await repo.getMemberRole(workspaceId, targetUserIdOrMemberId, accessToken);
      if (!existing) {
        throw new NotFoundError('Member record not found in specified workspace.');
      }
      if ((existing.role === 'owner' || existing.role === 'admin') && actorRole !== 'owner') {
        throw new ForbiddenError(
          'Only the Workspace Owner can remove an Owner or Admin membership.',
        );
      }
      return repo.removeMember(workspaceId, targetUserIdOrMemberId, accessToken);
    }

    const idx = db.members.findIndex(
      (m) =>
        m.workspaceId === workspaceId &&
        (m.userId === targetUserIdOrMemberId || m.id === targetUserIdOrMemberId),
    );
    if (idx === -1) {
      throw new NotFoundError('Member record not found in specified workspace.');
    }
    const target = db.members[idx];
    if ((target.role === 'owner' || target.role === 'admin') && actorRole !== 'owner') {
      throw new ForbiddenError('Only the Workspace Owner can remove an Owner or Admin membership.');
    }
    if (target.role === 'owner') {
      const owners = db.members.filter((m) => m.workspaceId === workspaceId && m.role === 'owner');
      if (owners.length <= 1) {
        throw new BadRequestError('Cannot remove the sole owner of a workspace.');
      }
    }
    db.members.splice(idx, 1);
    return true;
  }

  async getSettings(workspaceId: string, accessToken?: string): Promise<WorkspaceSettingsRecord> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.getSettings(workspaceId, accessToken);
    }

    let settings = db.workspaceSettings.find((s) => s.workspaceId === workspaceId);
    if (!settings) {
      settings = {
        workspaceId,
        requireApproval: true,
        requireMemberApproval: true,
        approvedEmailAllowlist: [],
        defaultTimezone: 'UTC',
        brandVoice: 'Authoritative studio voice',
        updatedAt: new Date().toISOString(),
      };
      db.workspaceSettings.push(settings);
    }
    if (settings.requireMemberApproval === undefined) {
      settings.requireMemberApproval = true;
    }
    if (!settings.approvedEmailAllowlist) {
      settings.approvedEmailAllowlist = [];
    }
    return settings;
  }

  async updateSettings(
    workspaceId: string,
    updates: Partial<
      Pick<
        WorkspaceSettingsRecord,
        | 'requireApproval'
        | 'requireMemberApproval'
        | 'approvedEmailAllowlist'
        | 'defaultTimezone'
        | 'brandVoice'
      >
    >,
    actorId?: string,
    accessToken?: string,
  ): Promise<WorkspaceSettingsRecord> {
    if (this.useLiveSupabase(accessToken)) {
      const client = getSupabaseForUser(accessToken!);
      if (
        updates.requireMemberApproval !== undefined ||
        updates.approvedEmailAllowlist !== undefined
      ) {
        const { error } = await client.rpc('admin_update_policy', {
          p_workspace_id: workspaceId,
          p_require_member_approval: updates.requireMemberApproval ?? null,
          p_approved_email_allowlist: updates.approvedEmailAllowlist ?? null,
        });
        if (error) {
          throw new ForbiddenError(error.message);
        }
      }
      const settingsPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof updates.requireApproval === 'boolean') {
        settingsPatch.approval_workflow_enabled = updates.requireApproval;
      }
      if (updates.defaultTimezone) {
        settingsPatch.timezone = updates.defaultTimezone;
      }
      if (updates.brandVoice !== undefined) {
        settingsPatch.brand_voice = updates.brandVoice;
      }
      if (Object.keys(settingsPatch).length > 1) {
        const { error: wsErr } = await client
          .from('workspace_settings')
          .upsert({ workspace_id: workspaceId, ...settingsPatch }, { onConflict: 'workspace_id' });
        if (wsErr) {
          throw new ForbiddenError(wsErr.message);
        }
      }
      return this.getSettings(workspaceId, accessToken);
    }

    const settings = await this.getSettings(workspaceId);
    if (typeof updates.requireApproval === 'boolean')
      settings.requireApproval = updates.requireApproval;
    if (typeof updates.requireMemberApproval === 'boolean') {
      settings.requireMemberApproval = updates.requireMemberApproval;
    }
    if (Array.isArray(updates.approvedEmailAllowlist)) {
      settings.approvedEmailAllowlist = Array.from(
        new Set(updates.approvedEmailAllowlist.map((e) => e.trim().toLowerCase()).filter(Boolean)),
      );
    }
    if (updates.defaultTimezone) settings.defaultTimezone = updates.defaultTimezone;
    if (updates.brandVoice !== undefined) settings.brandVoice = updates.brandVoice;
    settings.updatedAt = new Date().toISOString();

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      workspaceId,
      actorId,
      action: 'workspace.settings.updated',
      entityType: 'workspace',
      entityId: workspaceId,
      details: { ...updates },
      createdAt: new Date().toISOString(),
    });

    return settings;
  }

  async getAdminOverview(workspaceId: string, accessToken?: string) {
    if (this.useLiveSupabase(accessToken)) {
      const client = getSupabaseForUser(accessToken!);
      const { data, error } = await client.rpc('admin_get_overview', {
        p_workspace_id: workspaceId,
      });
      if (error) {
        throw new ForbiddenError(error.message);
      }
      return data;
    }

    const ws = await this.getWorkspaceById(workspaceId);
    const settings = await this.getSettings(workspaceId);
    const members = await this.listMembers(workspaceId);
    const enrichedMembers = members.map((m) => ({
      ...m,
      status: m.status ?? 'approved',
      permissions: resolveMemberPermissions(m.role, m.permissions),
    }));
    const pendingRequests = db.accessRequests.filter(
      (r) => r.workspaceId === workspaceId && r.status === 'pending',
    );
    const rejectedRequests = db.accessRequests.filter(
      (r) => r.workspaceId === workspaceId && r.status === 'rejected',
    );

    return {
      workspaceId: ws.id,
      workspaceName: ws.name,
      ownerId: ws.ownerId,
      requireMemberApproval: settings.requireMemberApproval ?? true,
      approvedEmailAllowlist: settings.approvedEmailAllowlist ?? [],
      pendingRequests,
      rejectedRequests,
      members: enrichedMembers,
      recentLogs: db.activityLogs.filter((a) => a.workspaceId === workspaceId).slice(0, 25),
    };
  }

  async approveAccessRequest(params: {
    workspaceId: string;
    actorId: string;
    actorRole: WorkspaceRole;
    requestId?: string;
    userId?: string;
    email?: string;
    role: WorkspaceRole;
    permissions?: Partial<MemberPermissions>;
    accessToken?: string;
  }): Promise<WorkspaceMemberRecord> {
    if (this.useLiveSupabase(params.accessToken)) {
      const client = getSupabaseForUser(params.accessToken!);
      const { data, error } = await client.rpc('admin_approve_member', {
        p_workspace_id: params.workspaceId,
        p_request_id: params.requestId ?? null,
        p_user_id: params.userId ?? null,
        p_email: params.email ?? null,
        p_role: params.role,
        p_permissions: params.permissions ?? null,
      });
      if (error) {
        throw new ForbiddenError(error.message);
      }
      return data as WorkspaceMemberRecord;
    }

    if (
      (params.role === 'owner' || params.role === 'admin' || params.permissions?.admin_control) &&
      params.actorRole !== 'owner'
    ) {
      throw new ForbiddenError(
        'Only the Workspace Owner can grant Admin role or admin_control authority.',
      );
    }

    const reqRecord: AccessRequestRecord | undefined = db.accessRequests.find(
      (r) =>
        r.workspaceId === params.workspaceId &&
        ((params.requestId && r.id === params.requestId) ||
          (params.userId && r.userId === params.userId) ||
          (params.email && r.email.toLowerCase() === params.email.toLowerCase())),
    );

    const targetUserId = params.userId || reqRecord?.userId;
    if (!targetUserId) {
      throw new NotFoundError('Pending access request or user was not found.');
    }

    const now = new Date().toISOString();
    const resolvedPerms = resolveMemberPermissions(params.role, params.permissions);

    if (reqRecord) {
      reqRecord.status = 'approved';
      reqRecord.reviewedBy = params.actorId;
      reqRecord.reviewedAt = now;
      reqRecord.updatedAt = now;
    }

    let member = db.members.find(
      (m) => m.workspaceId === params.workspaceId && m.userId === targetUserId,
    );
    if (member) {
      member.role = params.role;
      member.status = 'approved';
      member.permissions = resolvedPerms;
      member.approvedBy = params.actorId;
      member.approvedAt = now;
    } else {
      member = {
        id: crypto.randomUUID(),
        workspaceId: params.workspaceId,
        userId: targetUserId,
        role: params.role,
        status: 'approved',
        permissions: resolvedPerms,
        approvedBy: params.actorId,
        approvedAt: now,
        createdAt: now,
      };
      db.members.push(member);
    }

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      actorId: params.actorId,
      action: 'admin.member.approved',
      entityType: 'member',
      entityId: targetUserId,
      details: {
        role: params.role,
        email: reqRecord?.email || params.email,
        permissions: resolvedPerms,
      },
      createdAt: now,
    });

    return member;
  }

  async rejectAccessRequest(params: {
    workspaceId: string;
    actorId: string;
    actorRole: WorkspaceRole;
    requestId?: string;
    userId?: string;
    reason?: string;
    accessToken?: string;
  }): Promise<void> {
    if (this.useLiveSupabase(params.accessToken)) {
      const client = getSupabaseForUser(params.accessToken!);
      const { error } = await client.rpc('admin_reject_member', {
        p_workspace_id: params.workspaceId,
        p_request_id: params.requestId ?? null,
        p_user_id: params.userId ?? null,
        p_reason: params.reason ?? 'Denied by administrator',
      });
      if (error) {
        throw new ForbiddenError(error.message);
      }
      return;
    }

    const reqRecord = db.accessRequests.find(
      (r) =>
        r.workspaceId === params.workspaceId &&
        ((params.requestId && r.id === params.requestId) ||
          (params.userId && r.userId === params.userId)),
    );
    const targetUserId = params.userId || reqRecord?.userId;
    if (!targetUserId && !reqRecord) {
      throw new NotFoundError('Access request or member not found.');
    }

    const member = targetUserId
      ? db.members.find((m) => m.workspaceId === params.workspaceId && m.userId === targetUserId)
      : undefined;

    if (member?.role === 'owner') {
      throw new ForbiddenError('Cannot revoke or reject the Workspace Owner.');
    }
    if (member?.role === 'admin' && params.actorRole !== 'owner') {
      throw new ForbiddenError('Only the Workspace Owner can revoke an Admin.');
    }

    const now = new Date().toISOString();
    if (reqRecord) {
      reqRecord.status = 'rejected';
      reqRecord.reviewedBy = params.actorId;
      reqRecord.reviewedAt = now;
      reqRecord.rejectionReason = params.reason;
      reqRecord.updatedAt = now;
    }
    if (member) {
      member.status = 'rejected';
    }

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      actorId: params.actorId,
      action: 'admin.member.rejected',
      entityType: 'member',
      entityId: targetUserId || reqRecord?.id,
      details: { reason: params.reason || 'Denied by administrator' },
      createdAt: now,
    });
  }

  async updateMemberPermissions(params: {
    workspaceId: string;
    memberId: string;
    actorId: string;
    actorRole: WorkspaceRole;
    role?: WorkspaceRole;
    permissions: Partial<MemberPermissions>;
    accessToken?: string;
  }): Promise<WorkspaceMemberRecord> {
    if (this.useLiveSupabase(params.accessToken)) {
      const client = getSupabaseForUser(params.accessToken!);
      const { data, error } = await client.rpc('admin_update_member_permissions', {
        p_workspace_id: params.workspaceId,
        p_member_id: params.memberId,
        p_role: params.role ?? null,
        p_permissions: params.permissions ?? {},
      });
      if (error) {
        throw new ForbiddenError(error.message);
      }
      return data as WorkspaceMemberRecord;
    }

    const member = db.members.find(
      (m) =>
        m.workspaceId === params.workspaceId &&
        (m.id === params.memberId || m.userId === params.memberId),
    );
    if (!member) {
      throw new NotFoundError('Member not found in specified workspace.');
    }
    if (member.role === 'owner') {
      throw new ForbiddenError('Owner permissions are locked to full master authority.');
    }
    if (
      (member.role === 'admin' ||
        params.role === 'admin' ||
        params.role === 'owner' ||
        params.permissions.admin_control) &&
      params.actorRole !== 'owner'
    ) {
      throw new ForbiddenError(
        'Only the Workspace Owner can modify Admin authority or grant admin_control.',
      );
    }

    if (params.role && params.role !== 'owner') {
      member.role = params.role;
    }
    const base = resolveMemberPermissions(member.role, member.permissions);
    member.permissions = resolveMemberPermissions(member.role, { ...base, ...params.permissions });

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      actorId: params.actorId,
      action: 'admin.member.permissions_updated',
      entityType: 'member',
      entityId: member.userId,
      details: { role: member.role, permissions: member.permissions },
      createdAt: new Date().toISOString(),
    });

    return member;
  }

  async listActivityLogs(
    workspaceId: string,
    limit = 50,
    accessToken?: string,
  ): Promise<ActivityLogRecord[]> {
    const repo = getWorkspaceRepository();
    if (repo) {
      return repo.listActivityLogs(workspaceId, limit, accessToken);
    }
    return db.activityLogs.filter((a) => a.workspaceId === workspaceId).slice(0, limit);
  }
}

export const workspaceService = new WorkspaceService();
