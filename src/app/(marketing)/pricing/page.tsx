import type { Metadata } from 'next';
import { PricingGrid } from '@/components/marketing/PricingGrid';

export const metadata: Metadata = {
  title: 'Pricing — Rexora',
  description:
    'Transparent workspace tiers for creators, agencies, and self-hosted teams.',
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          Pricing &amp; Deployment
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Simple workspace pricing, zero hidden lock-in.
        </h1>
        <p className="mt-4 text-base text-zinc-300">
          Start immediately in the Sandbox Workspace or deploy with your own Supabase &amp; OAuth
          credentials.
        </p>
      </div>

      <PricingGrid />
    </div>
  );
}
