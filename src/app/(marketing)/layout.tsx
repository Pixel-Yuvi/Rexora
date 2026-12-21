import React from 'react';
import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { MarketingBackdrop } from '@/components/marketing/MarketingBackdrop';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#08090C] text-[#F2F5F7] antialiased selection:bg-emerald-400/25 selection:text-white">
      <div className="mkt-scroll-progress" aria-hidden="true" />
      <MarketingBackdrop />
      <a
        href="#marketing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-emerald-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#04120C]"
      >
        Skip to content
      </a>
      <MarketingNavbar />
      <main id="marketing-main" className="relative z-10 flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
