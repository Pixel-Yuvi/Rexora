import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#050706] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-zinc-950">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">Rexora</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              AI-ready social media operations, multi-workspace approvals, and browser-native
              creative production in one sovereign architecture.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Product
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/features" className="hover:text-white transition-colors">
                  Platform Modules
                </Link>
              </li>
              <li>
                <Link href="/studio" className="hover:text-white transition-colors">
                  Creative Studio
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing &amp; Plans
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-white transition-colors">
                  Security &amp; Isolation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Workspace
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/app/summit-agency/overview"
                  className="hover:text-white transition-colors"
                >
                  Overview Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/content"
                  className="hover:text-white transition-colors"
                >
                  Content Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/calendar"
                  className="hover:text-white transition-colors"
                >
                  Publishing Calendar
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/creative-studio"
                  className="hover:text-white transition-colors"
                >
                  WebCodecs Clipper
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Access
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/app/summit-agency/overview"
                  className="hover:text-white transition-colors"
                >
                  Demo Sandbox
                </Link>
              </li>
            </ul>
            <p className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
              Sandbox demo data is isolated from live production workspaces.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Rexora. Built for creators, agencies, and teams.</p>
          <p className="font-mono">Multi-page App Router · Sovereign Dark System</p>
        </div>
      </div>
    </footer>
  );
};
