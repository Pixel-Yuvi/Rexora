'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SpecularSpotlightCard } from '@/components/marketing/LuxuryMotionPrimitives';

interface PlanTier {
  name: string;
  eyebrow: string;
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
    eyebrow: 'Explore',
    monthlyPrice: '$0',
    annualPrice: '$0',
    description: 'Walk through the complete multi-page Rexora studio with zero setup.',
    cta: 'Open Demo Workspace',
    href: '/app/summit-agency/overview',
    features: [
      'All 18 workspace views unlocked',
      'Browser-native WebCodecs clipper preview',
      'Interactive calendar & approval queue',
      'Clearly labelled isolated sample data',
    ],
  },
  {
    name: 'Agency Team',
    eyebrow: 'Most Chosen',
    monthlyPrice: '$49',
    annualPrice: '$39',
    description: 'Designed for studios managing multi-client approvals, media, and roles.',
    cta: 'Sign In to Configure',
    href: '/login',
    featured: true,
    features: [
      'Multiple isolated client workspaces',
      'Owner, Admin, Editor, Analyst & Viewer RBAC',
      'TOTP 2FA & HttpOnly cookie sessions',
      'Workspace media namespaces & signed uploads',
      'RFC 7807 Problem Details API contracts',
    ],
  },
  {
    name: 'Self-Hosted',
    eyebrow: 'Sovereign',
    monthlyPrice: 'Custom',
    annualPrice: 'Custom',
    description: 'Deploy Rexora on your own Supabase PostgreSQL & Express stack.',
    cta: 'Review Security Specs',
    href: '/security',
    features: [
      'PostgreSQL Row-Level Security migrations',
      'Bring your own Google / Meta OAuth keys',
      'AES-256-GCM encrypted token vault',
      'Optional local AI model routing',
    ],
  },
];

export const PricingGrid: React.FC = () => {
  const [annual, setAnnual] = useState(true);

  return (
    <div>
      <div className="mt-10 flex items-center justify-center">
        <div
          className="inline-flex items-center rounded-full border border-border bg-surface p-1"
          role="group"
          aria-label="Billing frequency"
        >
          <button
            type="button"
            aria-pressed={!annual}
            onClick={() => setAnnual(false)}
            className={cn(
              'relative rounded-full px-5 py-2 text-xs font-medium transition-colors',
              !annual ? 'text-primary-foreground' : 'text-muted hover:text-foreground',
            )}
          >
            {!annual && (
              <motion.span
                layoutId="billing-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full bg-primary"
              />
            )}
            <span className="relative z-10">Monthly</span>
          </button>
          <button
            type="button"
            aria-pressed={annual}
            onClick={() => setAnnual(true)}
            className={cn(
              'relative rounded-full px-5 py-2 text-xs font-medium transition-colors',
              annual ? 'text-primary-foreground' : 'text-muted hover:text-foreground',
            )}
          >
            {annual && (
              <motion.span
                layoutId="billing-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full bg-primary"
              />
            )}
            <span className="relative z-10">Annual · −20%</span>
          </button>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <SpecularSpotlightCard
            key={plan.name}
            spotlightColor={
              plan.featured ? 'rgba(105, 182, 162, 0.14)' : 'rgba(148, 163, 184, 0.07)'
            }
            className={cn(
              'flex flex-col p-8 rounded-2xl',
              plan.featured
                ? 'border-primary/40 bg-surface mkt-stage-shadow'
                : 'border-border bg-surface',
            )}
          >
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-primary">
                    {plan.eyebrow}
                  </span>
                  {plan.featured && (
                    <span className="rounded-full border border-primary/35 bg-primary/15 px-3 py-0.5 text-xs font-medium text-primary">
                      Recommended
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-heading text-2xl font-semibold text-foreground">
                  {plan.name}
                </h2>

                <div className="mt-5 flex h-12 items-baseline gap-2 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={annual ? 'annual' : 'monthly'}
                      initial={{ y: 18, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -18, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className={cn(
                        'font-heading text-4xl font-semibold tracking-tight tabular-nums',
                        plan.featured ? 'text-primary' : 'text-foreground',
                      )}
                    >
                      {annual ? plan.annualPrice : plan.monthlyPrice}
                    </motion.span>
                  </AnimatePresence>
                  {plan.monthlyPrice !== 'Custom' && (
                    <span className="text-xs text-muted">/ workspace / mo</span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted">{plan.description}</p>

                <ul className="mt-7 space-y-3 border-t border-border pt-6 text-sm text-foreground">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={plan.href}
                className={cn(
                  'mt-9 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors',
                  plan.featured
                    ? 'bg-primary text-primary-foreground hover:bg-primary-strong'
                    : 'border border-border bg-surface-elevated text-foreground hover:border-primary/40 hover:bg-surface-active',
                )}
              >
                {plan.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SpecularSpotlightCard>
        ))}
      </div>
    </div>
  );
};
