import React from 'react';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';
import { DemoStoreProvider } from '@/store/demo-store';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <QueryProvider>
      <ThemeProvider>
        <DemoStoreProvider>{children}</DemoStoreProvider>
      </ThemeProvider>
    </QueryProvider>
  );
};

export { useTheme } from './ThemeProvider';
export { useWorkspace } from './WorkspaceProvider';
export { useDemoStore } from '@/store/demo-store';
