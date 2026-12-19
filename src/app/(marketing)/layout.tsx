import React from 'react';
import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { LuxuryBackdrop } from '@/components/marketing/LuxuryBackdrop';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#060607] text-[#f5f2ea] antialiased selection:bg-[#d4af6e]/30 selection:text-[#f5f2ea]">
      <LuxuryBackdrop />
      <a
        href="#marketing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-lg focus:bg-[#d4af6e] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#060607]"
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
