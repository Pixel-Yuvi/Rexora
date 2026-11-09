import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { ChevronRight } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  overview: 'Overview',
  analytics: 'Analytics',
  studio: 'Content Studio',
  calendar: 'Content Calendar',
  approvals: 'Approvals Queue',
  accounts: 'Connected Accounts',
  media: 'Media Library',
  team: 'Team & Roles',
  chat: 'Team Chat',
  notifications: 'Notifications',
  reports: 'Reports',
  settings: 'Workspace Settings',
  activity: 'Activity Log',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const { currentWorkspace } = useWorkspace();

  const segments = location.pathname.split('/').filter(Boolean);
  // Example path: /app/summit-agency/overview -> segments: ['app', 'summit-agency', 'overview']

  const activeModule = segments[2] || 'overview';
  const moduleLabel = ROUTE_LABELS[activeModule] || activeModule;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium">
      <Link
        to={`/app/${currentWorkspace.slug}/overview`}
        className="text-muted hover:text-foreground transition-colors"
      >
        {currentWorkspace.name}
      </Link>
      <ChevronRight className="h-3.5 w-3.5 text-muted/60 shrink-0" />
      <span className="text-foreground font-semibold" aria-current="page">
        {moduleLabel}
      </span>
    </nav>
  );
};
