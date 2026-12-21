import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const PRODUCT_LINKS = [
  { href: '/features', label: 'Platform' },
  { href: '/studio', label: 'Creative Studio' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

const DEMO_LINKS = [
  { next: '/app/summit-agency/overview', label: 'Overview dashboard' },
  { next: '/app/summit-agency/posts', label: 'Posts repository' },
  { next: '/app/summit-agency/calendar', label: 'Content calendar' },
  { next: '/app/summit-agency/creative-studio', label: 'Creative Studio' },
];

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-[#060709]">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#F2F5F7]">
              <img
                src="/assets/branding/rexora-mark.svg"
                alt=""
                className="h-8 w-8 rounded-lg"
                width={32}
                height={32}
              />
              <span className="font-heading text-lg font-semibold tracking-[-0.02em]">Rexora</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#98A2B3]">
              Social operations, multi-client approvals and a browser-native video studio in one
              workspace. Sandbox data is always labelled and never presented as live channel data.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Sandbox isolated from live OAuth
            </div>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C8798]">
              Product
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[#C4CBD6] transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C8798]">
              Live demo
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {DEMO_LINKS.map((item) => (
                <li key={item.next}>
                  <Link
                    href={`/demo?next=${encodeURIComponent(item.next)}`}
                    className="inline-flex items-center gap-1 text-[#C4CBD6] transition-colors hover:text-white"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C8798]">
              Account
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="text-[#C4CBD6] transition-colors hover:text-white">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/demo" className="text-[#C4CBD6] transition-colors hover:text-white">
                  Sandbox workspace
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[#C4CBD6] transition-colors hover:text-white">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[#C4CBD6] transition-colors hover:text-white">
                  Terms of service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs text-[#7C8798] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rexora. Built as an open, self-hostable workspace.</p>
          <p className="font-mono uppercase tracking-[0.16em]">
            Local-first video · Row-level security · Provider-honest publishing
          </p>
        </div>
      </div>
    </footer>
  );
};
