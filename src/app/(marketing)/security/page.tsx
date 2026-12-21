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
  title: 'Security & Isolation — Rexora',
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
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Security architecture
          </div>
          <h1 className="mt-6 font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[#F2F5F7] sm:text-6xl">
            Isolation enforced in code, not{' '}
            <span className="mkt-energy-text bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
              trust badges.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
            Rexora is a self-hostable Next.js app plus Express API backed by Supabase PostgreSQL.
            Tenant isolation, token encryption and session controls are enforced at the database,
            middleware and crypto layers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
            >
              Open live demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-[#F2F5F7] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              Compare deployment modes
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.07] bg-[#0A0C10]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7C8798]">
                    Sign-in surface
                  </span>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
              {LAYERS.map((l) => (
                <div
                  key={l.layer}
                  className="mkt-holo rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-5"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                    {l.layer}
                  </span>
                  <h2 className="mt-2 font-heading text-base font-semibold text-[#F2F5F7]">
                    {l.label}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#8A94A3]">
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
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
            Controls
          </p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-[2.5rem] sm:leading-[1.1]">
            Five boundaries that hold when a tenant is untrusted.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONTROLS.map((ctrl) => (
            <article
              key={ctrl.title}
              className="mkt-holo mkt-reveal group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-7 transition-colors hover:border-emerald-400/25"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
                  <ctrl.icon className="h-4 w-4" />
                </span>
                <span className="font-mono text-xs tracking-[0.22em] text-[#5B6573]">
                  {ctrl.index}
                </span>
              </div>
              <h3 className="mt-6 font-heading text-lg font-semibold text-[#F2F5F7]">
                {ctrl.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{ctrl.detail}</p>
            </article>
          ))}

          <article className="mkt-holo rounded-2xl border border-emerald-400/20 bg-[#0D1512] p-7">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/[0.1] text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3 className="mt-6 font-heading text-lg font-semibold text-[#F2F5F7]">
              What we do not claim
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#98A2B3]">
              <li className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" />
                <span>
                  This repository has not been certified against SOC 2, ISO 27001 or HIPAA. Do not
                  install a compliance badge until an independent audit exists.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-2 w-1 shrink-0 rounded-full bg-emerald-400/70" />
                <span>
                  Sandbox data never proves live OAuth works. Live posting depends on your own
                  provider apps and platform review.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" />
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
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0D1512] via-[#0A1220] to-[#0C0F14] p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-[#F2F5F7]">
              Inspect the workspace without signing in.
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[#A7B0BD]">
              The live demo runs on clearly labelled sample data in an isolated session.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-[#F2F5F7] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
            >
              Open live demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
