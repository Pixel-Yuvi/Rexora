'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlanTier {
  name: string;
  monthlyPrice: string;
  annualPrice: string;
  description: string;
  cta: string;
  href: string;
  featured?: boolean;
  features: string[];
}

const PLANS: PlanTier[] = [
  {
    name: 'Sandbox',
    monthlyPrice: '$0',
    annualPrice: '$0',
    description: 'Explore the full Rexora UI and local demo workspace with zero setup.',
    cta: 'Open Demo Workspace',
    href: '/app/summit-agency/overview',
    features: [
      'Full multi-page workspace tour',
      'Browser-native WebCodecs clipper preview',
      'Sample calendar & approval queues',
      'Clearly labelled demo data',
    ],
  },
  {
    name: 'Agency Team',
    monthlyPrice: '$49',
    annualPrice: '$39',
    description: 'Built for multi-client agencies managing approvals, media, and roles.',
    cta: 'Sign In to Configure',
    href: '/login',
    featured: true,
    features: [
      'Multiple isolated client workspaces',
      'Owner, Admin, Editor, Analyst & Viewer RBAC',
      'TOTP 2FA & HttpOnly cookie sessions',
      'Workspace media folders & signed uploads',
    ],
  },
  {
    name: 'Self-Hosted',
    monthlyPrice: 'Custom',
    annualPrice: 'Custom',
    description: 'Run Rexora on your own Supabase PostgreSQL + Express infrastructure.',
    cta: 'Review Security Specs',
    href: '/security',
    features: [
      'Full PostgreSQL Row-Level Security migrations',
      'Bring your own Google / Meta OAuth keys',
      'AES-256-GCM encrypted token storage',
      'Optional local AI model routing',
    ],
  },
];

export const PricingGrid: React.FC = () => {
  const [annual, setAnnual] = useState(true);

  return (
    <div>
      <div className="mt-8 flex items-center justify-center gap-3">
        <span className={cn('text-sm font-medium', !annual ? 'text-white' : 'text-zinc-400')}>
          Monthly
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle annual billing"
          onClick={() => setAnnual((prev) => !prev)}
          className={cn(
            'relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
            annual ? 'bg-emerald-500' : 'bg-zinc-700',
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 transform rounded-full bg-white transition-transform',
              annual ? 'translate-x-6' : 'translate-x-1',
            )}
          />
        </button>
        <span className={cn('text-sm font-medium', annual ? 'text-white' : 'text-zinc-400')}>
          Annual <span className="font-mono text-xs text-emerald-400">(Save 20%)</span>
        </span>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              'flex flex-col justify-between rounded-3xl border p-8',
              plan.featured
                ? 'border-emerald-400/50 bg-[#0d1613] shadow-xl shadow-emerald-500/10'
                : 'border-white/10 bg-[#0b100e]',
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-white">{plan.name}</h2>
                {plan.featured && (
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                    Recommended
                  </span>
                )}
              </div>
              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold text-white">
                  {annual ? plan.annualPrice : plan.monthlyPrice}
                </span>
                {plan.monthlyPrice !== 'Custom' && (
                  <span className="text-sm text-zinc-400">/ workspace / mo</span>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{plan.description}</p>
              <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-zinc-300">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.href}
              className={cn(
                'mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all',
                plan.featured
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-zinc-950 hover:brightness-110'
                  : 'border border-white/15 bg-white/5 text-white hover:bg-white/10',
              )}
            >
              {plan.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
