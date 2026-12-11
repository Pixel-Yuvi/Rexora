'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Clock, RefreshCw, LogOut, Ban } from 'lucide-react';

export const PendingApprovalPage: React.FC = () => {
  const { user, membership, accessStatus, refreshMembership, signOut } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const isRejected = accessStatus === 'rejected';

  useEffect(() => {
    if (accessStatus === 'approved' && user) {
      router.replace(`/app/${membership?.workspaceSlug || 'summit-agency'}/overview`);
    }
  }, [accessStatus, user, membership, router]);

  const handleRecheck = async () => {
    setChecking(true);
    try {
      await refreshMembership();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-lg border-border bg-surface">
        <CardHeader className="border-b border-border/60">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              {isRejected ? (
                <Ban className="w-5 h-5 text-danger" />
              ) : (
                <Clock className="w-5 h-5 text-warning" />
              )}
              <span>
                {isRejected
                  ? 'Company Access Denied / Revoked'
                  : 'Awaiting Owner & Admin Verification'}
              </span>
            </CardTitle>
            <Badge
              variant="outline"
              className={
                isRejected
                  ? 'border-danger/40 text-danger font-mono text-[10px]'
                  : 'border-warning/40 text-warning font-mono text-[10px]'
              }
            >
              {isRejected ? 'REJECTED' : 'PENDING APPROVAL'}
            </Badge>
          </div>
          <CardDescription className="text-xs">
            Rexora enforces strict company access control — only Owner-verified members may operate
            automation tools.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted">Signed-in Identity</span>
              <Badge variant="outline" className="font-mono text-[10px] uppercase">
                {user?.provider || 'email'}
              </Badge>
            </div>
            <div className="font-semibold text-foreground">{user?.fullName || 'Applicant'}</div>
            <div className="font-mono text-muted">{user?.email || 'No email'}</div>
          </div>

          <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/5 flex items-start gap-2.5 text-xs text-muted leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p>
              {isRejected
                ? 'Your account does not currently have permission to enter this company workspace. Contact your Workspace Owner if you believe this is a mistake.'
                : 'Your request has been logged for review. Once the Workspace Owner approves your email and assigns your automation capabilities in Admin Control, click "Check Approval Status" below.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {!isRejected && (
              <Button onClick={handleRecheck} disabled={checking} className="flex-1 gap-1.5">
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                <span>Check Approval Status</span>
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                signOut();
                router.replace('/login');
              }}
              className="gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
