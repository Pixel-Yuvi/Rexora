import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import type { TeamRole } from '@/mocks';
import {
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';

export const TeamPage: React.FC = () => {
  const { team, inviteTeamMember, updateMemberRole, removeMember } = useDemoStore();
  const { addToast } = useToast();

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('editor');
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  const handleInvite = () => {
    if (!inviteEmail.trim()) {
      addToast({ type: 'error', title: 'Email Required', message: 'Enter a valid corporate email address.' });
      return;
    }
    const member = inviteTeamMember(inviteEmail, inviteRole, inviteName);
    const link = `https://app.rexora.io/invite?token=inv_${member.id}&ws=summit-agency`;
    setGeneratedLink(link);
    addToast({
      type: 'success',
      title: 'Invitation Dispatched',
      message: `Invitation generated for ${inviteEmail} with '${inviteRole}' permissions.`,
    });
  };

  const handleCopyLink = () => {
    if (generatedLink) {
      navigator.clipboard?.writeText(generatedLink);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
      addToast({ type: 'info', title: 'Link Copied', message: 'Invite link copied to clipboard.' });
    }
  };

  const handleRoleChange = (memberId: string, name: string, newRole: TeamRole) => {
    updateMemberRole(memberId, newRole);
    addToast({
      type: 'success',
      title: 'Role Updated',
      message: `${name}'s role was updated to '${newRole.toUpperCase()}'.`,
    });
  };

  const handleRemove = (memberId: string, name: string) => {
    removeMember(memberId);
    addToast({
      type: 'info',
      title: 'Member Removed',
      message: `${name} was removed from the workspace directory.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Team Members & Access Control (RBAC)
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            5 granular permission tiers • {team.length} members in Summit Agency
          </p>
        </div>

        <Button size="sm" onClick={() => {
          setGeneratedLink(null);
          setInviteModalOpen(true);
        }} className="gap-1.5 shadow-sm">
          <UserPlus className="h-3.5 w-3.5" />
          Invite Team Member
        </Button>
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
          <div key={item.role} className="p-3 rounded-xl border border-border bg-surface text-xs space-y-1">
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
              {team.map((member) => (
                <TableRow key={member.id} className="hover:bg-surface-elevated/40 transition-colors">
                  {/* Member Name & Email */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="w-9 h-9 rounded-full object-cover border border-border"
                      />
                      <div>
                        <div className="text-xs font-semibold text-foreground">{member.name}</div>
                        <div className="text-[11px] font-mono text-muted">{member.email}</div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Role Selector */}
                  <TableCell>
                    {member.role === 'owner' ? (
                      <Badge variant="primary" className="font-mono text-[10px] uppercase">
                        Owner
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
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Enabled</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Disabled</span>
                      </div>
                    )}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Badge variant={member.status === 'active' ? 'success' : 'outline'}>
                      {member.status.toUpperCase()}
                    </Badge>
                  </TableCell>

                  {/* Last Active */}
                  <TableCell>
                    <span className="text-xs font-mono text-muted">{member.lastActiveAt}</span>
                  </TableCell>

                  {/* Delete / Remove Action */}
                  <TableCell className="text-center">
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => handleRemove(member.id, member.name)}
                        className="p-1 hover:bg-danger/10 rounded text-muted hover:text-danger transition-colors"
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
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
                <label className="text-xs font-medium text-muted block mb-1">Corporate Email Address</label>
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
                  onChange={(e) => setInviteRole(e.target.value as TeamRole)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-xs font-mono text-foreground focus:outline-hidden"
                >
                  <option value="admin">Admin — Manage channels, workflows, and members</option>
                  <option value="editor">Editor — Compose, edit, and schedule approved posts</option>
                  <option value="analyst">Analyst — Read telemetry, run reports and exports</option>
                  <option value="viewer">Viewer — Read-only calendar and draft inspection</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <Button variant="outline" size="sm" onClick={() => setInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleInvite} className="gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  Generate Invite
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
                <Button size="sm" variant="outline" onClick={handleCopyLink} className="shrink-0 gap-1 text-xs">
                  {hasCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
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
    </div>
  );
};
