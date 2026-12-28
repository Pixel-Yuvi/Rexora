'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { ChevronRight } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  overview: 'Overview',
  analytics: 'Analytics',
  studio: 'Content studio',
  'creative-studio': 'Creative studio',
  posts: 'Posts',
  calendar: 'Calendar',
  approvals: 'Approvals',
  accounts: 'Connected accounts',
  media: 'Media library',
  team: 'Team',
  chat: 'Chat',
  notifications: 'Notifications',
  reports: 'Reports',
  admin: 'Admin control',
  settings: 'Settings',
  activity: 'Activity log',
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
      className="flex min-w-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap overflow-hidden"
    >
      <Link
        href={`/app/${currentWorkspace.slug}/overview`}
        className="truncate max-w-[140px] text-muted hover:text-foreground transition-colors whitespace-nowrap"
      >
        {currentWorkspace.name}
      </Link>
      <ChevronRight className="h-3.5 w-3.5 text-muted/60 shrink-0" />
      <span
        className="truncate max-w-[180px] text-foreground font-semibold whitespace-nowrap"
        aria-current="page"
      >
        {moduleLabel}
      </span>
    </nav>
  );
};
