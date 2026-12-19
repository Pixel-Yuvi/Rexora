import type { Metadata } from 'next';
import { Check, Minus } from 'lucide-react';
import { PricingGrid } from '@/components/marketing/PricingGrid';
import {
  EditorialReveal,
  HeadlineMaskReveal,
} from '@/components/marketing/LuxuryMotionPrimitives';

export const metadata: Metadata = {
  title: 'Pricing — Rexora',
  description:
    'Transparent workspace tiers for creators, agencies, and self-hosted teams.',
};

const COMPARE_ROWS = [
  { label: 'Multi-page workspace routes (18 views)', sandbox: true, agency: true, self: true },
  { label: 'Browser-native WebCodecs clipper', sandbox: true, agency: true, self: true },
  { label: 'Voice Studio WAV export', sandbox: true, agency: true, self: true },
  { label: 'Isolated client workspaces & RBAC', sandbox: false, agency: true, self: true },
  { label: 'TOTP 2FA & CSRF protection', sandbox: false, agency: true, self: true },
  { label: 'Custom Supabase + OAuth credentials', sandbox: false, agency: false, self: true },
  { label: 'Optional local AI model routing', sandbox: false, agency: false, self: true },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
          Pricing &amp; Deployment
        </p>
        <HeadlineMaskReveal
          className="mt-4 sm:text-5xl lg:text-6xl"
          lines={[
            { text: 'Transparent tiers.' },
            { text: 'Zero hidden lock-in.', accent: true },
          ]}
        />
        <p className="mt-5 text-base text-[#b6afa0]">
          Start immediately in the isolated Sandbox Workspace or deploy sovereignly with your own
          Supabase &amp; OAuth credentials.
        </p>
      </div>

      <PricingGrid />

      <EditorialReveal className="mt-20">
        <div className="overflow-hidden rounded-[28px] border border-[#d4af6e]/20 bg-[#0a0b0e]/90">
          <div className="border-b border-white/[0.08] px-6 py-5 sm:px-8">
            <h2 className="font-heading text-xl font-bold text-[#f5f2ea]">
              Capability comparison
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.2em] text-[#e7cfa0]">
                  <th className="px-6 py-4 sm:px-8">Capability</th>
                  <th className="px-4 py-4 text-center">Sandbox</th>
                  <th className="px-4 py-4 text-center">Agency Team</th>
                  <th className="px-6 py-4 text-center sm:px-8">Self-Hosted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[#cfc8b8]">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-6 py-4 sm:px-8">{row.label}</td>
                    {[row.sandbox, row.agency, row.self].map((has, i) => (
                      <td key={i} className="px-4 py-4 text-center">
                        {has ? (
                          <Check className="mx-auto h-4 w-4 text-[#d4af6e]" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-white/20" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </EditorialReveal>
    </div>
  );
}
