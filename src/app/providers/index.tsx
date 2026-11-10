import React from 'react';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { WorkspaceProvider } from './WorkspaceProvider';
import { AuthProvider } from './AuthProvider';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="rexora-theme">
      <QueryProvider>
        <AuthProvider>
          <WorkspaceProvider>{children}</WorkspaceProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
};

export { ThemeProvider, useTheme } from './ThemeProvider';
export { WorkspaceProvider, useWorkspace } from './WorkspaceProvider';
export { AuthProvider, useAuth } from './AuthProvider';
