import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserPlus, ShieldCheck } from 'lucide-react';

export const TeamPage: React.FC = () => {
  const members = [
    { name: 'Sarah Jenkins', email: 'sarah@summitagency.com', role: 'Owner', has2FA: true, active: 'Active now' },
    { name: 'Marcus Vance', email: 'marcus@summitagency.com', role: 'Admin', has2FA: true, active: '12m ago' },
    { name: 'Elena Rostova', email: 'elena@summitagency.com', role: 'Editor', has2FA: true, active: '1h ago' },
    { name: 'David Kim', email: 'david@summitagency.com', role: 'Editor', has2FA: false, active: '3h ago' },
    { name: 'David Chen', email: 'david@nomadgear.com', role: 'Viewer (Client)', has2FA: true, active: 'Yesterday' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Team & Role Governance
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            5 members in Summit Agency • 5 of 15 seats occupied
          </p>
        </div>
        <Button size="sm" className="gap-1.5 shadow-sm">
          <UserPlus className="h-3.5 w-3.5" />
          Invite Collaborator
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Assigned Role</TableHead>
              <TableHead>Two-Factor Auth</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar fallback={m.name.split(' ').map(n=>n[0]).join('')} size="sm" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{m.name}</p>
                      <p className="text-[10px] font-mono text-muted">{m.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={m.role === 'Owner' ? 'default' : m.role === 'Admin' ? 'success' : 'neutral'}>
                    {m.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  {m.has2FA ? (
                    <span className="flex items-center gap-1 text-xs text-success font-medium">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Enabled
                    </span>
                  ) : (
                    <span className="text-xs text-muted">Disabled</span>
                  )}
                </TableCell>
                <TableCell className="text-xs font-mono text-muted">{m.active}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" className="h-8 text-xs">
                    Configure
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
