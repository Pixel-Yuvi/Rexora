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
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'post_failed':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'approval_requested':
        return <UserCheck className="w-4 h-4 text-amber-400" />;
      case 'mention':
        return <MessageSquare className="w-4 h-4 text-sky-400" />;
      default:
        return <Bell className="w-4 h-4 text-emerald-400" />;
    }
  };

  const content = (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Notification center"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface-card border-l border-border-subtle shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-border-subtle flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-semibold text-text-primary">Notification Center</h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
              aria-label="Close notifications"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Subheader Filters & Mark All */}
          <div className="px-4 py-2.5 border-b border-border-subtle flex items-center justify-between bg-surface-base/50">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setFilter('all')}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                  filter === 'all'
                    ? 'bg-surface-elevated text-emerald-400 font-medium'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                  filter === 'unread'
                    ? 'bg-surface-elevated text-emerald-400 font-medium'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center space-x-1 text-xs text-text-muted hover:text-emerald-400 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-text-muted">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No notifications to display</p>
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
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                    item.isRead
                      ? 'bg-surface-base/40 border-border-subtle opacity-75'
                      : 'bg-surface-elevated/80 border-emerald-500/30 shadow-sm'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="p-2 rounded-lg bg-surface-base border border-border-subtle mt-0.5">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-xs font-semibold text-text-primary truncate">
                          {item.title}
                        </h3>
                        <span className="text-[10px] text-text-muted whitespace-nowrap ml-2">
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed">{item.message}</p>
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
