'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/app/providers/AuthProvider';
import { WorkspaceProvider } from '@/app/providers/WorkspaceProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopHeader } from '@/components/layout/TopHeader';
import { ContextualDrawer } from '@/components/layout/ContextualDrawer';
import { MobileNav } from '@/components/layout/MobileNav';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useAnimeRouteFlow } from '@/lib/motion';

const DemoModeBadge: React.FC = () => {
  const { authMode } = useAuth();
  if (authMode !== 'demo_sandbox') return null;
  return (
    <div className="pointer-events-none fixed bottom-20 left-4 z-40 rounded-full border border-border bg-surface/95 px-3.5 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur md:bottom-5 md:left-auto md:right-28">
      Demo workspace (sample data)
    </div>
  );
};

const AppShellInner: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname() || '';
  const mainRef = useRef<HTMLElement>(null);

  useAnimeRouteFlow(mainRef, pathname);

  useKeyboardShortcuts({
    onToggleSidebar: () => setSidebarCollapsed((prev) => !prev),
  });

  return (
    <div className="flex min-h-screen bg-background spatial-canvas text-foreground antialiased selection:bg-primary/20 selection:text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>

      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex flex-1 flex-col min-w-0 overflow-x-hidden pb-16 md:pb-0">
        <TopHeader />

        <main
          ref={mainRef}
          id="main-content"
          role="main"
          className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto"
        >
          {children}
        </main>
      </div>

      <Suspense fallback={null}>
        <ContextualDrawer />
      </Suspense>

      <MobileNav />

      <DemoModeBadge />
    </div>
  );
};

export const AppShellLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authMode, accessStatus, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (authMode === 'unauthenticated') {
      router.replace('/login');
    } else if (authMode === 'authenticated' && accessStatus !== 'approved') {
      router.replace('/pending-approval');
    }
  }, [authMode, accessStatus, isLoading, router]);

  if (
    isLoading ||
    authMode === 'unauthenticated' ||
    (authMode === 'authenticated' && accessStatus !== 'approved')
  ) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center text-xs font-mono text-muted">
        Verifying workspace credentials...
      </div>
    );
  }

  return (
    <WorkspaceProvider>
      <AppShellInner>{children}</AppShellInner>
    </WorkspaceProvider>
  );
};
