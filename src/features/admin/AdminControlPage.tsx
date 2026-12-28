'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { API_BASE, authService, AutomationCapability, MemberPermissions } from '@/services/auth';
import {
  AUTOMATION_CAPABILITY_META,
  DEFAULT_CAPABILITIES_BY_ROLE,
  type AccessRequestItem,
  type TeamMember,
  type TeamRole,
} from '@/mocks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  ShieldCheck,
  UserCheck,
  UserX,
  Lock,
  Cpu,
  Plus,
  Trash2,
  Check,
  Crown,
  RefreshCw,
} from 'lucide-react';

export const AdminControlPage: React.FC = () => {
  const { authMode, isOwnerOrAdmin, membership } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const {
    team,
    accessRequests: demoRequests,
    requireMemberApproval: demoRequireApproval,
    approvedAllowlist: demoAllowlist,
    approveAccessRequestDemo,
    rejectAccessRequestDemo,
    updateMemberRole: updateDemoRole,
    updateMemberPermissionsDemo,
    updateAdminPolicyDemo,
    getMemberPermissions,
  } = useDemoStore();
  const { addToast } = useToast();

  const isLiveApi = authMode === 'authenticated';
  const myRole = authMode === 'demo_sandbox' ? 'owner' : membership?.role || 'viewer';
  const isOwner = myRole === 'owner';

  const [loadingLive, setLoadingLive] = useState(false);
  const [liveRequests, setLiveRequests] = useState<AccessRequestItem[]>([]);
  const [liveMembers, setLiveMembers] = useState<TeamMember[]>([]);
  const [liveRequireApproval, setLiveRequireApproval] = useState(true);
  const [liveAllowlist, setLiveAllowlist] = useState<string[]>([]);

  const [allowEmailInput, setAllowEmailInput] = useState('');
  const [pendingRoleDrafts, setPendingRoleDrafts] = useState<Record<string, TeamRole>>({});
  const [pendingPermsDrafts, setPendingPermsDrafts] = useState<Record<string, MemberPermissions>>(
    {},
  );

  const loadLiveOverview = useCallback(async () => {
    if (!isLiveApi) return;
    const token = authService.getAccessToken();
    const wsId = membership?.workspaceId || currentWorkspace.id;
    if (!token || !wsId) return;

    setLoadingLive(true);
    try {
      const res = await fetch(`${API_BASE}/workspaces/${wsId}/admin/overview`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Workspace-ID': wsId,
        },
      });
      if (!res.ok) return;
      const json = await res.json();
      const data = json.data;
      setLiveRequests(data.pendingRequests || []);
      setLiveRequireApproval(Boolean(data.requireMemberApproval));
      setLiveAllowlist(data.approvedEmailAllowlist || []);
      setLiveMembers(
        (data.members || []).map(
          (m: {
            id: string;
            userId: string;
            workspaceId: string;
            name: string;
            email: string;
            role: TeamRole;
            avatarUrl?: string;
            status: string;
            createdAt: string;
            permissions?: MemberPermissions;
          }) => ({
            id: m.id,
            workspaceId: m.workspaceId,
            name: m.name,
            email: m.email,
            role: m.role,
            avatarUrl:
              m.avatarUrl ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.email)}`,
            twoFactorEnabled: true,
            status: m.status === 'rejected' ? 'suspended' : 'active',
            lastActiveAt: 'Live Verified',
            joinedAt: m.createdAt,
            permissions: m.permissions,
          }),
        ),
      );
    } finally {
      setLoadingLive(false);
    }
  }, [isLiveApi, membership?.workspaceId, currentWorkspace.id]);

  useEffect(() => {
    loadLiveOverview();
  }, [loadLiveOverview]);

  const requests = (isLiveApi ? liveRequests : demoRequests || []).filter(
    (r) => r.status === 'pending',
  );
  const members = isLiveApi ? liveMembers : team;
  const requireApproval = isLiveApi ? liveRequireApproval : (demoRequireApproval ?? true);
  const allowlist = isLiveApi ? liveAllowlist : demoAllowlist || [];

  if (!isOwnerOrAdmin) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card className="border-danger/40 bg-surface">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2 text-danger">
              <Lock className="w-5 h-5" />
              <span>Owner / Admin Authority Required</span>
            </CardTitle>
            <CardDescription className="text-xs">
              This control panel is restricted to verified Company Owners and Administrators.
              Regular members can operate only the automation capabilities granted to them.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const getDraftRole = (reqId: string, defaultRole: TeamRole): TeamRole =>
    pendingRoleDrafts[reqId] || defaultRole;

  const getDraftPerms = (reqId: string, role: TeamRole): MemberPermissions =>
    pendingPermsDrafts[reqId] || { ...DEFAULT_CAPABILITIES_BY_ROLE[role] };

  const handleSelectApplicantRole = (reqId: string, role: TeamRole) => {
    setPendingRoleDrafts((prev) => ({ ...prev, [reqId]: role }));
    setPendingPermsDrafts((prev) => ({
      ...prev,
      [reqId]: { ...DEFAULT_CAPABILITIES_BY_ROLE[role] },
    }));
  };

  const handleToggleApplicantPerm = (reqId: string, role: TeamRole, key: AutomationCapability) => {
    if (key === 'admin_control' && !isOwner) return;
    const current = getDraftPerms(reqId, role);
    setPendingPermsDrafts((prev) => ({
      ...prev,
      [reqId]: { ...current, [key]: !current[key] },
    }));
  };

  const handleApproveApplicant = async (req: AccessRequestItem) => {
    const chosenRole = getDraftRole(req.id, req.requestedRole || 'editor');
    const chosenPerms = getDraftPerms(req.id, chosenRole);

    if (isLiveApi) {
      const token = authService.getAccessToken();
      const wsId = membership?.workspaceId || currentWorkspace.id;
      const res = await fetch(`${API_BASE}/workspaces/${wsId}/admin/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Workspace-ID': wsId,
        },
        body: JSON.stringify({
          requestId: req.id,
          userId: req.userId,
          email: req.email,
          role: chosenRole,
          permissions: chosenPerms,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        addToast({
          type: 'error',
          title: 'Approval Failed',
          message: err.detail || 'Could not approve member',
        });
        return;
      }
      await loadLiveOverview();
    } else {
      approveAccessRequestDemo(req.id, chosenRole, chosenPerms);
    }

    addToast({
      type: 'success',
      title: 'Member Verified & Approved',
      message: `${req.fullName} (${req.email}) joined as '${chosenRole}' with configured automation capabilities.`,
    });
  };

  const handleRejectApplicant = async (req: AccessRequestItem) => {
    if (isLiveApi) {
      const token = authService.getAccessToken();
      const wsId = membership?.workspaceId || currentWorkspace.id;
      const res = await fetch(`${API_BASE}/workspaces/${wsId}/admin/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Workspace-ID': wsId,
        },
        body: JSON.stringify({ requestId: req.id, userId: req.userId }),
      });
      if (!res.ok) {
        addToast({
          type: 'error',
          title: 'Action Failed',
          message: 'Failed to reject access request',
        });
        return;
      }
      await loadLiveOverview();
    } else {
      rejectAccessRequestDemo(req.id);
    }

    addToast({
      type: 'info',
      title: 'Access Denied',
      message: `${req.email} was blocked from entering the workspace.`,
    });
  };

  const handleToggleMemberPermission = async (
    member: TeamMember,
    cap: AutomationCapability,
    nextVal: boolean,
  ) => {
    if (member.role === 'owner') return;
    if (cap === 'admin_control' && !isOwner) {
      addToast({
        type: 'error',
        title: 'Owner Only',
        message: 'Only the Master Owner can grant Admin Panel control.',
      });
      return;
    }

    if (isLiveApi) {
      const token = authService.getAccessToken();
      const wsId = membership?.workspaceId || currentWorkspace.id;
      const res = await fetch(
        `${API_BASE}/workspaces/${wsId}/admin/members/${member.id}/permissions`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Workspace-ID': wsId,
          },
          body: JSON.stringify({ permissions: { [cap]: nextVal } }),
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        addToast({
          type: 'error',
          title: 'Update Blocked',
          message: err.detail || 'Permission update failed',
        });
        return;
      }
      await loadLiveOverview();
    } else {
      updateMemberPermissionsDemo(member.id, { [cap]: nextVal });
    }
  };

  const handleChangeMemberRole = async (member: TeamMember, nextRole: TeamRole) => {
    if (member.role === 'owner' || nextRole === 'owner') return;
    if ((member.role === 'admin' || nextRole === 'admin') && !isOwner) {
      addToast({
        type: 'error',
        title: 'Owner Only',
        message: 'Only the Master Owner can assign or modify Admin roles.',
      });
      return;
    }

    if (isLiveApi) {
      const token = authService.getAccessToken();
      const wsId = membership?.workspaceId || currentWorkspace.id;
      const res = await fetch(
        `${API_BASE}/workspaces/${wsId}/admin/members/${member.id}/permissions`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Workspace-ID': wsId,
          },
          body: JSON.stringify({
            role: nextRole,
            permissions: DEFAULT_CAPABILITIES_BY_ROLE[nextRole],
          }),
        },
      );
      if (!res.ok) return;
      await loadLiveOverview();
    } else {
      updateDemoRole(member.id, nextRole);
      updateMemberPermissionsDemo(member.id, DEFAULT_CAPABILITIES_BY_ROLE[nextRole]);
    }
  };

  const handleSavePolicy = async (nextRequire: boolean, nextAllowlist: string[]) => {
    if (isLiveApi) {
      const token = authService.getAccessToken();
      const wsId = membership?.workspaceId || currentWorkspace.id;
      const res = await fetch(`${API_BASE}/workspaces/${wsId}/admin/policy`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Workspace-ID': wsId,
        },
        body: JSON.stringify({
          requireMemberApproval: nextRequire,
          approvedEmailAllowlist: nextAllowlist,
        }),
      });
      if (!res.ok) return;
      await loadLiveOverview();
    } else {
      updateAdminPolicyDemo({
        requireMemberApproval: nextRequire,
        approvedAllowlist: nextAllowlist,
      });
    }
  };

  const handleAddAllowlist = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = allowEmailInput.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      addToast({
        type: 'error',
        title: 'Invalid Entry',
        message: 'Enter an email (e.g. name@gmail.com) or @domain.',
      });
      return;
    }
    if (allowlist.includes(cleaned)) return;
    await handleSavePolicy(requireApproval, [...allowlist, cleaned]);
    setAllowEmailInput('');
    addToast({
      type: 'success',
      title: 'Allowlist Updated',
      message: `Pre-verified ${cleaned} for company entry.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Owner &amp; Admin Control Center
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 text-primary font-mono text-[10px]"
            >
              {isOwner ? 'MASTER OWNER AUTHORITY' : 'ADMIN DELEGATE'}
            </Badge>
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">
            Verify every Google, GitHub, and Gmail applicant before entry and control exact
            automation capabilities
          </p>
        </div>

        {isLiveApi && (
          <Button
            size="sm"
            variant="outline"
            onClick={loadLiveOverview}
            disabled={loadingLive}
            className="gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
            <span>Sync Live Queue</span>
          </Button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-surface">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-muted">PENDING VERIFICATIONS</div>
              <div className="text-2xl font-bold mt-1">{requests.length}</div>
            </div>
            <UserCheck className="w-6 h-6 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-muted">VERIFIED COMPANY MEMBERS</div>
              <div className="text-2xl font-bold mt-1">{members.length}</div>
            </div>
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-muted">COMPANY ACCESS GATE</div>
              <div className="text-sm font-bold font-mono mt-1.5 text-primary">
                {requireApproval ? 'STRICT APPROVAL ON' : 'OPEN SIGN-UP'}
              </div>
            </div>
            <Lock className="w-6 h-6 text-primary" />
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-muted">PRE-APPROVED ALLOWLIST</div>
              <div className="text-2xl font-bold mt-1">{allowlist.length}</div>
            </div>
            <Cpu className="w-6 h-6 text-primary" />
          </CardContent>
        </Card>
      </div>

      {/* Section 1: Pending Member Verification Queue */}
      <Card className="border-border bg-surface">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-amber-400" />
            <span>Pending Verification Queue ({requests.length})</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Only people you explicitly verify here can enter the workspace. Choose their role and
            exact automation tools before approving.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          {requests.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-border text-xs text-muted font-mono">
              No pending applicants right now. New Google, GitHub, and Gmail sign-ups appear here
              for your approval.
            </div>
          ) : (
            requests.map((req) => {
              const draftRole = getDraftRole(req.id, req.requestedRole || 'editor');
              const draftPerms = getDraftPerms(req.id, draftRole);

              return (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-border bg-surface-elevated/40 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          req.avatarUrl ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(req.email)}`
                        }
                        alt={req.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-border"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {req.fullName}
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono uppercase">
                            {req.provider}
                          </Badge>
                        </div>
                        <div className="text-xs font-mono text-muted">{req.email}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Assign role for ${req.email}`}
                        value={draftRole}
                        onChange={(e) =>
                          handleSelectApplicantRole(req.id, e.target.value as TeamRole)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-mono text-foreground"
                      >
                        {isOwner && <option value="admin">ADMIN</option>}
                        <option value="editor">EDITOR (Automation)</option>
                        <option value="analyst">ANALYST (Read-Only Metrics)</option>
                        <option value="viewer">VIEWER (Restricted)</option>
                      </select>

                      <Button
                        size="sm"
                        onClick={() => handleApproveApplicant(req)}
                        className="gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Verify &amp; Approve</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectApplicant(req)}
                        className="gap-1.5 text-danger border-danger/30 hover:bg-danger/10"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </Button>
                    </div>
                  </div>

                  {/* Pre-Approval Automation Capability Matrix */}
                  <div className="pt-2 border-t border-border/50">
                    <div className="text-[10px] font-mono text-muted uppercase mb-2">
                      Grant Automation &amp; Workspace Capabilities
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {AUTOMATION_CAPABILITY_META.filter(
                        (c) => c.key !== 'admin_control' || isOwner,
                      ).map((cap) => {
                        const enabled = Boolean(draftPerms[cap.key]);
                        return (
                          <button
                            key={cap.key}
                            type="button"
                            onClick={() => handleToggleApplicantPerm(req.id, draftRole, cap.key)}
                            title={cap.description}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                              enabled
                                ? 'bg-primary/15 border-primary/50 text-primary font-semibold'
                                : 'bg-surface border-border text-muted hover:text-foreground'
                            }`}
                          >
                            {enabled ? (
                              <Check className="inline h-3 w-3 mr-1 -mt-px" aria-hidden="true" />
                            ) : (
                              <Plus className="inline h-3 w-3 mr-1 -mt-px" aria-hidden="true" />
                            )}
                            {cap.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Section 2: Verified Members & Automation Capability Control Matrix */}
      <Card className="border-border bg-surface">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary" />
            <span>Verified Members &amp; Automation Permission Matrix</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Master Owner retains supreme authority above all members. Toggle individual automation
            tools for each verified team member.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-3">
          {members.map((member) => {
            const perms = getMemberPermissions(member);
            const isMemberOwner = member.role === 'owner';

            return (
              <div
                key={member.id}
                className="p-3.5 rounded-xl border border-border bg-surface-elevated/30 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-9 h-9 rounded-full object-cover border border-border"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">{member.name}</span>
                        {isMemberOwner && (
                          <Badge variant="primary" className="text-[9px] font-mono gap-1">
                            <Crown className="w-2.5 h-2.5" />
                            MASTER OWNER
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-muted">{member.email}</div>
                    </div>
                  </div>

                  <div>
                    {isMemberOwner ? (
                      <span className="text-[11px] font-mono text-primary">
                        All Controls Locked (Owner)
                      </span>
                    ) : (
                      <select
                        aria-label={`Change role for ${member.email}`}
                        value={member.role}
                        onChange={(e) => handleChangeMemberRole(member, e.target.value as TeamRole)}
                        disabled={member.role === 'admin' && !isOwner}
                        className="px-2.5 py-1 rounded-lg border border-border bg-surface text-xs font-mono text-foreground"
                      >
                        {isOwner && <option value="admin">ADMIN</option>}
                        <option value="editor">EDITOR</option>
                        <option value="analyst">ANALYST</option>
                        <option value="viewer">VIEWER</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {AUTOMATION_CAPABILITY_META.map((cap) => {
                    const active = isMemberOwner ? true : Boolean(perms[cap.key]);
                    const locked = isMemberOwner || (cap.key === 'admin_control' && !isOwner);
                    return (
                      <button
                        key={cap.key}
                        type="button"
                        disabled={locked}
                        onClick={() => handleToggleMemberPermission(member, cap.key, !active)}
                        title={cap.description}
                        className={`px-2 py-1 rounded-md text-[10px] font-mono border transition-colors ${
                          active
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                            : 'bg-surface border-border text-muted'
                        } ${locked ? 'opacity-70 cursor-not-allowed' : 'hover:border-primary/60'}`}
                      >
                        {active ? 'ON • ' : 'OFF • '}
                        {cap.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Section 3: Company Security Policy & Gmail Allowlist */}
      <Card className="border-border bg-surface">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">
            Company Gate &amp; Pre-Approved Gmail Allowlist
          </CardTitle>
          <CardDescription className="text-xs">
            Emails or domains listed here pass automatically when signing in with Google, GitHub, or
            Gmail; everyone else is queued above.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-surface-elevated/40">
            <div>
              <div className="text-xs font-semibold text-foreground">
                Require Owner/Admin Verification Before New Members Join
              </div>
              <div className="text-[11px] text-muted">
                Recommended ON for strict company access control
              </div>
            </div>
            <Button
              size="sm"
              variant={requireApproval ? 'primary' : 'outline'}
              onClick={() => handleSavePolicy(!requireApproval, allowlist)}
            >
              {requireApproval ? 'Strict Gate: ON' : 'Strict Gate: OFF'}
            </Button>
          </div>

          <form onSubmit={handleAddAllowlist} className="flex gap-2">
            <Input
              value={allowEmailInput}
              onChange={(e) => setAllowEmailInput(e.target.value)}
              placeholder="teammate@gmail.com or @yourcompany.com"
              className="flex-1"
            />
            <Button type="submit" size="sm" className="gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Allow Email / Domain</span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {allowlist.map((item) => (
              <div
                key={item}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-elevated text-xs font-mono"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={`Remove ${item} from allowlist`}
                  onClick={() =>
                    handleSavePolicy(
                      requireApproval,
                      allowlist.filter((e) => e !== item),
                    )
                  }
                  className="text-muted hover:text-danger"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
