import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { WorkspaceProvider } from '@/app/providers/WorkspaceProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopHeader } from '@/components/layout/TopHeader';
import { ContextualDrawer } from '@/components/layout/ContextualDrawer';
import { MobileNav } from '@/components/layout/MobileNav';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

const AppShellInner: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useKeyboardShortcuts({
    onToggleSidebar: () => setSidebarCollapsed((prev) => !prev),
  });

  return (
    <div className="flex min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-background focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Desktop / Tablet Sidebar */}
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* Primary Vertical Shell (Header + Viewport) */}
      <div className="flex flex-1 flex-col min-w-0 overflow-x-hidden pb-16 md:pb-0">
        <TopHeader />

        {/* Dynamic Route Viewport Canvas */}
        <main
          id="main-content"
          role="main"
          className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto"
        >
          <Outlet />
        </main>
      </div>

      {/* Contextual 32% Slide-Over Drawer */}
      <ContextualDrawer />

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
};

export const AppShellLayout: React.FC = () => {
  return (
    <WorkspaceProvider>
      <AppShellInner />
    </WorkspaceProvider>
  );
};
