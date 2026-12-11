'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { animate, createTimeline, stagger } from 'animejs';
import { useAuth } from '@/app/providers/AuthProvider';
import { AuthProvidersStatus, authService } from '@/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatedTabs } from '@/components/ui/MotionPrimitives';
import { prefersReducedMotion } from '@/lib/motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Copy,
  KeyRound,
  Mail,
  Play,
  Scissors,
  ShieldCheck,
} from 'lucide-react';

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
    />
  </svg>
);

const GitHubIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 fill-current" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
  </svg>
);

const WORKFLOW_CAPABILITIES = [
  {
    id: 'clip',
    title: 'Local Clipper Engine',
    detail: '100ms speech-boundary cutting, 9:16 crop & burned subtitles directly on-device.',
    icon: Scissors,
  },
  {
    id: 'queue',
    title: 'Editorial Queue',
    detail: 'Unified release calendar, device previews & multi-channel publishing.',
    icon: Calendar,
  },
  {
    id: 'gate',
    title: 'Workspace Gate',
    detail: 'Owner-verified member approvals & scoped OAuth credentials.',
    icon: ShieldCheck,
  },
];

const SUPABASE_CALLBACK_URL = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kndyzyvzsflqywygqgep.supabase.co').replace(/\/$/, '')}/auth/v1/callback`;
const DIRECT_GOOGLE_CALLBACK_URL =
  'https://rexora-app.netlify.app/api/v1/auth/oauth/google/callback';

function sanitizeOAuthError(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, 260) : null;
}

export const LoginPage: React.FC = () => {
  const { signIn, signUp, sendMagicLink, requestPasswordReset, enterDemoSandbox, isLoading } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const stageRef = useRef<HTMLDivElement>(null);
  const formFlowRef = useRef<HTMLFormElement>(null);

  const [mode, setMode] = useState<'signin' | 'signup' | 'magic' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(() =>
    sanitizeOAuthError(searchParams?.get('oauth_error') ?? null),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [providers, setProviders] = useState<AuthProvidersStatus | null>(null);
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [activeCapability, setActiveCapability] = useState('clip');
  const [showOAuthDetails, setShowOAuthDetails] = useState(false);

  // Subtle Anime.js v4 settle from full legibility (exponential ease-out, zero blank flash)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = stageRef.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>('[data-gate-stagger]');
    if (!items.length) return;

    const tl = createTimeline({ defaults: { duration: 200, ease: 'outCubic' } });
    tl.add(items, {
      opacity: [0.94, 1],
      translateY: [6, 0],
      delay: stagger(20, { start: 0 }),
    });
    return () => {
      tl.pause();
    };
  }, []);

  // Purposeful mode-transition glide on Sign In / Sign Up / Magic Link
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = formFlowRef.current;
    if (!el) return;
    const anim = animate(el, {
      opacity: [0.45, 1],
      translateY: [5, 0],
      duration: 180,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [mode]);

  useEffect(() => {
    let mounted = true;
    authService
      .getProviders()
      .then((res) => {
        if (mounted) setProviders(res);
      })
      .catch(() => {
        // Ignore offline/local static probe
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    try {
      if (mode === 'magic') {
        const res = await sendMagicLink(email);
        setNotice(res.message);
        return;
      }

      if (mode === 'reset') {
        const res = await requestPasswordReset(email);
        setNotice(res.message);
        return;
      }

      const session =
        mode === 'signin'
          ? await signIn(email, password)
          : await signUp(email, password, fullName || email.split('@')[0] || 'Member');

      if (session.requiresEmailConfirmation) {
        setNotice(
          session.message || 'Check your email inbox for a verification link before signing in.',
        );
        return;
      }

      if (session.accessStatus && session.accessStatus !== 'approved') {
        router.push('/pending-approval');
      } else {
        router.push(`/app/${session.membership?.workspaceSlug || 'summit-agency'}/overview`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  const handleOAuthRedirect = (
    provider: 'google' | 'github',
    intent: 'login' | 'authorize' = 'login',
  ) => {
    setError(null);
    window.location.assign(authService.getOAuthStartUrl(provider, intent));
  };

  const handleEnterSandbox = () => {
    enterDemoSandbox();
    router.push('/app/summit-agency/overview');
  };

  const handleCopyCallback = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_CALLBACK_URL);
      setCopiedCallback(true);
      setTimeout(() => setCopiedCallback(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const showGoogleHelper =
    showOAuthDetails || Boolean(error && error.toLowerCase().includes('google'));

  return (
    <div
      ref={stageRef}
      className="min-h-screen bg-background text-foreground grid grid-cols-1 lg:grid-cols-12"
    >
      {/* LEFT on Desktop / BELOW on Mobile: Quiet Obsidian Studio Showcase (Zero nested cards / zero section numbers) */}
      <aside className="order-2 lg:order-1 lg:col-span-6 bg-[#0C0E13] border-t lg:border-t-0 lg:border-r border-border flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
        {/* Top Wordmark */}
        <div data-gate-stagger className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-surface-elevated border border-border flex items-center justify-center p-1.5">
              <img
                src="/assets/branding/rexora-mark.svg"
                alt="Rexora Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-sm font-semibold tracking-tight text-foreground leading-none">
                Rexora
              </span>
              <span className="text-xs text-muted mt-0.5">Media Studio</span>
            </div>
          </div>

          <span className="text-xs font-mono text-muted">v1.3</span>
        </div>

        {/* Center Typography + Clean Hairline List (Impeccable anti-card-in-card grammar) */}
        <div className="my-10 lg:my-0 max-w-md space-y-8">
          <div data-gate-stagger className="space-y-3">
            <h1 className="font-heading text-3xl sm:text-[2.5rem] font-bold tracking-tight leading-[1.08] text-foreground">
              Cut locally. Schedule everywhere.
            </h1>
            <p className="text-[15px] text-muted leading-relaxed max-w-[46ch]">
              Focused, zero-upload production control for teams shipping short-form video and
              multi-channel campaigns.
            </p>
          </div>

          <div data-gate-stagger className="border-y border-border/80 divide-y divide-border/80">
            {WORKFLOW_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              const isSelected = activeCapability === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCapability(item.id)}
                  className={`w-full text-left py-4 px-2 flex items-start gap-3.5 transition-colors ${
                    isSelected ? 'bg-[#12161E]' : 'hover:bg-[#101319]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 mt-1 transition-colors ${
                      isSelected ? 'text-primary' : 'text-muted'
                    }`}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-heading text-sm font-semibold text-foreground">
                      {item.title}
                    </div>
                    <p className="text-[13px] text-muted leading-relaxed">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Footer */}
        <div
          data-gate-stagger
          className="flex items-center justify-between text-xs text-muted pt-4"
        >
          <span>Local WebCodecs MP4 &middot; Scoped Access Control</span>
          <button
            type="button"
            onClick={handleEnterSandbox}
            className="text-primary font-medium hover:underline"
          >
            Try Sandbox &rarr;
          </button>
        </div>
      </aside>

      {/* RIGHT on Desktop / FIRST on Mobile: Focused Access Gate */}
      <main className="order-1 lg:order-2 lg:col-span-6 flex items-center justify-center px-6 py-8 sm:px-10 bg-background">
        <div data-gate-stagger className="w-full max-w-[400px]">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-6">
            {/* Heading + Segmented Mode Switcher */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
                  Command Deck Access
                </h2>
                <AnimatedTabs
                  layoutId="login-auth-mode"
                  value={mode}
                  onChange={(nextMode) => {
                    setMode(nextMode);
                    setError(null);
                    setNotice(null);
                  }}
                  options={[
                    { id: 'signin', label: 'Sign In' },
                    { id: 'signup', label: 'Sign Up' },
                    { id: 'magic', label: 'Link' },
                    { id: 'reset', label: 'Reset' },
                  ]}
                />
              </div>
              <p className="text-[13px] text-muted">
                {mode === 'signin'
                  ? 'Sign in with your workspace account or OAuth identity.'
                  : mode === 'signup'
                    ? 'Request workspace access for your team profile.'
                    : mode === 'reset'
                      ? 'Request a secure password reset email for your account.'
                      : 'Receive a passwordless sign-in link via email.'}
              </p>
            </div>

            {/* OAuth Providers */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthRedirect('google', 'login')}
                  className="w-full gap-2 justify-center bg-surface-elevated border-border hover:bg-surface-active text-[13px] h-10"
                >
                  <GoogleIcon />
                  <span>Google</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthRedirect('github', 'login')}
                  className="w-full gap-2 justify-center bg-surface-elevated border-border hover:bg-surface-active text-[13px] h-10"
                >
                  <GitHubIcon />
                  <span>GitHub</span>
                </Button>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => handleOAuthRedirect('google', 'authorize')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-primary" />
                  <span>Authorize YouTube Channel Sync</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowOAuthDetails((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-mono text-muted hover:text-foreground transition-colors"
                >
                  <span>{providers?.google.configured ? 'OAuth Ready' : 'Setup'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showGoogleHelper ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>
            </div>

            {showGoogleHelper && (
              <div className="p-3 rounded-xl border border-border bg-surface-elevated text-xs space-y-2.5">
                <div className="font-medium text-foreground">
                  {providers?.google.configured
                    ? 'Google & GitHub OAuth are configured'
                    : 'Where to paste your Google Client ID & Secret'}
                </div>
                {!providers?.google.configured && (
                  <div className="text-muted leading-relaxed space-y-1.5">
                    <p>
                      <span className="font-medium text-foreground">Option 1 (Supabase):</span>{' '}
                      Authentication &rarr; Sign In / Providers &rarr; Google &rarr; paste Client ID
                      &amp; Secret + Callback URL below.
                    </p>
                    <p>
                      <span className="font-medium text-foreground">
                        Option 2 (Netlify Direct):
                      </span>{' '}
                      Set{' '}
                      <code className="text-[11px] font-mono text-foreground">
                        GOOGLE_CLIENT_ID
                      </code>{' '}
                      &amp;{' '}
                      <code className="text-[11px] font-mono text-foreground">
                        GOOGLE_CLIENT_SECRET
                      </code>{' '}
                      in Netlify Env Variables &amp; add{' '}
                      <code className="text-[11px] font-mono text-foreground break-all">
                        {DIRECT_GOOGLE_CALLBACK_URL}
                      </code>{' '}
                      in Google Cloud Console.
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 bg-background px-2.5 py-1.5 rounded-lg border border-border">
                  <code className="text-[11px] font-mono text-muted truncate">
                    {SUPABASE_CALLBACK_URL}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyCallback}
                    className="shrink-0 text-xs font-mono text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedCallback ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            )}

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-border" />
              <span className="px-3 text-[11px] font-mono text-muted uppercase">
                Or continue with email
              </span>
              <div className="flex-grow border-t border-border" />
            </div>

            {/* Email / Password Form with Anime.js step flow */}
            <form ref={formFlowRef} onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="text-xs font-medium text-muted block mb-1.5"
                  >
                    Full name
                  </label>
                  <Input
                    id="auth-fullname"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Utkarsh"
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="text-xs font-medium text-muted block mb-1.5">
                  Email address
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                />
              </div>

              {mode !== 'magic' && mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-password" className="text-xs font-medium text-muted block">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setError(null);
                          setNotice(null);
                        }}
                        className="text-[11px] text-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <Input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={mode === 'signup' ? 8 : 6}
                    required
                  />
                </div>
              )}

              {error && (
                <div className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-danger text-xs font-mono leading-relaxed break-words [overflow-wrap:anywhere]">
                  {error}
                </div>
              )}

              {notice && (
                <div className="p-2.5 rounded-lg border border-primary/40 bg-primary/10 text-primary text-xs font-mono flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{notice}</span>
                </div>
              )}

              <Button type="submit" disabled={isLoading} className="w-full gap-2 h-10">
                {mode === 'magic' ? (
                  <>
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Sign-In Link</span>
                  </>
                ) : mode === 'reset' ? (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Send Password Reset Link</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </Button>
            </form>

            {/* Instant Safe Sandbox CTA */}
            <div className="pt-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={handleEnterSandbox}
                className="w-full gap-2 bg-surface-elevated border-border hover:bg-surface-active text-foreground h-10 text-xs"
              >
                <Play className="w-3.5 h-3.5 text-primary" />
                <span>Enter Interactive Demo Sandbox (No Sign-Up)</span>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
