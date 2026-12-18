'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertTriangle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { OrbitalPulseBadge } from '@/lib/motion';

export const AuthCallbackPage: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { completeOAuthCode, completeSupabaseSession, challengeTwoFactor, updatePassword } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [twoFactorPendingToken, setTwoFactorPendingToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [verifyingTwoFactor, setVerifyingTwoFactor] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [recoveryDone, setRecoveryDone] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [redirectPath, setRedirectPath] = useState('/app/summit-agency/overview');

  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const runCallback = async () => {
      const oauthError =
        searchParams?.get('oauth_error') ||
        searchParams?.get('error_description') ||
        searchParams?.get('error');
      if (oauthError) {
        setError(oauthError);
        return;
      }

      const authCode = searchParams?.get('auth_code');
      if (authCode) {
        try {
          window.history.replaceState(null, '', window.location.pathname);
          const session = await completeOAuthCode(authCode);
          if (session.twoFactorRequired && session.twoFactorToken) {
            setTwoFactorPendingToken(session.twoFactorToken);
            return;
          }
          if (session.accessStatus && session.accessStatus !== 'approved') {
            router.replace('/pending-approval');
          } else {
            router.replace(`/app/${session.membership?.workspaceSlug || 'summit-agency'}/overview`);
          }
          return;
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to complete OAuth login');
          return;
        }
      }

      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const hashError = hashParams.get('error_description') || hashParams.get('error');
      if (hashError) {
        setError(hashError);
        return;
      }

      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token') || undefined;
      const flowType = searchParams?.get('type') || hashParams.get('type');
      if (window.location.hash) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`,
        );
      }
      if (accessToken) {
        try {
          const session = await completeSupabaseSession(accessToken, refreshToken);
          if (session.twoFactorRequired && session.twoFactorToken) {
            setTwoFactorPendingToken(session.twoFactorToken);
            if (flowType === 'recovery') {
              setIsRecoveryMode(true);
            }
            return;
          }
          const nextDest =
            session.accessStatus && session.accessStatus !== 'approved'
              ? '/pending-approval'
              : `/app/${session.membership?.workspaceSlug || 'summit-agency'}/overview`;
          if (flowType === 'recovery') {
            setRedirectPath(nextDest);
            setIsRecoveryMode(true);
            return;
          }
          router.replace(nextDest);
          return;
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Failed to verify Supabase authentication session',
          );
          return;
        }
      }

      const pkceCode = searchParams?.get('code');
      if (pkceCode) {
        setError(
          'Received a PKCE authorization code without a client verifier. Ensure Supabase Auth flow uses implicit tokens or retry Sign In.',
        );
        return;
      }

      setError('No authorization code or session token was found in callback URL.');
    };

    runCallback();
  }, [searchParams, completeOAuthCode, completeSupabaseSession, router]);

  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorPendingToken) {
      setError('Two-factor challenge expired. Please sign in again.');
      return;
    }
    setError(null);
    setVerifyingTwoFactor(true);
    try {
      const session = await challengeTwoFactor(twoFactorPendingToken, twoFactorCode, false);
      const nextDest =
        session.accessStatus && session.accessStatus !== 'approved'
          ? '/pending-approval'
          : `/app/${session.membership?.workspaceSlug || 'summit-agency'}/overview`;
      setTwoFactorPendingToken(null);
      if (isRecoveryMode) {
        setRedirectPath(nextDest);
        return;
      }
      router.replace(nextDest);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Two-factor verification failed');
    } finally {
      setVerifyingTwoFactor(false);
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUpdatingPassword(true);
    try {
      await updatePassword(newPassword);
      setRecoveryDone(true);
      setTimeout(() => router.replace(redirectPath), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-background spatial-canvas text-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-border bg-surface">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2.5">
            {error ? (
              <AlertTriangle className="w-4 h-4 text-danger" />
            ) : isRecoveryMode ? (
              <KeyRound className="w-4 h-4 text-primary" />
            ) : (
              <OrbitalPulseBadge className="w-6 h-6" />
            )}
            <span>
              {error
                ? 'Authentication Error'
                : twoFactorPendingToken
                  ? 'Two-Factor Verification Required'
                  : isRecoveryMode
                    ? 'Set New Password'
                    : 'Verifying Identity & Access Gate'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 space-y-4">
          {error ? (
            <>
              <div className="p-3 rounded-lg border border-danger/40 bg-danger/10 text-danger text-xs font-mono leading-relaxed">
                {error}
              </div>
              <Button onClick={() => router.replace('/login')} className="w-full">
                Return to Sign In
              </Button>
            </>
          ) : twoFactorPendingToken ? (
            <form onSubmit={handleTwoFactorSubmit} className="space-y-3">
              <p className="text-xs text-muted">
                Enter the 6-digit code from your authenticator app or a single-use recovery code to finish signing in.
              </p>
              <Input
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="6-digit TOTP or recovery code"
                required
              />
              <Button type="submit" disabled={verifyingTwoFactor} className="w-full">
                {verifyingTwoFactor ? 'Verifying...' : 'Verify & Continue'}
              </Button>
            </form>
          ) : isRecoveryMode ? (
            recoveryDone ? (
              <div className="p-3 rounded-lg border border-primary/40 bg-primary/10 text-primary text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Password updated! Redirecting to workspace...</span>
              </div>
            ) : (
              <form onSubmit={handlePasswordResetSubmit} className="space-y-3">
                <p className="text-xs text-muted">
                  Choose a strong new password (minimum 8 characters) for your Rexora account.
                </p>
                <Input
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  required
                />
                <Button type="submit" disabled={updatingPassword} className="w-full">
                  {updatingPassword ? 'Updating...' : 'Update Password & Continue'}
                </Button>
              </form>
            )
          ) : (
            <div className="flex items-center gap-3 text-xs font-mono text-muted py-4">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span>Completing session verification &amp; checking workspace approval...</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
