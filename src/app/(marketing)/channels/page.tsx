import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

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
          <h1 className="font-heading text-4xl font-normal tracking-[-0.03em] text-foreground sm:text-5xl">
            Every channel validated. Zero false syncs.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted">
            Test all seven channels in Sandbox Quick-Connect mode, or add your own developer OAuth
            keys in <code className="font-mono text-xs text-primary">server/.env</code>.
            Unconfigured live calls fail cleanly with HTTP 501 instead of faking tokens or uploads.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo?next=/app/summit-agency/accounts"
              className="mkt-power-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-strong"
            >
              Try sandbox accounts
            </Link>
            <Link
              href="/security"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-elevated"
            >
              Read token security
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 mkt-stage-shadow">
            <div className="overflow-hidden rounded-xl bg-[#141311]">
              <img
                src="/assets/marketing/accounts-desktop.webp"
                alt="Rexora Connected Accounts 7-platform sandbox and OAuth checklist"
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((ch) => (
          <div
            key={ch.name}
            className="mkt-holo rounded-2xl border border-border bg-surface p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-foreground">{ch.name}</h2>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2.5 text-sm text-muted">{ch.limits}</p>
            <div className="mt-4 rounded-lg border border-border bg-background p-3 font-mono text-[11px] text-primary">
              {ch.oauthEnv}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
              <ShieldAlert className="h-3.5 w-3.5 text-warning" />
              {ch.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
