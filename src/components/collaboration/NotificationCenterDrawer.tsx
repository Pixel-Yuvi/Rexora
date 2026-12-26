'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCheck,
  Bell,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  UserCheck,
} from 'lucide-react';
import { useNotifications, AppNotification } from '../../hooks/useNotifications';

interface NotificationCenterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId?: string;
}

export const NotificationCenterDrawer: React.FC<NotificationCenterDrawerProps> = ({
  isOpen,
  onClose,
  workspaceId = 'current',
}) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(workspaceId);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!isOpen) return null;

  const filtered = notifications.filter((n) => (filter === 'unread' ? !n.isRead : true));

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'post_published':
        return <CheckCircle2 className="w-4 h-4 text-primary" strokeWidth={1.5} />;
      case 'post_failed':
        return <AlertTriangle className="w-4 h-4 text-danger" strokeWidth={1.5} />;
      case 'approval_requested':
        return <UserCheck className="w-4 h-4 text-warning" strokeWidth={1.5} />;
      case 'mention':
        return <MessageSquare className="w-4 h-4 text-secondary" strokeWidth={1.5} />;
      default:
        return <Bell className="w-4 h-4 text-primary" strokeWidth={1.5} />;
    }
  };

  const content = (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Notification center"
    >
      <div
        className="absolute inset-0 bg-background/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="flex w-screen max-w-md flex-col border-l border-border bg-surface shadow-drawer-dark">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted" strokeWidth={1.5} />
              <h2 className="text-[15px] font-medium text-foreground">Notifications</h2>
              {unreadCount > 0 && (
                <span className="rounded-md bg-primary/15 px-2 py-0.5 font-mono text-xs text-primary tabular-nums">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
              aria-label="Close notifications"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex items-center justify-between border-b border-border bg-sidebar/60 px-5 py-2.5">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilter('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-surface-elevated text-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === 'unread'
                    ? 'bg-surface-elevated text-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs text-muted transition-colors hover:text-primary"
              >
                <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-muted">
                <Bell className="mx-auto mb-2 h-7 w-7 opacity-40" strokeWidth={1.5} />
                <p className="text-sm">No notifications</p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => markAsRead(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      markAsRead(item.id);
                    }
                  }}
                  className={`cursor-pointer rounded-lg border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    item.isRead
                      ? 'border-border bg-background/40 opacity-75'
                      : 'border-primary/30 bg-surface-elevated'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-md border border-border bg-surface p-1.5">
                      {getIcon(item.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <h3 className="truncate text-xs font-medium text-foreground">
                          {item.title}
                        </h3>
                        <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-secondary">{item.message}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
