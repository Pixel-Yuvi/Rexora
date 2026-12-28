'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { API_BASE, authService, type AutomationCapability } from '@/services/auth';
import { httpNotificationService, httpPostService } from '@/adapters/http-api-adapter';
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
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Layers,
  Clapperboard,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  count?: number;
  capability?: AutomationCapability;
  adminOnly?: boolean;
};

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { authMode, isOwnerOrAdmin, hasCapability } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { posts, notifications, accessRequests } = useDemoStore();
  const pathname = usePathname() || '';

  const isAuthenticated = authMode === 'authenticated';
  const [liveApprovalsCount, setLiveApprovalsCount] = useState(0);
  const [livePendingAccessCount, setLivePendingAccessCount] = useState(0);
  const [liveUnreadNotificationsCount, setLiveUnreadNotificationsCount] = useState(0);

  const canApproveContent = isOwnerOrAdmin || hasCapability('approve_content');

  useEffect(() => {
    if (!isAuthenticated || !currentWorkspace?.id) {
      setLiveApprovalsCount(0);
      setLivePendingAccessCount(0);
      setLiveUnreadNotificationsCount(0);
      return;
    }

    let active = true;
    const wsId = currentWorkspace.id;

    if (canApproveContent) {
      httpPostService
        .listPosts(wsId, { status: 'PENDING_APPROVAL' })
        .then((items) => {
          if (active) setLiveApprovalsCount(items.length);
        })
        .catch(() => {
          // ignore sidebar count fetch failure
        });
    }

    httpNotificationService
      .listNotifications(wsId)
      .then((res) => {
        if (active) setLiveUnreadNotificationsCount(res.unreadCount);
      })
      .catch(() => {
        // ignore sidebar count fetch failure
      });

    if (isOwnerOrAdmin) {
      const token = authService.getAccessToken();
      const headers: Record<string, string> = { 'X-Workspace-ID': wsId };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      fetch(`${API_BASE}/workspaces/${wsId}/admin/overview`, {
        credentials: 'include',
        headers,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && json?.data) {
            setLivePendingAccessCount((json.data.pendingRequests || []).length);
          }
        })
        .catch(() => {
          // ignore sidebar admin count fetch failure
        });
    }

    return () => {
      active = false;
    };
  }, [isAuthenticated, currentWorkspace?.id, canApproveContent, isOwnerOrAdmin]);

  const pendingApprovalsCount = isAuthenticated
    ? liveApprovalsCount
    : posts.filter((p) => p.status === 'pending_approval').length;
  const pendingAccessCount = isAuthenticated
    ? livePendingAccessCount
    : (accessRequests || []).filter((r) => r.status === 'pending').length;
  const unreadNotificationsCount = isAuthenticated
    ? liveUnreadNotificationsCount
    : notifications.filter((n) => !n.isRead).length;

  const base = `/app/${currentWorkspace.slug}`;

  const rawSections: Array<{ title?: string; items: NavItem[] }> = [
    {
      items: [
        { label: 'Overview', href: `${base}/overview`, icon: LayoutDashboard },
        {
          label: 'Analytics',
          href: `${base}/analytics`,
          icon: BarChart3,
          capability: 'view_analytics',
        },
        {
          label: 'Reports',
          href: `${base}/reports`,
          icon: FileSpreadsheet,
          capability: 'view_analytics',
        },
      ],
    },
    {
      title: 'Publishing',
      items: [
        {
          label: 'Content studio',
          href: `${base}/studio`,
          icon: PenSquare,
          capability: 'publish_posts',
        },
        { label: 'Calendar', href: `${base}/calendar`, icon: Calendar },
        { label: 'Posts', href: `${base}/posts`, icon: Layers },
        {
          label: 'Approvals',
          href: `${base}/approvals`,
          icon: FileCheck2,
          count: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
          capability: 'approve_content',
        },
      ],
    },
    {
      title: 'Content & channels',
      items: [
        {
          label: 'Media library',
          href: `${base}/media`,
          icon: FolderOpen,
          capability: 'manage_media',
        },
        {
          label: 'Creative studio',
          href: `${base}/creative-studio`,
          icon: Clapperboard,
          capability: 'use_creative_studio',
        },
        {
          label: 'Connected accounts',
          href: `${base}/accounts`,
          icon: Share2,
          capability: 'manage_channels',
        },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { label: 'Team', href: `${base}/team`, icon: Users2 },
        { label: 'Chat', href: `${base}/chat`, icon: MessageSquare },
        {
          label: 'Notifications',
          href: `${base}/notifications`,
          icon: Bell,
          count: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
        },
        { label: 'Activity log', href: `${base}/activity`, icon: History },
        {
          label: 'Admin control',
          href: `${base}/admin`,
          icon: ShieldCheck,
          count: pendingAccessCount > 0 ? pendingAccessCount : undefined,
          adminOnly: true,
        },
        { label: 'Settings', href: `${base}/settings`, icon: Settings },
      ],
    },
  ];

  const navSections = rawSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => {
        if (item.adminOnly && !isOwnerOrAdmin) return false;
        if (item.capability && !isOwnerOrAdmin && !hasCapability(item.capability)) return false;
        return true;
      }),
    }))
    .filter((sec) => sec.items.length > 0);

  return (
    <aside
      aria-label="Workspace navigation"
      className={cn(
        'relative hidden md:flex shrink-0 flex-col border-r border-border bg-sidebar select-none transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
        isCollapsed ? 'w-[68px]' : 'w-[216px] xl:w-[244px]',
      )}
    >
      {/* Brand header — aligned to 56px TopHeader */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <Link
          href={`${base}/overview`}
          className={cn(
            'flex items-center gap-2.5 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            isCollapsed && 'mx-auto',
          )}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface p-1">
            <img
              src="/assets/branding/rexora-mark.svg"
              alt="Rexora"
              className="h-full w-full object-contain"
            />
          </span>
          {!isCollapsed && (
            <span className="truncate text-[15px] font-semibold tracking-[-0.015em] text-foreground">
              Rexora
            </span>
          )}
        </Link>

        {!isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface-elevated hover:text-foreground transition-colors"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Navigation groups — instant mount, zero flash */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={section.title ?? `group-${idx}`}>
            {section.title && !isCollapsed && (
              <h2 className="mb-1.5 px-2.5 text-xs font-medium text-muted">
                {section.title}
              </h2>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                const link = (
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-[background-color,color] duration-150',
                      isActive
                        ? 'bg-surface-elevated text-foreground font-medium dark:shadow-[inset_0_1px_0_rgba(238,241,240,0.05)]'
                        : 'text-secondary hover:bg-surface/80 hover:text-foreground font-normal',
                      isCollapsed && 'justify-center px-0',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-primary' : 'text-muted group-hover:text-secondary',
                      )}
                      strokeWidth={1.5}
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.count !== undefined && (
                          <span className="font-mono text-xs text-muted tabular-nums">
                            {item.count}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );

                return isCollapsed ? (
                  <Tooltip key={item.href} content={item.label} side="right">
                    {link}
                  </Tooltip>
                ) : (
                  <React.Fragment key={item.href}>{link}</React.Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Expand toggle when collapsed + workspace context footer */}
      <div className="border-t border-border p-3">
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-elevated hover:text-foreground transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">
                {currentWorkspace.name}
              </p>
              <p className="truncate font-mono text-[11px] text-muted">
                {currentWorkspace.timezone || 'Asia/Kolkata'}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
