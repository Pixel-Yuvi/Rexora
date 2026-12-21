import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, KeyRound, ShieldAlert } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Channels Hub — Rexora',
  description:
    'Seven social platform connectors (YouTube, Instagram, Facebook, TikTok, X, LinkedIn, Twitch) with payload validators, PKCE OAuth flows, and Sandbox Quick-Connect.',
};

const CHANNELS = [
  {
    name: 'YouTube & Shorts',
    limits: 'Titles up to 100 chars · Descriptions up to 5,000 chars',
    oauthEnv: 'GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'Instagram Reels & Feed',
    limits: 'Captions up to 2,200 chars · Media required',
    oauthEnv: 'META_APP_ID / META_APP_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'Facebook Pages',
    limits: 'Page-scoped publishing · Link & media attachments',
    oauthEnv: 'META_APP_ID / META_APP_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'TikTok',
    limits: 'Captions up to 2,200 chars · Video media required',
    oauthEnv: 'TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'X (Twitter)',
    limits: 'Strict 280-char per tweet validator · Thread splitter ready',
    oauthEnv: 'X_CLIENT_ID / X_CLIENT_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'LinkedIn',
    limits: 'Long-form posts up to 3,000 chars',
    oauthEnv: 'LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET',
    status: 'PKCE Ready · 501 Guard without keys',
  },
  {
    name: 'Twitch',
    limits: 'Stream announcements & clip alerts up to 140 chars',
    oauthEnv: 'TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET',
    status: 'OAuth Ready · 501 Guard without keys',
  },
];

export default function ChannelsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-200">
            <KeyRound className="h-3 w-3" />
            7-Platform Connector Matrix
          </div>
          <h1 className="mt-5 font-heading text-4xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-5xl">
            Every channel validated.{' '}
            <span className="mkt-energy-text bg-gradient-to-r from-emerald-300 via-teal-200 to-violet-300 bg-clip-text text-transparent">
              Zero false syncs.
            </span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#A7B0BD]">
            Test all seven channels immediately in Sandbox Quick-Connect mode, or add your own
            developer OAuth app keys in <code className="font-mono text-xs text-emerald-300">server/.env</code>.
            Unconfigured live calls fail cleanly with HTTP 501 instead of pretending to publish.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo?next=/app/summit-agency/accounts"
              className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#04120C]"
            >
              Try 7-Platform Sandbox
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/security"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-[#F2F5F7] hover:bg-white/[0.07]"
            >
              Read Token Security
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0C12] shadow-2xl">
            <img
              src="/assets/marketing/accounts-desktop.webp"
              alt="Rexora Connected Accounts 7-platform sandbox and OAuth checklist"
              className="aspect-[16/10] w-full object-cover object-top"
            />
          </div>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((ch) => (
          <div
            key={ch.name}
            className="mkt-holo rounded-3xl border border-white/[0.09] bg-[#0B0C12]/90 p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-[#F2F5F7]">{ch.name}</h2>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2.5 text-sm text-[#A7B0BD]">{ch.limits}</p>
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/40 p-3 font-mono text-[10px] text-violet-200">
              {ch.oauthEnv}
            </div>
            <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#98A2B3]">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
              {ch.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
