import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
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
  Layers,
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
  const { posts, notifications } = useDemoStore();
  const location = useLocation();

  const pendingApprovalsCount = posts.filter((p) => p.status === 'pending_approval').length;
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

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
        { label: 'Posts Repository', href: `/app/${currentWorkspace.slug}/posts`, icon: Layers },
        { label: 'Content Calendar', href: `/app/${currentWorkspace.slug}/calendar`, icon: Calendar },
        {
          label: 'Approvals',
          href: `/app/${currentWorkspace.slug}/approvals`,
          icon: FileCheck2,
          badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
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
        {
          label: 'Notifications',
          href: `/app/${currentWorkspace.slug}/notifications`,
          icon: Bell,
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
        },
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
          className="flex items-center gap-2.5 overflow-hidden focus:outline-hidden"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-crimson/10 border border-brand-crimson/30">
            <img src="/assets/branding/rexora-mark.svg" alt="Rexora" className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-heading font-bold text-sm tracking-wide text-foreground leading-none">
                REXORA
              </span>
              <span className="text-[10px] font-mono text-muted tracking-tight mt-0.5">
                v1.2.0 • Pro
              </span>
            </div>
          )}
        </NavLink>

        {/* Collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav Items List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 no-scrollbar">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <h3 className="px-3 text-[10px] font-mono font-semibold tracking-wider text-muted uppercase mb-1">
                {section.title}
              </h3>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.href);

                const linkContent = (
                  <NavLink
                    to={item.href}
                    className={cn(
                      'group flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150',
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted hover:bg-surface-elevated hover:text-foreground',
                      isCollapsed && 'justify-center px-0'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-primary' : 'text-muted group-hover:text-foreground'
                      )}
                    />
                    {!isCollapsed && (
                      <div className="flex flex-1 items-center justify-between overflow-hidden">
                        <span className="truncate">{item.label}</span>
                        {item.badge !== undefined && (
                          <Badge
                            variant={isActive ? 'primary' : 'outline'}
                            className="ml-auto text-[10px] px-1.5 py-0 font-mono h-4 min-w-4 flex items-center justify-center"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                    )}
                  </NavLink>
                );

                if (isCollapsed) {
                  return (
                    <Tooltip key={item.href} content={item.label} side="right">
                      {linkContent}
                    </Tooltip>
                  );
                }

                return <div key={item.href}>{linkContent}</div>;
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer with Workspace info */}
      {!isCollapsed && (
        <div className="p-3 border-t border-border/80 bg-surface/40">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-surface-elevated/60 border border-border/40">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-semibold text-foreground truncate">
                {currentWorkspace.name}
              </span>
              <span className="text-[9px] font-mono text-muted truncate">
                {currentWorkspace.timezone || 'Asia/Kolkata'}
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
