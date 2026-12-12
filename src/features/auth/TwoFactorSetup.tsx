'use client';

import * as React from 'react';
import { CheckCircle2, Copy, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * TOTP enrollment UI: shows the otpauth URI, secret, backup codes and a
 * verify step. After a valid TOTP code the account has 2FA enabled.
 */
export const TwoFactorSetup: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const { setupTwoFactor, verifyTwoFactor, isLoading } = useAuth();
  const [secret, setSecret] = React.useState('');
  const [otpauthUri, setOtpauthUri] = React.useState('');
  const [recoveryCodes, setRecoveryCodes] = React.useState<string[]>([]);
  const [token, setToken] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    setupTwoFactor()
      .then((result) => {
        if (!mounted) return;
        setSecret(result.secret);
        setOtpauthUri(result.otpauthUri);
        setRecoveryCodes(result.recoveryCodes);
      })
      .catch((err) => {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to start setup');
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await verifyTwoFactor(token.trim());
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  };

  return (
    <div className="space-y-4" data-anime-stagger>
      <div className="flex items-center gap-2 text-primary">
        <ShieldCheck className="w-4 h-4" />
        <span className="text-sm font-semibold text-foreground">Two-Factor Authentication</span>
      </div>

      <p className="text-[13px] text-muted leading-relaxed">
        Scan the URI with any TOTP authenticator (Google Authenticator, 1Password, Authy), or
        manually enter the secret below.
      </p>

      <div className="rounded-xl border border-border bg-surface-elevated p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <code className="text-[11px] font-mono text-muted break-all">{otpauthUri}</code>
          <button
            type="button"
            onClick={() => handleCopy(otpauthUri)}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-mono text-primary hover:underline"
          >
            <Copy className="w-3 h-3" />
            {copied === otpauthUri ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <code className="text-[11px] font-mono tracking-wider text-foreground">{secret}</code>
          <button
            type="button"
            onClick={() => handleCopy(secret)}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-mono text-primary hover:underline"
          >
            <Copy className="w-3 h-3" />
            {copied === secret ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface-elevated p-3">
        <p className="text-[11px] font-medium uppercase tracking-widest text-muted mb-1.5">
          Backup codes
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {recoveryCodes.map((code) => (
            <code key={code} className="text-[11px] font-mono text-foreground">
              {code}
            </code>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted leading-relaxed">
          Store these safely. Each recovery code can be used once to sign in if your authenticator
          is unavailable.
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-2.5">
        <label htmlFor="2fa-token" className="text-xs font-medium text-muted block">
          Enter the 6-digit code from your authenticator
        </label>
        <Input
          id="2fa-token"
          inputMode="numeric"
          value={token}
          onChange={(e) => setToken(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
          placeholder="••••••"
          required
        />
        {error && (
          <div className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-danger text-xs font-mono break-words [overflow-wrap:anywhere]">
            {error}
          </div>
        )}
        <Button type="submit" disabled={isLoading} className="w-full h-10">
          <CheckCircle2 className="w-4 h-4" />
          <span>{isLoading ? 'Verifying…' : 'Verify & Enable'}</span>
        </Button>
      </form>
    </div>
  );
};
