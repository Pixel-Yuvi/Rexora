'use client';

import React from 'react';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from './AuthProvider';
import { DemoStoreProvider } from '@/store/demo-store';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <DemoStoreProvider>{children}</DemoStoreProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
};

export { ThemeProvider, useTheme } from './ThemeProvider';
export { WorkspaceProvider, useWorkspace } from './WorkspaceProvider';
export { AuthProvider, useAuth } from './AuthProvider';
export { DemoStoreProvider, useDemoStore } from '@/store/demo-store';
