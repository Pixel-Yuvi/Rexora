import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Database, FileWarning, KeyRound, Lock, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Security & Isolation — Rexora',
  description:
    'Multi-tenant Row-Level Security, AES-256-GCM token encryption, TOTP 2FA, and strict API boundary controls.',
};

const CONTROLS = [
  {
    title: 'PostgreSQL Row-Level Security',
    detail:
      'Every workspace table enforces membership-scoped RLS policies and server-side workspace ID checks so tenants cannot read or mutate sibling data.',
    icon: Database,
  },
  {
    title: 'Token Separation & Revocation',
    detail:
      'Access and refresh JWTs use distinct secrets, audiences (authenticated vs rexora-refresh), and persisted revocation epochs on sign-out.',
    icon: KeyRound,
  },
  {
    title: 'AES-256-GCM Social Token Envelopes',
    detail:
      'OAuth access and refresh tokens are encrypted at rest with authenticated AES-256-GCM envelopes using 96-bit IVs and 128-bit auth tags.',
    icon: Lock,
  },
  {
    title: 'Signed 2FA & CSRF Protection',
    detail:
      'Enrolled TOTP 2FA challenges require a short-lived signed pending token after primary auth, and cookie-backed mutations verify X-CSRF-Token.',
    icon: ShieldCheck,
  },
  {
    title: 'Honest Integration Boundaries',
    detail:
      'Unconfigured social provider transports fail explicitly with documented HTTP 501/503 responses instead of persisting synthetic analytics.',
    icon: FileWarning,
  },
];

export default function SecurityPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          Security Architecture
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Engineered for tenant isolation and verifiable trust.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
          Security in Rexora is enforced at the database, API middleware, and token-crypto layers
          —never left as cosmetic UI badges.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CONTROLS.map((ctrl) => {
          const Icon = ctrl.icon;
          return (
            <div
              key={ctrl.title}
              className="rounded-3xl border border-white/10 bg-[#0b100e] p-7"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">{ctrl.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{ctrl.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#0b100e] p-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Ready to test the workspace?
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Sign in with your account or inspect the isolated Demo Workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Sign In
          </Link>
          <Link
            href="/app/summit-agency/overview"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-zinc-950 hover:brightness-110"
          >
            Launch Demo Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
