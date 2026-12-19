import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-[#d4af6e]/15 bg-[#050507] text-[#9e978a]">
      <div
        aria-hidden="true"
        className="luxury-hairline pointer-events-none absolute inset-x-0 top-0 h-px"
      />

      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3 text-[#f5f2ea]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4af6e]/35 bg-[#0e0f13] p-1.5">
                <img
                  src="/assets/branding/rexora-mark.svg"
                  alt="Rexora mark"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-heading text-xl font-bold tracking-[-0.02em]">Rexora</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9e978a]">
              Luxury-grade social operations, multi-workspace approvals, and browser-native
              WebCodecs production—engineered with honest boundaries and zero clutter.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#d4af6e]/20 bg-[#d4af6e]/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e7cfa0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
              Sandbox data isolated from live OAuth
            </div>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
              Product
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/features" className="transition-colors hover:text-[#f5f2ea]">
                  Platform
                </Link>
              </li>
              <li>
                <Link href="/studio" className="transition-colors hover:text-[#f5f2ea]">
                  Creative Studio
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="transition-colors hover:text-[#f5f2ea]">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/security" className="transition-colors hover:text-[#f5f2ea]">
                  Security
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
              Workspace
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/app/summit-agency/overview"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#f5f2ea]"
                >
                  Overview Dashboard <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/studio"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#f5f2ea]"
                >
                  Content Studio <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/calendar"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#f5f2ea]"
                >
                  Publishing Calendar <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/creative-studio"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#f5f2ea]"
                >
                  WebCodecs Clipper <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
              Access
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="transition-colors hover:text-[#f5f2ea]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/overview"
                  className="transition-colors hover:text-[#f5f2ea]"
                >
                  Demo Sandbox
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Editorial oversized watermark typography */}
        <div
          aria-hidden="true"
          className="mt-14 select-none overflow-hidden border-t border-white/[0.06] pt-8 text-center"
        >
          <span className="font-heading block text-[13vw] font-bold leading-[0.82] tracking-[-0.04em] text-white/[0.03] sm:text-[9rem] lg:text-[11rem]">
            REXORA
          </span>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-[#7e776c] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Rexora. Built for creators, agencies, and teams.</p>
          <p className="font-mono uppercase tracking-[0.18em]">
            Luxury Noir · Multi-Page Architecture
          </p>
        </div>
      </div>
    </footer>
  );
};
