'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToastProvider } from '@/components/ui/toast';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from './AuthProvider';
import { DemoStoreProvider } from '@/store/demo-store';
import { ProfileCustomizationProvider } from '@/lib/profile-customization';
import { LeoiBot } from '@/components/marketing/LeoiBot';

function MarketingAssistantMount() {
  const pathname = usePathname() || '/';
  // Keep floating assistant off authenticated workspace & auth screens so it never
  // obscures table timestamps, KPI headers, or mobile controls.
  if (pathname.startsWith('/app') || pathname.startsWith('/login')) {
    return null;
  }
  return (
    <div className="hidden md:block">
      <LeoiBot />
    </div>
  );
}

export const ClientProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <TooltipProvider delayDuration={150}>
      <ThemeProvider>
        <QueryProvider>
          <AuthProvider>
            <ProfileCustomizationProvider>
              <DemoStoreProvider>
                <ToastProvider>
                  {children}
                  <MarketingAssistantMount />
                </ToastProvider>
              </DemoStoreProvider>
            </ProfileCustomizationProvider>
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </TooltipProvider>
  );
};
