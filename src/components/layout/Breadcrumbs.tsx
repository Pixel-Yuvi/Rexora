'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { ChevronRight } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  overview: 'Overview',
  analytics: 'Analytics',
  studio: 'Content Studio',
  'creative-studio': 'Creative Studio',
  posts: 'Posts Repository',
  calendar: 'Content Calendar',
  approvals: 'Approvals Queue',
  accounts: 'Connected Accounts',
  media: 'Media Library',
  team: 'Team & Roles',
  chat: 'Team Chat',
  notifications: 'Notifications',
  reports: 'Reports',
  admin: 'Admin Control',
  settings: 'Workspace Settings',
  activity: 'Activity Log',
};

export const Breadcrumbs: React.FC = () => {
  const pathname = usePathname() || '';
  const { currentWorkspace } = useWorkspace();

  const segments = pathname.split('/').filter(Boolean);
  // Example path: /app/summit-agency/overview -> segments: ['app', 'summit-agency', 'overview']

  const activeModule = segments[2] || 'overview';
  const moduleLabel = ROUTE_LABELS[activeModule] || activeModule;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
    >
      <Link
        href={`/app/${currentWorkspace.slug}/overview`}
        className="text-muted hover:text-foreground transition-colors whitespace-nowrap"
      >
        {currentWorkspace.name}
      </Link>
      <ChevronRight className="h-3.5 w-3.5 text-muted/60 shrink-0" />
      <span className="text-foreground font-semibold whitespace-nowrap" aria-current="page">
        {moduleLabel}
      </span>
    </nav>
  );
};
