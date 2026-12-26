'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { httpTeamService } from '@/adapters/http-api-adapter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { useAnimeStagger } from '@/lib/motion';
import { useProfileCustomization } from '@/lib/profile-customization';
import { CharacterProfileCard } from '@/components/profile/CharacterProfileCard';
import { ProfileCustomizerModal } from '@/components/profile/ProfileCustomizerModal';
import { StatusIndicator } from '@/components/ui/status-indicator';
import type { TeamMember, TeamRole } from '@/mocks';
import { UserPlus, ShieldCheck, ShieldAlert, Trash2, Copy, Check, Sparkles } from 'lucide-react';

export const TeamPage: React.FC = () => {
  const { team: demoTeam, inviteTeamMember, updateMemberRole, removeMember } = useDemoStore();
  const { authMode, user, membership, isOwnerOrAdmin } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { getProfile } = useProfileCustomization();
  const { addToast } = useToast();

  const isAuthenticated = authMode === 'authenticated';
  const canManageTeam = !isAuthenticated || isOwnerOrAdmin;

  const [liveTeam, setLiveTeam] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<Exclude<TeamRole, 'owner'>>('editor');
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [customizingId, setCustomizingId] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const loadTeam = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const members = await httpTeamService.listMembers(currentWorkspace.id);
      setLiveTeam(members);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace team directory.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id]);

  useEffect(() => {
    if (isAuthenticated) {
      loadTeam();
    } else {
      setLiveTeam([]);
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, loadTeam]);

  const team = isAuthenticated ? liveTeam : demoTeam;
  const featuredProfileId = isAuthenticated ? user?.id || 'usr_current' : 'usr_owner';
  const featuredName = isAuthenticated
    ? user?.fullName || user?.email || 'Workspace Member'
    : 'the owner';
  const featuredRoleLabel = isAuthenticated
    ? (membership?.role || 'viewer').toUpperCase()
    : 'OWNER';
  const myProfile = getProfile(featuredProfileId, featuredName);

  useAnimeStagger(pageRef, '[data-anime-stagger]', []);

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      addToast({
        type: 'error',
        title: 'Email Required',
        message: 'Enter a valid corporate email address.',
      });
      return;
    }
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://rexora-chi.vercel.app';
    if (!isAuthenticated) {
      const member = inviteTeamMember(inviteEmail, inviteRole, inviteName);
      const link = `${origin}/login?invite=inv_${member.id}&ws=${currentWorkspace.slug}`;
      setGeneratedLink(link);
      addToast({
        type: 'success',
        title: 'Invitation Dispatched',
        message: `Invitation generated for ${inviteEmail} with '${inviteRole}' permissions.`,
      });
      return;
    }

    setIsInviting(true);
    try {
      const created = (await httpTeamService.inviteMember(currentWorkspace.id, {
        email: inviteEmail.trim(),
        role: inviteRole,
      })) as unknown as { id?: string; token?: string; inviteUrl?: string };
      const inviteToken = created?.token || created?.id || 'pending';
      const link =
        created?.inviteUrl || `${origin}/login?invite=${inviteToken}&ws=${currentWorkspace.slug}`;
      setGeneratedLink(link);
      await loadTeam();
      addToast({
        type: 'success',
        title: 'Invitation Dispatched',
        message: `Invitation generated for ${inviteEmail} with '${inviteRole}' permissions.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Invitation Failed',
        message: err instanceof Error ? err.message : 'Unable to send workspace invitation.',
      });
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyLink = () => {
    if (generatedLink) {
      navigator.clipboard?.writeText(generatedLink);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
      addToast({ type: 'info', title: 'Link Copied', message: 'Invite link copied to clipboard.' });
    }
  };

  const handleRoleChange = async (memberId: string, name: string, newRole: TeamRole) => {
    if (!isAuthenticated) {
      updateMemberRole(memberId, newRole);
      addToast({
        type: 'success',
        title: 'Role Updated',
        message: `${name}'s role was updated to '${newRole.toUpperCase()}'.`,
      });
      return;
    }

    try {
      await httpTeamService.updateMemberRole(currentWorkspace.id, memberId, newRole);
      setLiveTeam((prev) => prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)));
      addToast({
        type: 'success',
        title: 'Role Updated',
        message: `${name}'s role was updated to '${newRole.toUpperCase()}'.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Role Update Failed',
        message: err instanceof Error ? err.message : 'Unable to update member role.',
      });
    }
  };

  const handleRemove = async (memberId: string, name: string) => {
    if (!isAuthenticated) {
      removeMember(memberId);
      addToast({
        type: 'info',
        title: 'Member Removed',
        message: `${name} was removed from the workspace directory.`,
      });
      return;
    }

    try {
      await httpTeamService.removeMember(currentWorkspace.id, memberId);
      setLiveTeam((prev) => prev.filter((m) => m.id !== memberId));
      addToast({
        type: 'info',
        title: 'Member Removed',
        message: `${name} was removed from the workspace directory.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Remove Failed',
        message: err instanceof Error ? err.message : 'Unable to remove workspace member.',
      });
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Team Members & Access Control (RBAC)
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            5 granular permission tiers • {team.length} members in {currentWorkspace.name}
          </p>
        </div>

        {canManageTeam && (
          <Button
            size="sm"
            onClick={() => {
              setGeneratedLink(null);
              setInviteModalOpen(true);
            }}
            className="gap-1.5 shadow-sm"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Invite Team Member
          </Button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger flex items-center justify-between gap-2"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={loadTeam} className="text-xs">
            Retry
          </Button>
        </div>
      )}

      {/* Featured Character Profile Card */}
      <div data-anime-stagger>
        <CharacterProfileCard
          profile={myProfile}
          roleLabel={featuredRoleLabel}
          onCustomize={() => setCustomizingId(featuredProfileId)}
        />
      </div>

      {/* Role Breakdown Info Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { role: 'Owner', desc: 'Full workspace authority, billing, deletion' },
          { role: 'Admin', desc: 'Manage channels, members, workflows' },
          { role: 'Editor', desc: 'Compose, edit, and schedule approved posts' },
          { role: 'Analyst', desc: 'Read analytics, export reports, audit logs' },
          { role: 'Viewer', desc: 'Read-only access to calendar and drafts' },
        ].map((item) => (
          <div
            key={item.role}
            className="p-3 rounded-xl border border-border bg-surface text-xs space-y-1"
          >
            <span className="font-bold text-foreground font-mono">{item.role}</span>
            <p className="text-muted text-[11px] leading-tight">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Team Table */}
      <Card className="border-border bg-surface overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">Active Directory</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-surface-elevated/60">
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead className="w-44">Workspace Role</TableHead>
                <TableHead className="w-36">2FA Security</TableHead>
                <TableHead className="w-36">Status</TableHead>
                <TableHead className="w-36">Last Active</TableHead>
                <TableHead className="w-16 text-center"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((member) => {
                const mp = getProfile(member.id, member.name);
                return (
                  <TableRow
                    key={member.id}
                    className="hover:bg-surface-elevated/40 transition-colors"
                  >
                    {/* Member Name & Email */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/15 text-xs font-semibold text-primary">
                          {mp.avatarUrl ? (
                            <img
                              src={mp.avatarUrl}
                              alt={mp.displayName || member.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (mp.displayName || member.name || 'M')
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((p) => p[0]?.toUpperCase() || '')
                              .join('')
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-foreground">
                              {mp.displayName || member.name}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-muted truncate">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Role Selector */}
                    <TableCell>
                      {member.role === 'owner' ? (
                        <Badge variant="primary" className="font-mono text-[10px] uppercase">
                          Owner
                        </Badge>
                      ) : !canManageTeam ? (
                        <Badge variant="outline" className="font-mono text-[10px] uppercase">
                          {member.role}
                        </Badge>
                      ) : (
                        <select
                          value={member.role}
                          onChange={(e) =>
                            handleRoleChange(member.id, member.name, e.target.value as TeamRole)
                          }
                          className="px-2.5 py-1 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground focus:outline-hidden"
                        >
                          <option value="admin">ADMIN</option>
                          <option value="editor">EDITOR</option>
                          <option value="analyst">ANALYST</option>
                          <option value="viewer">VIEWER</option>
                        </select>
                      )}
                    </TableCell>

                    {/* 2FA Status */}
                    <TableCell>
                      {member.twoFactorEnabled ? (
                        <div className="flex items-center gap-1.5 text-xs text-success font-mono">
                          <ShieldCheck className="w-4 h-4" />
                          <span>Enabled</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-warning font-mono">
                          <ShieldAlert className="w-4 h-4" />
                          <span>Disabled</span>
                        </div>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <StatusIndicator
                        status={member.status === 'active' ? 'active' : 'pending_approval'}
                        label={member.status === 'active' ? 'Active' : 'Invited'}
                      />
                    </TableCell>

                    {/* Last Active */}
                    <TableCell>
                      <span className="text-xs font-mono text-muted tabular-nums">
                        {member.lastActiveAt}
                      </span>
                    </TableCell>

                    {/* Style + Remove Action */}
                    <TableCell className="text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCustomizingId(member.id)}
                          className="p-1.5 hover:bg-primary/10 rounded text-muted hover:text-primary transition-colors"
                          title={`Customize ${mp.displayName || member.name} character & name`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                        {canManageTeam &&
                          member.role !== 'owner' &&
                          (!isAuthenticated ||
                            (member.id !== user?.id && member.email !== user?.email)) && (
                            <button
                              type="button"
                              onClick={() => handleRemove(member.id, member.name)}
                              className="p-1.5 hover:bg-danger/10 rounded text-muted hover:text-danger transition-colors"
                              title="Remove Member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {isLoading && team.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-xs font-mono text-muted">
                    Loading workspace members...
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Invite Member Modal */}
      <Modal
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite New Team Member"
        size="md"
      >
        <div className="space-y-4">
          {!generatedLink ? (
            <>
              <div>
                <label className="text-xs font-medium text-muted block mb-1">Full Name</label>
                <Input
                  placeholder="e.g. Jordan Lee"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1">
                  Corporate Email Address
                </label>
                <Input
                  type="email"
                  placeholder="jordan@summitagency.io"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1">Assigned Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as Exclude<TeamRole, 'owner'>)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-xs font-mono text-foreground focus:outline-hidden"
                >
                  <option value="admin">Admin — Manage channels, workflows, and members</option>
                  <option value="editor">
                    Editor — Compose, edit, and schedule approved posts
                  </option>
                  <option value="analyst">Analyst — Read telemetry, run reports and exports</option>
                  <option value="viewer">Viewer — Read-only calendar and draft inspection</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <Button variant="outline" size="sm" onClick={() => setInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleInvite} disabled={isInviting} className="gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  {isInviting ? 'Generating...' : 'Generate Invite'}
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Invitation Link Generated</h3>
              <p className="text-xs text-muted">
                Share this unique onboarding URL with {inviteEmail}. It expires in 7 days.
              </p>

              <div className="p-3 rounded-lg border border-border bg-surface-elevated flex items-center justify-between gap-2 text-xs font-mono">
                <span className="truncate text-primary">{generatedLink}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopyLink}
                  className="shrink-0 gap-1 text-xs"
                >
                  {hasCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {hasCopied ? 'Copied' : 'Copy'}
                </Button>
              </div>

              <Button size="sm" onClick={() => setInviteModalOpen(false)} className="w-full mt-2">
                Done
              </Button>
            </div>
          )}
        </div>
      </Modal>

      <ProfileCustomizerModal
        open={Boolean(customizingId)}
        onClose={() => setCustomizingId(null)}
        profileId={customizingId || featuredProfileId}
      />
    </div>
  );
};
