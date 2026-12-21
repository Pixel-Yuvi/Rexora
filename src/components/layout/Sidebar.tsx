'use client';

import React, { useEffect, useRef, useState } from 'react';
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
import { createTimeline, stagger } from 'animejs';
import { prefersReducedMotion } from '@/lib/motion';
import { LUXURY_MOTION } from '@/lib/motion-tokens';
import { Tooltip } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { authMode, isOwnerOrAdmin, hasCapability } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { posts, notifications, accessRequests } = useDemoStore();
  const pathname = usePathname() || '';
  const navRef = useRef<HTMLDivElement>(null);

  // Luxury stagger entrance for nav items
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = navRef.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>('[data-anime-stagger]');
    if (!targets.length) return;

    const tl = createTimeline({
      defaults: {
        duration: LUXURY_MOTION.entrance.duration,
        ease: LUXURY_MOTION.entrance.ease,
      },
    });
    tl.add(targets, {
      opacity: [0, 1],
      translateY: [12, 0],
      delay: stagger(LUXURY_MOTION.stagger.delay, { start: 0 }),
    });

    return () => {
      tl.pause();
    };
  }, []);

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
          // ignore sidebar badge fetch failure
        });
    }

    httpNotificationService
      .listNotifications(wsId)
      .then((res) => {
        if (active) setLiveUnreadNotificationsCount(res.unreadCount);
      })
      .catch(() => {
        // ignore sidebar badge fetch failure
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
          // ignore sidebar admin badge fetch failure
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

  type NavItem = {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
    capability?: AutomationCapability;
    adminOnly?: boolean;
  };

  const rawSections: Array<{ title: string; items: NavItem[] }> = [
    {
      title: 'WORKSPACE',
      items: [
        {
          label: 'Overview',
          href: `/app/${currentWorkspace.slug}/overview`,
          icon: LayoutDashboard,
        },
        {
          label: 'Analytics',
          href: `/app/${currentWorkspace.slug}/analytics`,
          icon: BarChart3,
          capability: 'view_analytics',
        },
        {
          label: 'Connected Accounts',
          href: `/app/${currentWorkspace.slug}/accounts`,
          icon: Share2,
          capability: 'manage_channels',
        },
      ],
    },
    {
      title: 'PUBLISHING',
      items: [
        {
          label: 'Content Studio',
          href: `/app/${currentWorkspace.slug}/studio`,
          icon: PenSquare,
          capability: 'publish_posts',
        },
        {
          label: 'Content Calendar',
          href: `/app/${currentWorkspace.slug}/calendar`,
          icon: Calendar,
        },
        { label: 'Posts Repository', href: `/app/${currentWorkspace.slug}/posts`, icon: Layers },
        {
          label: 'Approvals',
          href: `/app/${currentWorkspace.slug}/approvals`,
          icon: FileCheck2,
          badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
          capability: 'approve_content',
        },
      ],
    },
    {
      title: 'ASSETS',
      items: [
        {
          label: 'Media Library',
          href: `/app/${currentWorkspace.slug}/media`,
          icon: FolderOpen,
          capability: 'manage_media',
        },
        {
          label: 'Creative Studio',
          href: `/app/${currentWorkspace.slug}/creative-studio`,
          icon: Clapperboard,
          badge: 'WebCodecs',
          capability: 'use_creative_studio',
        },
      ],
    },
    {
      title: 'COLLABORATION',
      items: [
        { label: 'Team', href: `/app/${currentWorkspace.slug}/team`, icon: Users2 },
        {
          label: 'Team Chat',
          href: `/app/${currentWorkspace.slug}/chat`,
          icon: MessageSquare,
          badge: 'Live',
        },
        {
          label: 'Notifications',
          href: `/app/${currentWorkspace.slug}/notifications`,
          icon: Bell,
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
        },
        { label: 'Activity Log', href: `/app/${currentWorkspace.slug}/activity`, icon: History },
      ],
    },
    {
      title: 'MANAGEMENT',
      items: [
        {
          label: 'Reports',
          href: `/app/${currentWorkspace.slug}/reports`,
          icon: FileSpreadsheet,
          capability: 'view_analytics',
        },
        {
          label: 'Admin Control',
          href: `/app/${currentWorkspace.slug}/admin`,
          icon: ShieldCheck,
          badge: pendingAccessCount > 0 ? pendingAccessCount : undefined,
          adminOnly: true,
        },
        { label: 'Settings', href: `/app/${currentWorkspace.slug}/settings`, icon: Settings },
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
      aria-label="Main Navigation"
      className={cn(
        'relative hidden md:flex flex-col border-r border-border bg-sidebar transition-all duration-[260ms] ease-[cubic-bezier(0.32,0.72,0,1)] select-none',
        isCollapsed ? 'w-[68px]' : 'w-[240px]',
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b border-border/80 justify-between">
        <Link
          href={`/app/${currentWorkspace.slug}/overview`}
          className="flex items-center gap-2.5 overflow-hidden focus:outline-hidden"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-elevated border border-border">
            <img src="/assets/branding/rexora-mark.svg" alt="Rexora" className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-heading font-semibold text-sm tracking-tight text-foreground leading-none">
                Rexora
              </span>
              <span className="text-[10px] font-mono text-muted tracking-tight mt-0.5">
                Studio Workspace
              </span>
            </div>
          )}
        </Link>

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
      <div ref={navRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-6 no-scrollbar">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <h3 className="px-3 text-[10px] font-mono font-medium tracking-wider text-muted/80 uppercase mb-1">
                {section.title}
              </h3>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                const linkContent = (
                  <Link
                    href={item.href}
                    className={cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150',
                      isActive
                        ? 'bg-primary/[0.12] text-foreground font-semibold border border-primary/30 shadow-[0_6px_20px_-10px_rgba(16,185,129,0.5)]'
                        : 'text-muted hover:bg-surface-elevated/80 hover:text-foreground border border-transparent',
                      isCollapsed && 'justify-center px-0',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-primary' : 'text-muted group-hover:text-foreground',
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
                  </Link>
                );

                return (
                  <div key={item.href} data-anime-stagger>
                    {isCollapsed ? (
                      <Tooltip content={item.label} side="right">
                        {linkContent}
                      </Tooltip>
                    ) : (
                      linkContent
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer with Workspace info */}
      {!isCollapsed && (
        <div className="p-3 border-t border-border/80 bg-surface/40">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-elevated/60 border border-border/60">
            <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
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
