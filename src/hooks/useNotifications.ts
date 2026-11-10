import { useState, useEffect, useCallback } from 'react';
import { useRealtime, emitRealtimeEvent } from './useRealtime';

export interface AppNotification {
  id: string;
  type: 'post_assigned' | 'approval_requested' | 'post_approved' | 'post_rejected' | 'post_published' | 'post_failed' | 'mention' | 'team_invite';
  title: string;
  message: string;
  entityType: 'post' | 'comment' | 'workspace' | 'account';
  entityId: string;
  isRead: boolean;
  createdAt: string;
}

const initialNotifications: AppNotification[] = [
  {
    id: 'n-1',
    type: 'post_published',
    title: 'Post Published Successfully',
    message: "Post 'Q4 Product Launch Announcement' was published to YouTube and Instagram.",
    entityType: 'post',
    entityId: 'p1111111-1111-1111-1111-111111111111',
    isRead: false,
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: 'n-2',
    type: 'approval_requested',
    title: 'Approval Requested',
    message: "Elena submitted 'Holiday Campaign Teaser Reel' for executive sign-off.",
    entityType: 'post',
    entityId: 'p3333333-3333-3333-3333-333333333333',
    isRead: false,
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
  },
  {
    id: 'n-3',
    type: 'mention',
    title: 'New Comment Mention',
    message: "Marcus Vance mentioned you on post 'Weekly Engineering Digest #42'.",
    entityType: 'comment',
    entityId: 'p2222222-2222-2222-2222-222222222222',
    isRead: true,
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
];

export function useNotifications(workspaceId = 'current', currentUserId = '11111111-1111-1111-1111-111111111111') {
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(`rexora_notifications_${workspaceId}`);
      return saved ? JSON.parse(saved) : initialNotifications;
    } catch {
      return initialNotifications;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`rexora_notifications_${workspaceId}`, JSON.stringify(notifications));
    } catch {
      // Ignore quota errors in constrained environments
    }
  }, [notifications, workspaceId]);

  // Real-time listener for incoming notifications with targetUserId check and ID de-duplication
  useRealtime<{ notification: AppNotification; targetUserId?: string }>({
    channelName: `workspace:${workspaceId}`,
    event: 'notification:new',
    callback: (payload) => {
      if (payload?.notification && (!payload.targetUserId || payload.targetUserId === currentUserId)) {
        setNotifications((prev) => {
          if (prev.some((n) => n.id === payload.notification.id)) {
            return prev;
          }
          return [payload.notification, ...prev];
        });
      }
    },
  });

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const addNotification = useCallback((n: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>) => {
    const newNotif: AppNotification = {
      ...n,
      id: `n-${Date.now()}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    emitRealtimeEvent(`workspace:${workspaceId}`, 'notification:new', {
      notification: newNotif,
      targetUserId: currentUserId,
    });
  }, [workspaceId, currentUserId]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
  };
}
