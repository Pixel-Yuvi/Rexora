'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { animate, createTimeline, stagger, utils } from 'animejs';
import { useAuth } from '@/app/providers/AuthProvider';
import { AuthProvidersStatus, authService } from '@/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatedTabs } from '@/components/ui/MotionPrimitives';
import {
  OrbitalPulseBadge,
  SparklineSvg,
  RadialProgressRing,
  prefersReducedMotion,
} from '@/lib/motion';
import { LUXURY_MOTION } from '@/lib/motion-tokens';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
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
  Smartphone,
} from 'lucide-react';

type AnimeAnim = ReturnType<typeof animate>;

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

const SUPABASE_CALLBACK_URL = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project-ref.supabase.co').replace(/\/$/, '')}/auth/v1/callback`;
const DIRECT_GOOGLE_CALLBACK_URL =
  'https://rexora-app.netlify.app/api/v1/auth/oauth/google/callback';

function sanitizeOAuthError(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, 260) : null;
}

/**
 * Ambient particle field for the left panel. GPU-only transform/opacity,
 * slow loop (~5-9s), fully disabled under prefers-reduced-motion.
 * Luxury spec: 5-9s duration, inOutSine ease, 320ms stagger
 */
const ParticleField: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = wrapRef.current;
    if (!el) return;
    const dots = el.querySelectorAll<HTMLElement>('[data-field-dot]');
    if (!dots.length) return;
    const anim = animate(dots, {
      translateX: () => utils.random(-14, 14),
      translateY: () => utils.random(-14, 14),
      opacity: [0.35, 0.55, 0.35],
      duration: () => utils.random(LUXURY_MOTION.particleField.duration[0], LUXURY_MOTION.particleField.duration[1]),
      ease: LUXURY_MOTION.particleField.ease,
      delay: stagger(320),
      loop: true,
      direction: 'alternate',
    });
    return () => {
      anim.pause();
    };
  }, []);

  const dots = [
    { left: '6%', top: '28%', w: 56, h: 56 },
    { left: '52%', top: '6%', w: 64, h: 64 },
    { left: '82%', top: '58%', w: 72, h: 72 },
    { left: '14%', top: '72%', w: 60, h: 60 },
    { left: '76%', top: '80%', w: 52, h: 52 },
    { left: '42%', top: '52%', w: 68, h: 68 },
  ];

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(900px circle at 18% -8%, rgba(176, 141, 87, 0.07), transparent 58%), radial-gradient(640px circle at 112% 28%, rgba(122, 122, 122, 0.05), transparent 52%)',
        }}
      />
      {dots.map((d, idx) => (
        <span
          key={idx}
          data-field-dot
          className="absolute rounded-full blur-[14px]"
          style={{
            left: d.left,
            top: d.top,
            width: `${d.w}px`,
            height: `${d.h}px`,
            backgroundColor:
              idx % 2 === 0 ? 'rgba(176, 141, 87, 0.10)' : 'rgba(122, 122, 122, 0.08)',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Input with an Anime.js floating label (luxury spec: 160ms outCubic).
 * Label lifts and tints to primary on focus or when a value is present.
 */
const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ id, label, type, value, onChange, placeholder, required, minLength, ...rest }, ref) => {
    const labelRef = useRef<HTMLLabelElement>(null);
    const [focused, setFocused] = useState(false);
    const floated = focused || value.length > 0;

    useEffect(() => {
      if (prefersReducedMotion() || !labelRef.current) return;
      const anim = animate(labelRef.current, {
        translateY: floated ? -10 : 0,
        scale: floated ? 0.86 : 1,
        color: floated ? 'var(--color-primary)' : 'var(--color-muted)',
        duration: LUXURY_MOTION.micro.duration,
        ease: LUXURY_MOTION.micro.ease,
      });
      return () => {
        anim.pause();
      };
    }, [floated]);

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={id}
          ref={labelRef}
          className="text-xs font-medium text-muted block origin-[left] select-none"
        >
          {label}
        </label>
        <Input
          ref={ref}
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
      </div>
    );
  },
);

AuthField.displayName = 'AuthField';

interface AuthFieldProps {
  id: string;
  label: string;
  value: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  className?: string;
  onChange: (value: string) => void;
}

/**
 * Magnetic hover scale (luxury spec: 130ms outCubic, scale 1.03) applied to an inner span so it never
 * fights the Button's own transition utilities.
 */
function useMagnetic() {
  const ref = useRef<HTMLSpanElement>(null);
  const anim = useRef<AnimeAnim | null>(null);
  const enter = useCallback(() => {
    if (prefersReducedMotion() || !ref.current) return;
    anim.current?.pause();
    anim.current = animate(ref.current, {
      scale: LUXURY_MOTION.magneticHover.scale,
      duration: LUXURY_MOTION.magneticHover.duration,
      ease: LUXURY_MOTION.magneticHover.ease,
    });
  }, []);
  const leave = useCallback(() => {
    if (prefersReducedMotion() || !ref.current) return;
    anim.current?.pause();
    anim.current = animate(ref.current, {
      scale: 1,
      duration: LUXURY_MOTION.magneticHover.duration,
      ease: LUXURY_MOTION.magneticHover.ease,
    });
  }, []);
  return { ref, anim, enter, leave };
}
export const LoginPage: React.FC = () => {
  const {
    signIn,
    signUp,
    sendMagicLink,
    requestPasswordReset,
    enterDemoSandbox,
    challengeTwoFactor,
    isLoading,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const stageRef = useRef<HTMLDivElement>(null);
  const formFlowRef = useRef<HTMLFormElement>(null);
  const capContainerRef = useRef<HTMLDivElement>(null);
  const capRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const iconRefs = useRef<Record<string, SVGSVGElement | null>>({});
  const errorRef = useRef<HTMLDivElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const {
    ref: submitInnerRef,
    anim: submitAnimRef,
    enter: submitEnter,
    leave: submitLeave,
  } = useMagnetic();
  const { ref: sandboxInnerRef, enter: sandboxEnter, leave: sandboxLeave } = useMagnetic();

  const [mode, setMode] = useState<'signin' | 'signup' | 'magic' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [twoFactorPending, setTwoFactorPending] = useState(false);
  const [twoFactorPendingToken, setTwoFactorPendingToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(() =>
    sanitizeOAuthError(searchParams?.get('oauth_error') ?? null),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [providers, setProviders] = useState<AuthProvidersStatus | null>(null);
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [activeCapability, setActiveCapability] = useState('clip');
  const [showOAuthDetails, setShowOAuthDetails] = useState(false);

  // Luxury Anime.js v4 entrance - 900ms cubic-bezier(0.16, 1, 0.3, 1) with 140ms stagger (max 5 items)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = stageRef.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>('[data-luxury-stagger]');
    if (!items.length) return;

    const tl = createTimeline({
      defaults: {
        duration: LUXURY_MOTION.entrance.duration,
        ease: LUXURY_MOTION.entrance.ease,
      },
    });
    tl.add(items, {
      opacity: [0, 1],
      translateY: [24, 0],
      delay: stagger(LUXURY_MOTION.stagger.delay, { start: 0 }),
    });
    return () => {
      tl.pause();
    };
  }, []);

  // Staggered entrance for capability cards (luxury spec)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = capContainerRef.current;
    if (!el) return;
    const items = el.querySelectorAll<HTMLElement>('[data-anime-stagger]');
    if (!items.length) return;
    const tl = createTimeline({
      defaults: {
        duration: LUXURY_MOTION.entrance.duration,
        ease: LUXURY_MOTION.entrance.ease,
      },
    });
    tl.add(items, {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(LUXURY_MOTION.stagger.delay, { start: 0 }),
    });
    return () => {
      tl.pause();
    };
  }, []);

  // Active capability selector pulse (luxury spec)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = iconRefs.current[activeCapability];
    if (!el) return;
    const anim = animate(el, {
      scale: [1, 1.1, 1] as const,
      duration: LUXURY_MOTION.capabilitySelector.duration,
      ease: LUXURY_MOTION.capabilitySelector.ease,
    });
    return () => {
      anim.pause();
    };
  }, [activeCapability]);

  // Submit button loading scale + magnetic hover (luxury spec)
  useEffect(() => {
    if (prefersReducedMotion() || !submitInnerRef.current) return;
    submitAnimRef.current?.pause();
    submitAnimRef.current = animate(submitInnerRef.current, {
      scale: isLoading ? LUXURY_MOTION.submitButton.loadingScale : 1,
      duration: LUXURY_MOTION.submitButton.duration,
      ease: LUXURY_MOTION.submitButton.ease,
    });
  }, [isLoading, submitAnimRef, submitInnerRef]);

  // Toast entrances (luxury spec)
  useEffect(() => {
    if (prefersReducedMotion() || !errorRef.current) return;
    const anim = animate(errorRef.current, {
      opacity: [0, 1],
      translateY: [16, 0],
      duration: LUXURY_MOTION.toastEntrance.duration,
      ease: LUXURY_MOTION.toastEntrance.ease,
    });
    return () => {
      anim.pause();
    };
  }, [error]);

  useEffect(() => {
    if (prefersReducedMotion() || !noticeRef.current) return;
    const anim = animate(noticeRef.current, {
      opacity: [0, 1],
      translateY: [16, 0],
      duration: LUXURY_MOTION.toastEntrance.duration,
      ease: LUXURY_MOTION.toastEntrance.ease,
    });
    return () => {
      anim.pause();
    };
  }, [notice]);

  // Purposeful mode-transition glide on Sign In / Sign Up / Magic Link (luxury spec)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = formFlowRef.current;
    if (!el) return;
    const anim = animate(el, {
      opacity: [0.45, 1],
      translateY: [8, 0],
      duration: LUXURY_MOTION.formTransition.duration,
      ease: LUXURY_MOTION.formTransition.ease,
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
    if (twoFactorPending) {
      await handleTwoFactorChallenge(e);
      return;
    }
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
          ? await signIn(email, password, rememberMe)
          : await signUp(email, password, fullName || email.split('@')[0] || 'Member');

      if (session.twoFactorRequired) {
        if (!session.twoFactorToken) {
          throw new Error('Server did not issue a valid two-factor challenge token.');
        }
        setTwoFactorPendingToken(session.twoFactorToken);
        setTwoFactorPending(true);
        setNotice(
          session.message || 'Enter the 6-digit code from your authenticator app to continue.',
        );
        return;
      }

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

  const handleTwoFactorChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      if (!twoFactorPendingToken) {
        throw new Error('Two-factor challenge expired. Please sign in again.');
      }
      const session = await challengeTwoFactor(twoFactorPendingToken, twoFactorToken, rememberMe);
      setTwoFactorPending(false);
      setTwoFactorPendingToken(null);
      if (session.accessStatus && session.accessStatus !== 'approved') {
        router.push('/pending-approval');
      } else {
        router.push(`/app/${session.membership?.workspaceSlug || 'summit-agency'}/overview`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Two-factor verification failed');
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
      {/* LEFT on Desktop / BELOW on Mobile: Quiet Obsidian Studio Showcase */}
      <aside
        ref={stageRef}
        className="order-2 lg:order-1 lg:col-span-6 relative overflow-hidden bg-[#0C0E13] border-t lg:border-t-0 lg:border-r border-border flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-12"
      >
        <ParticleField />

        {/* Top Wordmark */}
        <div data-luxury-stagger className="flex items-center justify-between">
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

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted">v1.0.0</span>
            <OrbitalPulseBadge className="h-6 w-6 shrink-0" />
          </div>
        </div>

        {/* Center Typography + Clean Hairline List */}
        <div className="my-10 lg:my-0 max-w-md space-y-8">
          <div data-luxury-stagger className="space-y-3">
            <h1 className="font-heading text-3xl sm:text-[2.5rem] font-bold tracking-tight leading-[1.08] text-foreground">
              Cut locally. Schedule everywhere.
            </h1>
            <p className="text-[15px] text-muted leading-relaxed max-w-[46ch]">
              Focused, zero-upload production control for teams shipping short-form video and
              multi-channel campaigns.
            </p>
          </div>

          <div data-luxury-stagger className="flex items-end justify-between gap-3 pt-2">
            <div className="flex-1 space-y-1">
              <p className="text-[11px] font-mono text-muted uppercase tracking-wider">
                Cut throughput
              </p>
              <SparklineSvg data={[11, 17, 14, 21, 26, 23, 30]} className="w-full" />
            </div>
            <div className="flex items-end gap-2">
              <RadialProgressRing percent={94} size={34} />
              <p className="text-[11px] font-mono text-muted uppercase tracking-wider">
                Local processing
              </p>
              <p className="text-sm font-semibold tabular-nums text-foreground">94%</p>
            </div>
          </div>

          <div
            ref={capContainerRef}
            data-luxury-stagger
            className="border-y border-border/80 divide-y divide-border/80"
          >
            {WORKFLOW_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              const isSelected = activeCapability === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  ref={(el) => {
                    capRefs.current[item.id] = el ?? null;
                  }}
                  onClick={() => setActiveCapability(item.id)}
                  className={`w-full text-left py-4 px-2 flex items-start gap-3.5 transition-colors ${
                    isSelected ? 'bg-[#12161E]' : 'hover:bg-[#101319]'
                  }`}
                >
                  <Icon
                    ref={(el) => {
                      iconRefs.current[item.id] = el ?? null;
                    }}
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
          data-luxury-stagger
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
        <div data-luxury-stagger className="w-full max-w-[400px]">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-6">
            {/* Heading + Segmented Mode Switcher */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
                  Command Deck Access
                </h2>
                <AnimatedTabs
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
                <AuthField
                  id="auth-fullname"
                  label="Full name"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Utkarsh"
                  required
                />
              )}

              <AuthField
                id="auth-email"
                label="Email address"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@company.com"
                required
              />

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
                  <AuthField
                    id="auth-password"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="��������"
                    minLength={mode === 'signup' ? 8 : 6}
                    required
                  />
                  {mode === 'signup' && <PasswordStrengthMeter value={password} />}
                </div>
              )}

              {mode === 'signin' && (
                <label className="flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-border bg-surface-elevated accent-primary"
                  />
                  Keep me signed in for 30 days
                </label>
              )}

              {twoFactorPending && (
                <div className="space-y-2.5 rounded-xl border border-primary/40 bg-primary/10 p-3">
                  <div className="flex items-center gap-2 text-primary">
                    <Smartphone className="w-4 h-4" />
                    <span className="text-xs font-semibold text-foreground">
                      Two-factor authentication
                    </span>
                  </div>
                  <Input
                    value={twoFactorToken}
                    onChange={(e) =>
                      setTwoFactorToken(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 12))
                    }
                    placeholder="6-digit code or recovery code"
                    required
                    autoFocus
                  />
                  <Button
                    type="button"
                    onClick={handleTwoFactorChallenge}
                    disabled={isLoading || twoFactorToken.trim().length < 5}
                    className="w-full h-10 text-xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isLoading ? 'Verifying�' : 'Verify & Continue'}</span>
                  </Button>
                </div>
              )}

              {error && (
                <div
                  ref={errorRef}
                  role="alert"
                  className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-danger text-xs font-mono leading-relaxed break-words [overflow-wrap:anywhere] transition-opacity duration-150"
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  ref={noticeRef}
                  aria-live="polite"
                  className="p-2.5 rounded-lg border border-primary/40 bg-primary/10 text-primary text-xs font-mono flex items-start gap-2 leading-relaxed transition-opacity duration-150"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{notice}</span>
                </div>
              )}

              <Button
                ref={submitBtnRef}
                type="submit"
                disabled={isLoading}
                className="w-full gap-2 h-10"
                onMouseEnter={submitEnter}
                onMouseLeave={submitLeave}
              >
                <span ref={submitInnerRef} className="inline-flex items-center gap-2">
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
                </span>
              </Button>
            </form>

            {/* Instant Safe Sandbox CTA */}
            <div className="pt-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={handleEnterSandbox}
                className="w-full gap-2 bg-surface-elevated border-border hover:bg-surface-active text-foreground h-10 text-xs"
                onMouseEnter={sandboxEnter}
                onMouseLeave={sandboxLeave}
              >
                <span ref={sandboxInnerRef} className="inline-flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 text-primary" />
                  <span>Enter Interactive Demo Sandbox (No Sign-Up)</span>
                </span>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
