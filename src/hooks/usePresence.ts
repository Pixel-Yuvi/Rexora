'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';

export interface PresenceUser {
  userId: string;
  name: string;
  avatar: string;
  role?: string;
  activeSection?: string;
  lastActive: number;
}

// Global active presence state per channel
const channelPresenceRegistry = new Map<string, Map<string, PresenceUser>>();

export function usePresence(channelName: string, currentUser?: Partial<PresenceUser>) {
  const { authMode } = useAuth();
  const [activeUsers, setActiveUsers] = useState<PresenceUser[]>([]);

  const refreshUsers = useCallback(() => {
    const channelMap = channelPresenceRegistry.get(channelName);
    if (channelMap) {
      const now = Date.now();
      // Filter out stale users > 2 minutes
      const active = Array.from(channelMap.values()).filter((u) => now - u.lastActive < 120000);
      setActiveUsers(active);
    } else {
      setActiveUsers([]);
    }
  }, [channelName]);

  useEffect(() => {
    if (!currentUser?.userId) {
      if (authMode !== 'demo_sandbox') {
        refreshUsers();
        return;
      }

      // Seed sandbox presence avatars only in explicit demo_sandbox mode
      const demoUsers: PresenceUser[] = [
        {
          userId: 'user-sarah',
          name: 'Kshitij',
          avatar: '',
          role: 'Agency Lead',
          activeSection: 'Reviewing Drafts',
          lastActive: Date.now(),
        },
        {
          userId: 'user-marcus',
          name: 'Utkarsh',
          avatar: '',
          role: 'Content Creator',
          activeSection: 'Video Studio',
          lastActive: Date.now(),
        },
        {
          userId: 'user-elena',
          name: 'the owner',
          avatar: '',
          role: 'Brand Editor',
          activeSection: 'Approval Queue',
          lastActive: Date.now(),
        },
      ];

      if (!channelPresenceRegistry.has(channelName)) {
        channelPresenceRegistry.set(channelName, new Map());
      }
      const map = channelPresenceRegistry.get(channelName)!;
      demoUsers.forEach((u) => map.set(u.userId, u));
      refreshUsers();

      return () => {
        demoUsers.forEach((u) => map.delete(u.userId));
        if (map.size === 0) {
          channelPresenceRegistry.delete(channelName);
        }
        refreshUsers();
      };
    }

    if (!channelPresenceRegistry.has(channelName)) {
      channelPresenceRegistry.set(channelName, new Map());
    }

    const channelMap = channelPresenceRegistry.get(channelName)!;
    const userRecord: PresenceUser = {
      userId: currentUser.userId,
      name: currentUser.name || 'Workspace Member',
      avatar: currentUser.avatar || '',
      role: currentUser.role,
      activeSection: currentUser.activeSection,
      lastActive: Date.now(),
    };

    channelMap.set(currentUser.userId, userRecord);
    refreshUsers();

    // Heartbeat every 30 seconds
    const interval = setInterval(() => {
      userRecord.lastActive = Date.now();
      channelMap.set(currentUser.userId!, userRecord);
      refreshUsers();
    }, 30000);

    return () => {
      clearInterval(interval);
      channelMap.delete(currentUser.userId!);
      if (channelMap.size === 0) {
        channelPresenceRegistry.delete(channelName);
      }
      refreshUsers();
    };
  }, [
    authMode,
    channelName,
    currentUser?.userId,
    currentUser?.name,
    currentUser?.avatar,
    currentUser?.role,
    currentUser?.activeSection,
    refreshUsers,
  ]);

  return {
    activeUsers,
    totalCount: activeUsers.length,
    isConnected: true,
  };
}
