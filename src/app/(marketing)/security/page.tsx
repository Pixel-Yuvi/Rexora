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
import {
  EditorialReveal,
  HeadlineMaskReveal,
  SpecularSpotlightCard,
} from '@/components/marketing/LuxuryMotionPrimitives';

export const metadata: Metadata = {
  title: 'Security & Isolation — Rexora',
  description:
    'Multi-tenant Row-Level Security, AES-256-GCM token encryption, TOTP 2FA, and strict API boundary controls.',
};

const LAYERS = [
  { layer: 'Layer 01', label: 'Edge & Browser', detail: 'HttpOnly Cookies · X-CSRF-Token · CSP' },
  { layer: 'Layer 02', label: 'API Middleware', detail: 'JWT Audience Split · RBAC Guards' },
  { layer: 'Layer 03', label: 'Database RLS', detail: 'Workspace-Scoped PostgreSQL Policies' },
  { layer: 'Layer 04', label: 'Token Vault', detail: 'AES-256-GCM · 96-bit IV · Auth Tags' },
];

const CONTROLS = [
  {
    index: '01',
    title: 'PostgreSQL Row-Level Security',
    detail:
      'Every workspace table enforces membership-scoped RLS policies and server-side workspace ID checks so tenants cannot read or mutate sibling data.',
    icon: Database,
  },
  {
    index: '02',
    title: 'Token Separation & Revocation',
    detail:
      'Access and refresh JWTs use distinct secrets, audiences (authenticated vs rexora-refresh), and persisted revocation epochs on sign-out.',
    icon: KeyRound,
  },
  {
    index: '03',
    title: 'AES-256-GCM Social Token Envelopes',
    detail:
      'OAuth access and refresh tokens are encrypted at rest with authenticated AES-256-GCM envelopes using 96-bit IVs and 128-bit auth tags.',
    icon: Lock,
  },
  {
    index: '04',
    title: 'Signed 2FA & CSRF Protection',
    detail:
      'Enrolled TOTP 2FA challenges require a short-lived signed pending token after primary auth, and cookie-backed mutations verify X-CSRF-Token.',
    icon: ShieldCheck,
  },
  {
    index: '05',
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
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
          Security Architecture
        </p>
        <HeadlineMaskReveal
          className="mt-4 sm:text-5xl lg:text-6xl"
          lines={[
            { text: 'Engineered for' },
            { text: 'verifiable isolation.', accent: true },
          ]}
        />
        <p className="mt-6 text-base leading-relaxed text-[#b6afa0] sm:text-lg">
          Security in Rexora is enforced at the database, API middleware, and token-crypto layers
          —never left as cosmetic UI badges.
        </p>
      </div>

      {/* Defense-in-Depth Architecture Strip */}
      <EditorialReveal className="mt-12">
        <div className="grid grid-cols-1 gap-3 rounded-[28px] border border-[#d4af6e]/22 bg-[#0a0b0e]/90 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {LAYERS.map((l) => (
            <div
              key={l.layer}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
                {l.layer}
              </span>
              <h2 className="mt-2 font-heading text-lg font-semibold text-[#f5f2ea]">{l.label}</h2>
              <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#9e978a]">
                {l.detail}
              </p>
            </div>
          ))}
        </div>
      </EditorialReveal>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {CONTROLS.map((ctrl, idx) => {
          const Icon = ctrl.icon;
          return (
            <EditorialReveal key={ctrl.title} delay={(idx % 4) * 0.06}>
              <SpecularSpotlightCard className="h-full p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af6e]/25 bg-[#d4af6e]/10 text-[#e7cfa0]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs tracking-[0.22em] text-[#8e877a]">
                    {ctrl.index}
                  </span>
                </div>
                <h2 className="mt-6 font-heading text-xl font-bold text-[#f5f2ea]">{ctrl.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#a8a194]">{ctrl.detail}</p>
              </SpecularSpotlightCard>
            </EditorialReveal>
          );
        })}
      </div>

      <EditorialReveal className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-[#d4af6e]/28 bg-[#0b0c0f]/92 p-8">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#f5f2ea]">
              Ready to test the workspace?
            </h2>
            <p className="mt-1 text-sm text-[#9e978a]">
              Sign in with your account or inspect the isolated Demo Workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl border border-[#d4af6e]/28 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-[#f5f2ea] hover:bg-[#d4af6e]/12"
            >
              Sign In
            </Link>
            <Link
              href="/app/summit-agency/overview"
              className="luxury-gold-btn rexora-sheen inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#0b0a08]"
            >
              Launch Demo Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </EditorialReveal>
    </div>
  );
}
