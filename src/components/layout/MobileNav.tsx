'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  LayoutDashboard,
  Calendar,
  Plus,
  MessageSquare,
  Menu,
  X,
  Share2,
  FolderOpen,
  Users2,
  Bell,
  Settings,
  ShieldCheck,
  BarChart3,
  FileCheck2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/app/providers/AuthProvider';

export const MobileNav: React.FC = () => {
  const { isOwnerOrAdmin } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const pathname = usePathname() || '';
  const [menuOpen, setMenuOpen] = useState(false);

  const mainItems = [
    { label: 'Overview', href: `/app/${currentWorkspace.slug}/overview`, icon: LayoutDashboard },
    { label: 'Calendar', href: `/app/${currentWorkspace.slug}/calendar`, icon: Calendar },
    { label: 'Create', href: `/app/${currentWorkspace.slug}/studio`, icon: Plus, isAction: true },
    { label: 'Chat', href: `/app/${currentWorkspace.slug}/chat`, icon: MessageSquare },
  ];

  const moreItems = [
    ...(isOwnerOrAdmin
      ? [{ label: 'Admin Control', href: `/app/${currentWorkspace.slug}/admin`, icon: ShieldCheck }]
      : []),
    { label: 'Analytics', href: `/app/${currentWorkspace.slug}/analytics`, icon: BarChart3 },
    { label: 'Approvals', href: `/app/${currentWorkspace.slug}/approvals`, icon: FileCheck2 },
    { label: 'Connected Accounts', href: `/app/${currentWorkspace.slug}/accounts`, icon: Share2 },
    { label: 'Media Library', href: `/app/${currentWorkspace.slug}/media`, icon: FolderOpen },
    { label: 'Team', href: `/app/${currentWorkspace.slug}/team`, icon: Users2 },
    { label: 'Notifications', href: `/app/${currentWorkspace.slug}/notifications`, icon: Bell },
    { label: 'Settings', href: `/app/${currentWorkspace.slug}/settings`, icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden animate-in fade-in-0">
          <div
            className="fixed inset-0"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed bottom-16 left-0 right-0 max-h-[70vh] overflow-y-auto bg-surface-elevated border-t border-border p-4 rounded-t-2xl shadow-2xl z-10 space-y-2">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
                All Navigation
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-1 text-muted hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {moreItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={idx}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-2.5 p-3 rounded-xl border text-xs font-medium transition-colors',
                      isActive
                        ? 'border-primary/50 bg-primary/10 text-primary'
                        : 'border-border bg-surface text-foreground hover:bg-surface-active'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-border bg-background/95 backdrop-blur-md px-2 md:hidden"
      >
        {mainItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          if (item.isAction) {
            return (
              <Link
                key={idx}
                href={item.href}
                className="flex -mt-5 h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-specular-teal transition-transform active:scale-95"
                aria-label="Create Post"
              >
                <Plus className="h-6 w-6 stroke-[2.5]" />
              </Link>
            );
          }

          return (
            <Link
              key={idx}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-1 px-3 text-[10px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1 px-3 text-[10px] font-medium transition-colors',
            menuOpen ? 'text-primary' : 'text-muted hover:text-foreground'
          )}
          aria-label="More navigation"
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
};
