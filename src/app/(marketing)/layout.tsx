import React from 'react';
import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#060807] text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-100">
      <a
        href="#marketing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-emerald-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950"
      >
        Skip to content
      </a>
      <MarketingNavbar />
      <main id="marketing-main" className="flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
