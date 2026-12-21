'use client';

import React from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToastProvider } from '@/components/ui/toast';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from './AuthProvider';
import { DemoStoreProvider } from '@/store/demo-store';
import { ProfileCustomizationProvider } from '@/lib/profile-customization';
import { LeoiBot } from '@/components/marketing/LeoiBot';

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
                  <LeoiBot />
                </ToastProvider>
              </DemoStoreProvider>
            </ProfileCustomizationProvider>
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </TooltipProvider>
  );
};
