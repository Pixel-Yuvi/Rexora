import { useState, useEffect, useCallback } from 'react';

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
      // Seed default presence avatars for demonstration
      const demoUsers: PresenceUser[] = [
        {
          userId: 'user-sarah',
          name: 'Sarah Chen',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
          role: 'Agency Lead',
          activeSection: 'Reviewing Drafts',
          lastActive: Date.now(),
        },
        {
          userId: 'user-marcus',
          name: 'Marcus Vance',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
          role: 'Content Creator',
          activeSection: 'Video Studio',
          lastActive: Date.now(),
        },
        {
          userId: 'user-elena',
          name: 'Elena Rostova',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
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
      setActiveUsers(demoUsers);

      return () => {
        // Clean unsubscribe on unmount
        channelPresenceRegistry.delete(channelName);
      };
    }

    if (!channelPresenceRegistry.has(channelName)) {
      channelPresenceRegistry.set(channelName, new Map());
    }

    const channelMap = channelPresenceRegistry.get(channelName)!;
    const userRecord: PresenceUser = {
      userId: currentUser.userId,
      name: currentUser.name || 'Anonymous User',
      avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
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
  }, [channelName, currentUser?.userId, currentUser?.name, currentUser?.avatar, currentUser?.role, currentUser?.activeSection, refreshUsers]);

  return {
    activeUsers,
    totalCount: activeUsers.length,
    isConnected: true,
  };
}
