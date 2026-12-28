import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Database,
  FileWarning,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Security & Isolation',
  description:
    'Workspace-scoped row-level security, encrypted social tokens, TOTP two-factor auth, CSRF protection and provider-honest API errors.',
};

const LAYERS = [
  { layer: 'Layer 01', label: 'Edge & browser', detail: 'HttpOnly cookies · X-CSRF-Token · strict CSP' },
  { layer: 'Layer 02', label: 'API middleware', detail: 'JWT audience split · RBAC guards' },
  { layer: 'Layer 03', label: 'Database RLS', detail: 'Workspace-scoped PostgreSQL policies' },
  { layer: 'Layer 04', label: 'Token vault', detail: 'AES-256-GCM · 96-bit IV · auth tags' },
];

const CONTROLS = [
  {
    index: '01',
    title: 'PostgreSQL row-level security',
    detail:
      'Every workspace table enforces membership-scoped RLS policies alongside server-side workspace checks, so one tenant cannot read or mutate another tenant’s data.',
    icon: Database,
  },
  {
    index: '02',
    title: 'Separated access and refresh tokens',
    detail:
      'Access and refresh JWTs use distinct secrets and audiences, and sign-out records a revocation epoch so retired sessions stop working.',
    icon: KeyRound,
  },
  {
    index: '03',
    title: 'Encrypted social token envelopes',
    detail:
      'OAuth access and refresh tokens are encrypted at rest with authenticated AES-256-GCM envelopes using 96-bit IVs and 128-bit auth tags.',
    icon: Lock,
  },
  {
    index: '04',
    title: 'TOTP two-factor and CSRF checks',
    detail:
      'Enrolled TOTP challenges are bound to a short-lived signed pending token after primary auth, and cookie-backed mutations verify the X-CSRF-Token header.',
    icon: ShieldCheck,
  },
  {
    index: '05',
    title: 'Provider-honest integration boundaries',
    detail:
      'When a platform credential or transport is missing, the connector returns a typed error instead of fabricating a successful publish or synthetic analytics.',
    icon: FileWarning,
  },
];

export default function SecurityPage() {
  return (
    <div className="overflow-x-clip">
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <img
          src="/assets/marketing/architecture-slate-plate.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-70"
        />
        <div aria-hidden="true" className="aww-hero-scrim pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="max-w-3xl">
          <h1 className="font-heading text-[clamp(2.6rem,5.2vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.032em] text-foreground">
            Isolation enforced in code, not trust badges.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Rexora is a self-hostable Next.js app plus Express API backed by Supabase PostgreSQL.
            Tenant isolation, token encryption and session controls are enforced at the database,
            middleware and crypto layers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              Open live demo
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-elevated"
            >
              Compare deployment modes
            </Link>
          </div>
        </div>
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2">
                <div className="overflow-hidden rounded-xl bg-[#191E23]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#20272D] px-4 py-2.5">
                    <span className="text-xs font-medium text-[#98A4AD]">
                      Sign-in surface
                    </span>
                    <span className="rounded-full bg-[#69B6A2]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#A9DDD0]">
                      Real screen
                    </span>
                  </div>
                  <img
                    src="/assets/marketing/login-desktop.webp"
                    alt="Rexora sign-in screen with sandbox workspace entry"
                    className="aspect-[16/10] w-full object-cover object-top"
                    width={1440}
                    height={900}
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
              {LAYERS.map((l) => (
                <div
                  key={l.layer}
                  className="mkt-holo rounded-2xl border border-border bg-surface p-5"
                >
                  <span className="font-mono text-xs text-primary">
                    {l.layer}
                  </span>
                  <h2 className="mt-2 font-heading text-base font-medium text-foreground">
                    {l.label}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-muted">
                    {l.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground sm:text-[2.5rem] sm:leading-[1.1]">
            Five boundaries that hold when a tenant is untrusted.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONTROLS.map((ctrl) => (
            <article
              key={ctrl.title}
              className="mkt-holo mkt-reveal group relative overflow-hidden rounded-2xl border border-border bg-surface p-7 transition-colors hover:border-primary/25"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                  <ctrl.icon className="h-4 w-4" />
                </span>
                <span className="font-mono text-xs tracking-[0.22em] text-muted">
                  {ctrl.index}
                </span>
              </div>
              <h3 className="mt-6 font-heading text-lg font-medium text-foreground">
                {ctrl.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{ctrl.detail}</p>
            </article>
          ))}

          <article className="mkt-holo rounded-2xl border border-primary/20 bg-surface p-7">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.1] text-primary">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3 className="mt-6 font-heading text-lg font-medium text-foreground">
              What we do not claim
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/70" />
                <span>
                  This repository has not been certified against SOC 2, ISO 27001 or HIPAA. Do not
                  install a compliance badge until an independent audit exists.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/70" />
                <span>
                  Sandbox data never proves live OAuth works. Live posting depends on your own
                  provider apps and platform review.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/70" />
                <span>
                  Clipping and caption rendering run in your browser; nothing is uploaded to a
                  Rexora render server.
                </span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-surface-elevated p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-medium tracking-[-0.02em] text-foreground">
              Inspect the workspace without signing in.
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">
              The live demo runs on clearly labelled sample data in an isolated session.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl border border-border bg-surface-elevated px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-white/25 hover:bg-surface-active"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              Open live demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
