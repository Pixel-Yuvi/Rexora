'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRealtime, emitRealtimeEvent } from './useRealtime';
import { useAuth } from '@/app/providers/AuthProvider';
import { httpNotificationService } from '@/adapters/http-api-adapter';
import type { NotificationApiItem } from '@/services/types';

export interface AppNotification {
  id: string;
  type:
    | 'post_assigned'
    | 'approval_requested'
    | 'post_approved'
    | 'post_rejected'
    | 'post_published'
    | 'post_failed'
    | 'mention'
    | 'team_invite'
    | 'system';
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error';
  category: 'approvals' | 'publishing' | 'accounts' | 'system';
  entityType: 'post' | 'comment' | 'workspace' | 'account' | 'task';
  entityId: string;
  isRead: boolean;
  actionUrl?: string;
  actionLabel?: string;
  createdAt: string;
}

const SANDBOX_INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    type: 'post_published',
    title: 'Post Published Successfully',
    message: "Post 'Q4 Product Launch Announcement' was published to YouTube and Instagram.",
    severity: 'success',
    category: 'publishing',
    entityType: 'post',
    entityId: 'p1111111-1111-1111-1111-111111111111',
    isRead: false,
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: 'n-2',
    type: 'approval_requested',
    title: 'Approval Requested',
    message: "the owner submitted 'Holiday Campaign Teaser Reel' for executive sign-off.",
    severity: 'warning',
    category: 'approvals',
    entityType: 'post',
    entityId: 'p3333333-3333-3333-3333-333333333333',
    isRead: false,
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
  },
  {
    id: 'n-3',
    type: 'mention',
    title: 'New Comment Mention',
    message: "Utkarsh mentioned you on post 'Weekly Engineering Digest #42'.",
    severity: 'info',
    category: 'system',
    entityType: 'comment',
    entityId: 'p2222222-2222-2222-2222-222222222222',
    isRead: true,
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
];

function mapApiNotification(item: NotificationApiItem): AppNotification {
  const t = item.type as AppNotification['type'];
  const severity: AppNotification['severity'] =
    t === 'post_published' || t === 'post_approved'
      ? 'success'
      : t === 'post_failed' || t === 'post_rejected'
        ? 'error'
        : t === 'approval_requested'
          ? 'warning'
          : 'info';
  const category: AppNotification['category'] =
    t === 'approval_requested' || t === 'post_approved' || t === 'post_rejected'
      ? 'approvals'
      : t === 'post_published' || t === 'post_failed'
        ? 'publishing'
        : t === 'team_invite'
          ? 'accounts'
          : 'system';

  return {
    id: item.id,
    type: t || 'system',
    title: item.title,
    message: item.message,
    severity,
    category,
    entityType: item.entityType || 'post',
    entityId: item.entityId || item.id,
    isRead: item.isRead,
    actionUrl: item.link,
    actionLabel: item.link ? 'Inspect' : undefined,
    createdAt: item.createdAt,
  };
}

export function useNotifications(workspaceId = 'current', currentUserId?: string) {
  const { authMode, user } = useAuth();
  const isAuthenticated = authMode === 'authenticated';
  const resolvedUserId = currentUserId || user?.id || '11111111-1111-1111-1111-111111111111';

  const [liveNotifications, setLiveNotifications] = useState<AppNotification[]>([]);
  const [liveUnreadCount, setLiveUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  const [sandboxNotifications, setSandboxNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? localStorage.getItem(`rexora_notifications_${workspaceId}`)
          : null;
      return saved ? JSON.parse(saved) : SANDBOX_INITIAL_NOTIFICATIONS;
    } catch {
      return SANDBOX_INITIAL_NOTIFICATIONS;
    }
  });

  useEffect(() => {
    if (isAuthenticated) return;
    try {
      localStorage.setItem(
        `rexora_notifications_${workspaceId}`,
        JSON.stringify(sandboxNotifications),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [sandboxNotifications, workspaceId, isAuthenticated]);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !workspaceId || workspaceId === 'current') return;
    setIsLoading(true);
    try {
      const res = await httpNotificationService.listNotifications(workspaceId);
      setLiveNotifications(res.items.map(mapApiNotification));
      setLiveUnreadCount(res.unreadCount);
    } catch {
      // Non-fatal in top header chrome; detail view handles empty state cleanly
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, workspaceId]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshNotifications();
    } else {
      setLiveNotifications([]);
      setLiveUnreadCount(0);
      try {
        const saved =
          typeof window !== 'undefined'
            ? localStorage.getItem(`rexora_notifications_${workspaceId}`)
            : null;
        setSandboxNotifications(saved ? JSON.parse(saved) : SANDBOX_INITIAL_NOTIFICATIONS);
      } catch {
        setSandboxNotifications(SANDBOX_INITIAL_NOTIFICATIONS);
      }
    }
  }, [isAuthenticated, workspaceId, refreshNotifications]);

  useRealtime<{ notification: AppNotification; targetUserId?: string }>({
    channelName: `workspace:${workspaceId}:user:${resolvedUserId}`,
    event: 'notification:new',
    callback: (payload) => {
      if (
        payload?.notification &&
        (!payload.targetUserId || payload.targetUserId === resolvedUserId)
      ) {
        const setter = isAuthenticated ? setLiveNotifications : setSandboxNotifications;
        setter((prev) => {
          if (prev.some((n) => n.id === payload.notification.id)) {
            return prev;
          }
          return [payload.notification, ...prev];
        });
        if (isAuthenticated && !payload.notification.isRead) {
          setLiveUnreadCount((c) => c + 1);
        }
      }
    },
  });

  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (isAuthenticated) {
        const target = liveNotifications.find((n) => n.id === notificationId);
        await httpNotificationService.markAsRead(workspaceId, notificationId);
        setLiveNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
        );
        if (target && !target.isRead) {
          setLiveUnreadCount((c) => Math.max(0, c - 1));
        }
        return;
      }
      setSandboxNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
      );
    },
    [isAuthenticated, workspaceId, liveNotifications],
  );

  const markAllAsRead = useCallback(async () => {
    if (isAuthenticated) {
      await httpNotificationService.markAllRead(workspaceId);
      setLiveNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setLiveUnreadCount(0);
      return;
    }
    setSandboxNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [isAuthenticated, workspaceId]);

  const addNotification = useCallback(
    (n: Omit<AppNotification, 'id' | 'isRead' | 'createdAt' | 'severity' | 'category'>) => {
      if (isAuthenticated) return;
      const newNotif: AppNotification = {
        ...n,
        severity: 'info',
        category: 'system',
        id: `n-${Date.now()}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      emitRealtimeEvent(`workspace:${workspaceId}`, 'notification:new', {
        notification: newNotif,
        targetUserId: resolvedUserId,
      });
    },
    [isAuthenticated, workspaceId, resolvedUserId],
  );

  const notifications = isAuthenticated ? liveNotifications : sandboxNotifications;
  const unreadCount = isAuthenticated
    ? liveUnreadCount
    : sandboxNotifications.filter((n) => !n.isRead).length;

  return {
    notifications,
    unreadCount,
    isAuthenticated,
    isLoading,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    addNotification,
  };
}
