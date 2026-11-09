import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  LayoutDashboard,
  BarChart3,
  PenSquare,
  Calendar,
  FileCheck2,
  Share2,
  FolderOpen,
  Users2,
  MessageSquare,
  Bell,
  FileSpreadsheet,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { currentWorkspace } = useWorkspace();
  const location = useLocation();

  const navSections = [
    {
      title: 'WORKSPACE',
      items: [
        { label: 'Overview', href: `/app/${currentWorkspace.slug}/overview`, icon: LayoutDashboard },
        { label: 'Analytics', href: `/app/${currentWorkspace.slug}/analytics`, icon: BarChart3 },
      ],
    },
    {
      title: 'PUBLISHING',
      items: [
        { label: 'Content Studio', href: `/app/${currentWorkspace.slug}/studio`, icon: PenSquare },
        { label: 'Content Calendar', href: `/app/${currentWorkspace.slug}/calendar`, icon: Calendar },
        {
          label: 'Approvals',
          href: `/app/${currentWorkspace.slug}/approvals`,
          icon: FileCheck2,
          badge: currentWorkspace.pendingApprovalsCount,
        },
      ],
    },
    {
      title: 'SOCIAL',
      items: [
        { label: 'Connected Accounts', href: `/app/${currentWorkspace.slug}/accounts`, icon: Share2 },
      ],
    },
    {
      title: 'ASSETS',
      items: [
        { label: 'Media Library', href: `/app/${currentWorkspace.slug}/media`, icon: FolderOpen },
      ],
    },
    {
      title: 'COLLABORATION',
      items: [
        { label: 'Team', href: `/app/${currentWorkspace.slug}/team`, icon: Users2 },
        { label: 'Team Chat', href: `/app/${currentWorkspace.slug}/chat`, icon: MessageSquare, badge: 'Live' },
      ],
    },
    {
      title: 'MANAGEMENT',
      items: [
        { label: 'Notifications', href: `/app/${currentWorkspace.slug}/notifications`, icon: Bell },
        { label: 'Reports', href: `/app/${currentWorkspace.slug}/reports`, icon: FileSpreadsheet },
        { label: 'Activity Log', href: `/app/${currentWorkspace.slug}/activity`, icon: History },
        { label: 'Settings', href: `/app/${currentWorkspace.slug}/settings`, icon: Settings },
      ],
    },
  ];

  return (
    <aside
      aria-label="Main Navigation"
      className={cn(
        'relative hidden md:flex flex-col border-r border-border bg-sidebar transition-all duration-200 ease-out select-none',
        isCollapsed ? 'w-[68px]' : 'w-[240px]'
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b border-border/80 justify-between">
        <NavLink
          to={`/app/${currentWorkspace.slug}/overview`}
          className="flex items-center gap-2.5 overflow-hidden focus:outline-none"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-crimson/10 border border-brand-crimson/30">
            <img src="/assets/branding/rexora-mark.svg" alt="Rexora" className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-foreground font-sans">
                REXORA
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-primary font-semibold -mt-1">
                Command Center
              </span>
            </div>
          )}
        </NavLink>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-6">
        {navSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!isCollapsed && (
              <h4 className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-muted/70 mb-2">
                {section.title}
              </h4>
            )}
            {section.items.map((item, iIdx) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.href);

              const navLink = (
                <NavLink
                  to={item.href}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    isActive
                      ? 'bg-primary/10 text-primary font-semibold shadow-sm'
                      : 'text-muted hover:bg-surface-elevated hover:text-foreground',
                    isCollapsed && 'justify-center px-0'
                  )}
                >
                  {/* Active glowing indicator pill */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-primary shadow-specular-teal" />
                  )}

                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      isActive ? 'text-primary' : 'text-muted group-hover:text-foreground'
                    )}
                  />

                  {!isCollapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}

                  {!isCollapsed && item.badge !== undefined && (
                    <Badge
                      variant={item.badge === 'Live' ? 'success' : 'warning'}
                      className="h-4 px-1.5 text-[9px] shrink-0 font-mono"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={iIdx} side="right" content={item.label}>
                  {navLink}
                </Tooltip>
              ) : (
                <div key={iIdx}>{navLink}</div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Collapse Toggle */}
      <div className="p-3 border-t border-border flex items-center justify-between">
        {!isCollapsed && (
          <span className="text-[11px] font-mono text-muted/60 pl-2">
            v1.0.0 • ⌘B
          </span>
        )}
        <button
          onClick={onToggleCollapse}
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-muted hover:text-foreground hover:bg-surface-elevated transition-colors',
            isCollapsed && 'mx-auto'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>
    </aside>
  );
};
