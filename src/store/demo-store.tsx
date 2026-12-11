'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { Workspace } from '@/types/workspace';
import type { ChannelAccount, SocialPlatform } from '@/types/channels';
import type { Post, PostStatus } from '@/types/posts';
import type { AnalyticsOverview } from '@/types/analytics';
import type { AutomationCapability, MemberPermissions } from '@/services/auth';
import {
  INITIAL_WORKSPACES,
  INITIAL_CHANNELS,
  INITIAL_POSTS,
  INITIAL_MEDIA,
  INITIAL_TEAM,
  INITIAL_ACCESS_REQUESTS,
  DEFAULT_CAPABILITIES_BY_ROLE,
  INITIAL_MESSAGES,
  INITIAL_CHANNELS_LIST,
  INITIAL_NOTIFICATIONS,
  INITIAL_ACTIVITY,
  INITIAL_ANALYTICS,
  type MediaAsset,
  type TeamMember,
  type TeamRole,
  type AccessRequestItem,
  type ChatMessage,
  type ChatChannel,
  type NotificationItem,
  type ActivityLogEntry,
} from '@/mocks';

const STORAGE_KEY = 'rexora_demo_store_v1';

interface DemoStoreState {
  workspaces: Workspace[];
  channels: ChannelAccount[];
  posts: Post[];
  media: MediaAsset[];
  team: TeamMember[];
  accessRequests: AccessRequestItem[];
  requireMemberApproval: boolean;
  approvedAllowlist: string[];
  chatChannels: ChatChannel[];
  chatMessages: Record<string, ChatMessage[]>;
  notifications: NotificationItem[];
  activity: ActivityLogEntry[];
  analytics: AnalyticsOverview;
}

interface DemoStoreContextValue extends DemoStoreState {
  // Post Operations
  createPost: (data: Partial<Post>) => Post;
  updatePost: (id: string, updates: Partial<Post>) => void;
  deletePost: (id: string) => void;
  approvePost: (id: string) => void;
  rejectPost: (id: string, reason?: string) => void;
  schedulePost: (id: string, scheduledAt: string) => void;
  bulkApprovePosts: (ids: string[]) => void;
  bulkDeletePosts: (ids: string[]) => void;

  // Media Operations
  uploadMedia: (item: Partial<MediaAsset>) => MediaAsset;
  deleteMedia: (id: string) => void;

  // Team & Admin Control Operations
  inviteTeamMember: (email: string, role: TeamRole, name?: string) => TeamMember;
  updateMemberRole: (id: string, role: TeamRole) => void;
  removeMember: (id: string) => void;
  approveAccessRequestDemo: (
    requestId: string,
    role: TeamRole,
    permissions?: Partial<MemberPermissions>,
  ) => void;
  rejectAccessRequestDemo: (requestId: string) => void;
  updateMemberPermissionsDemo: (memberId: string, permissions: Partial<MemberPermissions>) => void;
  updateAdminPolicyDemo: (updates: {
    requireMemberApproval?: boolean;
    approvedAllowlist?: string[];
  }) => void;
  getMemberPermissions: (member: TeamMember) => MemberPermissions;

  // Chat Operations
  sendMessage: (channelId: string, text: string, attachmentUrl?: string) => void;
  toggleReaction: (channelId: string, messageId: string, emoji: string) => void;

  // Notification Operations
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Channel Operations
  connectChannelDemo: (platform: SocialPlatform, handle: string, displayName: string) => void;
  disconnectChannelDemo: (channelId: string) => void;
  syncChannelDemo: (channelId: string) => void;

  // Workspace Operations
  createWorkspace: (data: { name: string; slug: string; timezone: string }) => Workspace;
  updateWorkspaceSettings: (slug: string, settings: Partial<Workspace>) => void;
  resetDemoData: () => void;

  // Derived Helpers
  getPostById: (id: string) => Post | undefined;
  getMediaById: (id: string) => MediaAsset | undefined;
  getChannelById: (id: string) => ChannelAccount | undefined;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function getInitialState(): DemoStoreState {
  return {
    workspaces: INITIAL_WORKSPACES,
    channels: INITIAL_CHANNELS,
    posts: INITIAL_POSTS,
    media: INITIAL_MEDIA,
    team: INITIAL_TEAM,
    accessRequests: INITIAL_ACCESS_REQUESTS,
    requireMemberApproval: true,
    approvedAllowlist: ['owner@example.com', 'owner@example.com'],
    chatChannels: INITIAL_CHANNELS_LIST,
    chatMessages: INITIAL_MESSAGES,
    notifications: INITIAL_NOTIFICATIONS,
    activity: INITIAL_ACTIVITY,
    analytics: INITIAL_ANALYTICS,
  };
}

export const DemoStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DemoStoreState>(getInitialState);
  const hasHydratedRef = React.useRef(false);

  // Hydrate persisted store after SSR mount to guarantee zero React hydration mismatches
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState({
          ...getInitialState(),
          ...parsed,
          accessRequests: parsed.accessRequests ?? INITIAL_ACCESS_REQUESTS,
          requireMemberApproval: parsed.requireMemberApproval ?? true,
          approvedAllowlist: parsed.approvedAllowlist ?? ['owner@example.com', 'owner@example.com'],
        });
      }
    } catch (err) {
      console.warn('Failed to parse demo store from localStorage, using initial mock data.', err);
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  // Sync to localStorage on every state update after initial hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  const createPost = useCallback((data: Partial<Post>): Post => {
    const newId = `post-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPost: Post = {
      id: newId,
      workspaceId: 'ws_summit',
      authorId: 'usr_owner',
      authorName: 'the owner',
      authorAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      masterCaption: data.masterCaption || '',
      platformOverrides: data.platformOverrides,
      mediaUrls: data.mediaUrls || [],
      thumbnailUrl: data.mediaUrls?.[0] || data.thumbnailUrl,
      targetChannels: data.targetChannels || [
        { channelId: 'chan_ig_1', platform: 'instagram', handle: '@summitgear' },
      ],
      status: (data.status as PostStatus) || 'draft',
      scheduledAt: data.scheduledAt,
      retryCount: 0,
      commentsCount: 0,
      likesCount: 0,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newActivity: ActivityLogEntry = {
      id: `act_${Date.now()}`,
      workspaceId: 'ws_summit',
      actorId: 'usr_owner',
      actorName: 'the owner',
      actorAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      action: newPost.status === 'scheduled' ? 'schedule' : 'create',
      category: 'content',
      description: `Created post #${newId} with status '${newPost.status}'`,
      targetEntityId: newId,
      targetEntityType: 'post',
      timestamp: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      activity: [newActivity, ...prev.activity],
    }));

    return newPost;
  }, []);

  const updatePost = useCallback((id: string, updates: Partial<Post>) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p,
      ),
    }));
  }, []);

  const deletePost = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === id);
      const newActivity: ActivityLogEntry = {
        id: `act_${Date.now()}`,
        workspaceId: 'ws_summit',
        actorId: 'usr_owner',
        actorName: 'the owner',
        actorAvatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        action: 'delete',
        category: 'content',
        description: `Deleted post #${id} (${target?.masterCaption?.slice(0, 30) || 'Untitled'}...)`,
        targetEntityId: id,
        targetEntityType: 'post',
        timestamp: 'Just now',
      };
      return {
        ...prev,
        posts: prev.posts.filter((p) => p.id !== id),
        activity: [newActivity, ...prev.activity],
      };
    });
  }, []);

  const approvePost = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === id);
      const newActivity: ActivityLogEntry = {
        id: `act_${Date.now()}`,
        workspaceId: 'ws_summit',
        actorId: 'usr_owner',
        actorName: 'the owner',
        actorAvatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        action: 'approve',
        category: 'approvals',
        description: target
          ? `Approved post #${id} ("${target.masterCaption.slice(0, 30)}...")`
          : `Approved post #${id} for automatic scheduling`,
        targetEntityId: id,
        targetEntityType: 'post',
        timestamp: 'Just now',
      };

      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        category: 'approvals',
        title: 'Post Approved',
        message: `Post #${id} was approved by the owner and moved into the dispatch queue.`,
        timestamp: 'Just now',
        isRead: false,
        actionUrl: `/app/summit-agency/overview?drawer=${id}`,
        actionLabel: 'Inspect Post',
        severity: 'success',
      };

      return {
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === id ? { ...p, status: 'scheduled', updatedAt: new Date().toISOString() } : p,
        ),
        activity: [newActivity, ...prev.activity],
        notifications: [newNotif, ...prev.notifications],
        workspaces: prev.workspaces.map((ws) =>
          ws.slug === 'summit-agency'
            ? { ...ws, pendingApprovalsCount: Math.max(0, (ws.pendingApprovalsCount ?? 0) - 1) }
            : ws,
        ),
      };
    });
  }, []);

  const rejectPost = useCallback((id: string, reason = 'Revisions requested') => {
    setState((prev) => {
      const newActivity: ActivityLogEntry = {
        id: `act_${Date.now()}`,
        workspaceId: 'ws_summit',
        actorId: 'usr_owner',
        actorName: 'the owner',
        actorAvatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        action: 'reject',
        category: 'approvals',
        description: `Rejected post #${id}: ${reason}`,
        targetEntityId: id,
        targetEntityType: 'post',
        timestamp: 'Just now',
      };

      return {
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === id
            ? {
                ...p,
                status: 'draft',
                failureReason: reason,
                updatedAt: new Date().toISOString(),
              }
            : p,
        ),
        activity: [newActivity, ...prev.activity],
        workspaces: prev.workspaces.map((ws) =>
          ws.slug === 'summit-agency'
            ? { ...ws, pendingApprovalsCount: Math.max(0, (ws.pendingApprovalsCount ?? 0) - 1) }
            : ws,
        ),
      };
    });
  }, []);

  const schedulePost = useCallback((id: string, scheduledAt: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === id
          ? { ...p, status: 'scheduled', scheduledAt, updatedAt: new Date().toISOString() }
          : p,
      ),
    }));
  }, []);

  const bulkApprovePosts = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        ids.includes(p.id) ? { ...p, status: 'scheduled', updatedAt: new Date().toISOString() } : p,
      ),
      workspaces: prev.workspaces.map((ws) =>
        ws.slug === 'summit-agency'
          ? {
              ...ws,
              pendingApprovalsCount: Math.max(0, (ws.pendingApprovalsCount ?? 0) - ids.length),
            }
          : ws,
      ),
    }));
  }, []);

  const bulkDeletePosts = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => !ids.includes(p.id)),
    }));
  }, []);

  const uploadMedia = useCallback((item: Partial<MediaAsset>): MediaAsset => {
    const newId = `media_${Date.now()}`;
    const newMedia: MediaAsset = {
      id: newId,
      workspaceId: 'ws_summit',
      title: item.title || 'Uploaded Asset',
      filename: item.filename || 'asset.jpg',
      fileType: item.fileType || 'image',
      mimeType: item.mimeType || 'image/jpeg',
      sizeBytes: item.sizeBytes || 2400000,
      width: item.width || 1920,
      height: item.height || 1080,
      aspectRatio: item.aspectRatio || '16:9',
      url:
        item.url ||
        'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&auto=format&fit=crop&q=80',
      thumbnailUrl:
        item.thumbnailUrl ||
        item.url ||
        'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=400&auto=format&fit=crop&q=80',
      tags: item.tags || ['upload', 'staging'],
      usedInPostIds: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      media: [newMedia, ...prev.media],
    }));

    return newMedia;
  }, []);

  const deleteMedia = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
  }, []);

  const inviteTeamMember = useCallback(
    (email: string, role: TeamRole, name?: string): TeamMember => {
      const memberName = name || (email.split('@')[0] ?? 'Member').replace('.', ' ');
      const formattedName = memberName.charAt(0).toUpperCase() + memberName.slice(1);
      const newMember: TeamMember = {
        id: `usr_${Date.now()}`,
        workspaceId: 'ws_summit',
        name: formattedName,
        email,
        role,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
        twoFactorEnabled: false,
        status: 'invited',
        lastActiveAt: 'Invite Pending',
        joinedAt: new Date().toISOString(),
      };

      const newActivity: ActivityLogEntry = {
        id: `act_${Date.now()}`,
        workspaceId: 'ws_summit',
        actorId: 'usr_owner',
        actorName: 'the owner',
        actorAvatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        action: 'invite',
        category: 'team',
        description: `Invited ${email} with role '${role}'`,
        targetEntityId: newMember.id,
        targetEntityType: 'member',
        timestamp: 'Just now',
      };

      setState((prev) => ({
        ...prev,
        team: [...prev.team, newMember],
        activity: [newActivity, ...prev.activity],
      }));

      return newMember;
    },
    [],
  );

  const updateMemberRole = useCallback((id: string, role: TeamRole) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.map((m) => (m.id === id ? { ...m, role } : m)),
    }));
  }, []);

  const removeMember = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== id),
    }));
  }, []);

  const getMemberPermissions = useCallback((member: TeamMember): MemberPermissions => {
    const base = DEFAULT_CAPABILITIES_BY_ROLE[member.role] || DEFAULT_CAPABILITIES_BY_ROLE.viewer;
    if (member.role === 'owner') return { ...DEFAULT_CAPABILITIES_BY_ROLE.owner };
    return { ...base, ...(member.permissions || {}) };
  }, []);

  const approveAccessRequestDemo = useCallback(
    (requestId: string, role: TeamRole, permissions?: Partial<MemberPermissions>) => {
      setState((prev) => {
        const reqItem = (prev.accessRequests || []).find((r) => r.id === requestId);
        if (!reqItem) return prev;
        const resolvedPerms: MemberPermissions = {
          ...DEFAULT_CAPABILITIES_BY_ROLE[role],
          ...(permissions || {}),
        };
        const newMember: TeamMember = {
          id: `usr_${reqItem.userId}`,
          workspaceId: 'ws_summit',
          name: reqItem.fullName,
          email: reqItem.email,
          role,
          avatarUrl:
            reqItem.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(reqItem.email)}`,
          twoFactorEnabled: reqItem.provider !== 'email',
          status: 'active',
          lastActiveAt: 'Verified just now',
          joinedAt: new Date().toISOString(),
          permissions: resolvedPerms,
        };
        const logEntry: ActivityLogEntry = {
          id: `act_${Date.now()}`,
          workspaceId: 'ws_summit',
          actorId: 'usr_owner',
          actorName: 'Workspace Owner',
          actorAvatar: INITIAL_TEAM[0]?.avatarUrl || '',
          action: 'approve',
          category: 'team',
          description: `Verified and approved ${reqItem.email} (${reqItem.provider}) as '${role}'`,
          targetEntityId: newMember.id,
          targetEntityType: 'member',
          timestamp: 'Just now',
        };
        return {
          ...prev,
          accessRequests: (prev.accessRequests || []).map((r) =>
            r.id === requestId ? { ...r, status: 'approved' as const } : r,
          ),
          team: prev.team.some((m) => m.email.toLowerCase() === reqItem.email.toLowerCase())
            ? prev.team.map((m) =>
                m.email.toLowerCase() === reqItem.email.toLowerCase()
                  ? { ...m, role, status: 'active' as const, permissions: resolvedPerms }
                  : m,
              )
            : [...prev.team, newMember],
          activity: [logEntry, ...prev.activity],
        };
      });
    },
    [],
  );

  const rejectAccessRequestDemo = useCallback((requestId: string) => {
    setState((prev) => ({
      ...prev,
      accessRequests: (prev.accessRequests || []).map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const } : r,
      ),
    }));
  }, []);

  const updateMemberPermissionsDemo = useCallback(
    (memberId: string, permissions: Partial<MemberPermissions>) => {
      setState((prev) => ({
        ...prev,
        team: prev.team.map((m) => {
          if (m.id !== memberId || m.role === 'owner') return m;
          const current = { ...DEFAULT_CAPABILITIES_BY_ROLE[m.role], ...(m.permissions || {}) };
          return {
            ...m,
            permissions: { ...current, ...permissions } as Record<AutomationCapability, boolean>,
          };
        }),
      }));
    },
    [],
  );

  const updateAdminPolicyDemo = useCallback(
    (updates: { requireMemberApproval?: boolean; approvedAllowlist?: string[] }) => {
      setState((prev) => ({
        ...prev,
        requireMemberApproval:
          typeof updates.requireMemberApproval === 'boolean'
            ? updates.requireMemberApproval
            : prev.requireMemberApproval,
        approvedAllowlist: updates.approvedAllowlist ?? prev.approvedAllowlist,
      }));
    },
    [],
  );

  const sendMessage = useCallback((channelId: string, text: string, attachmentUrl?: string) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      channelId,
      senderId: 'usr_owner',
      senderName: 'the owner',
      senderAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      text,
      timestamp: 'Just now',
      reactions: [],
      attachmentUrl,
    };

    setState((prev) => {
      const channelMsgs = prev.chatMessages[channelId] || [];
      return {
        ...prev,
        chatMessages: {
          ...prev.chatMessages,
          [channelId]: [...channelMsgs, newMsg],
        },
      };
    });

    // Auto-respond simulation after 1.4s for interactive realism
    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `msg_reply_${Date.now()}`,
        channelId,
        senderId: 'usr_kshitij',
        senderName: 'Kshitij',
        senderAvatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
        text: `Got it! Synchronized with the campaign calendar and staging pipeline. 👍`,
        timestamp: 'Just now',
        reactions: [{ emoji: '⚡', count: 1, userIds: ['usr_owner'] }],
      };

      setState((latest) => {
        const msgs = latest.chatMessages[channelId] || [];
        return {
          ...latest,
          chatMessages: {
            ...latest.chatMessages,
            [channelId]: [...msgs, replyMsg],
          },
        };
      });
    }, 1400);
  }, []);

  const toggleReaction = useCallback((channelId: string, messageId: string, emoji: string) => {
    setState((prev) => {
      const msgs = prev.chatMessages[channelId] || [];
      const updatedMsgs = msgs.map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let newReactions;
        if (existing) {
          if (existing.userIds.includes('usr_owner')) {
            newReactions = m.reactions
              .map((r) =>
                r.emoji === emoji
                  ? {
                      ...r,
                      count: r.count - 1,
                      userIds: r.userIds.filter((u) => u !== 'usr_owner'),
                    }
                  : r,
              )
              .filter((r) => r.count > 0);
          } else {
            newReactions = m.reactions.map((r) =>
              r.emoji === emoji
                ? { ...r, count: r.count + 1, userIds: [...r.userIds, 'usr_owner'] }
                : r,
            );
          }
        } else {
          newReactions = [...m.reactions, { emoji, count: 1, userIds: ['usr_owner'] }];
        }
        return { ...m, reactions: newReactions };
      });

      return {
        ...prev,
        chatMessages: {
          ...prev.chatMessages,
          [channelId]: updatedMsgs,
        },
      };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const connectChannelDemo = useCallback(
    (platform: SocialPlatform, handle: string, displayName: string) => {
      const newChannel: ChannelAccount = {
        id: `chan_${platform}_${Date.now()}`,
        workspaceId: 'ws_summit',
        platform,
        handle: handle.startsWith('@') ? handle : `@${handle}`,
        displayName,
        avatarUrl:
          platform === 'youtube'
            ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80'
            : platform === 'instagram'
              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
        status: 'active',
        followersCount: 12500,
        tokenExpiresAt: '2027-01-01T00:00:00Z',
        lastSyncedAt: new Date().toISOString(),
        scopes: ['publish', 'read_insights', 'manage_comments'],
      };

      setState((prev) => ({
        ...prev,
        channels: [...prev.channels, newChannel],
        workspaces: prev.workspaces.map((ws) =>
          ws.slug === 'summit-agency' ? { ...ws, channelsCount: (ws.channelsCount ?? 0) + 1 } : ws,
        ),
      }));
    },
    [],
  );

  const disconnectChannelDemo = useCallback((channelId: string) => {
    setState((prev) => ({
      ...prev,
      channels: prev.channels.map((c) =>
        c.id === channelId ? { ...c, status: 'disconnected' } : c,
      ),
    }));
  }, []);

  const syncChannelDemo = useCallback((channelId: string) => {
    setState((prev) => ({
      ...prev,
      channels: prev.channels.map((c) =>
        c.id === channelId ? { ...c, lastSyncedAt: new Date().toISOString(), status: 'active' } : c,
      ),
    }));
  }, []);

  const createWorkspace = useCallback(
    (data: { name: string; slug: string; timezone: string }): Workspace => {
      const newWs: Workspace = {
        id: `ws_${Date.now()}`,
        name: data.name,
        slug: data.slug,
        timezone: data.timezone || 'UTC',
        role: 'owner',
        pendingApprovalsCount: 0,
        channelsCount: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        workspaces: [...prev.workspaces, newWs],
      }));
      return newWs;
    },
    [],
  );

  const updateWorkspaceSettings = useCallback((slug: string, settings: Partial<Workspace>) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => (ws.slug === slug ? { ...ws, ...settings } : ws)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      workspaces: INITIAL_WORKSPACES,
      channels: INITIAL_CHANNELS,
      posts: INITIAL_POSTS,
      media: INITIAL_MEDIA,
      team: INITIAL_TEAM,
      accessRequests: INITIAL_ACCESS_REQUESTS,
      requireMemberApproval: true,
      approvedAllowlist: ['owner@example.com', 'owner@example.com'],
      chatChannels: INITIAL_CHANNELS_LIST,
      chatMessages: INITIAL_MESSAGES,
      notifications: INITIAL_NOTIFICATIONS,
      activity: INITIAL_ACTIVITY,
      analytics: INITIAL_ANALYTICS,
    });
  }, []);

  const getPostById = useCallback(
    (id: string) => state.posts.find((p) => p.id === id),
    [state.posts],
  );
  const getMediaById = useCallback(
    (id: string) => state.media.find((m) => m.id === id),
    [state.media],
  );
  const getChannelById = useCallback(
    (id: string) => state.channels.find((c) => c.id === id),
    [state.channels],
  );

  const value = useMemo(
    () => ({
      ...state,
      createPost,
      updatePost,
      deletePost,
      approvePost,
      rejectPost,
      schedulePost,
      bulkApprovePosts,
      bulkDeletePosts,
      uploadMedia,
      deleteMedia,
      inviteTeamMember,
      updateMemberRole,
      removeMember,
      approveAccessRequestDemo,
      rejectAccessRequestDemo,
      updateMemberPermissionsDemo,
      updateAdminPolicyDemo,
      getMemberPermissions,
      sendMessage,
      toggleReaction,
      markNotificationRead,
      markAllNotificationsRead,
      connectChannelDemo,
      disconnectChannelDemo,
      syncChannelDemo,
      createWorkspace,
      updateWorkspaceSettings,
      resetDemoData,
      getPostById,
      getMediaById,
      getChannelById,
    }),
    [
      state,
      createPost,
      updatePost,
      deletePost,
      approvePost,
      rejectPost,
      schedulePost,
      bulkApprovePosts,
      bulkDeletePosts,
      uploadMedia,
      deleteMedia,
      inviteTeamMember,
      updateMemberRole,
      removeMember,
      approveAccessRequestDemo,
      rejectAccessRequestDemo,
      updateMemberPermissionsDemo,
      updateAdminPolicyDemo,
      getMemberPermissions,
      sendMessage,
      toggleReaction,
      markNotificationRead,
      markAllNotificationsRead,
      connectChannelDemo,
      disconnectChannelDemo,
      syncChannelDemo,
      createWorkspace,
      updateWorkspaceSettings,
      resetDemoData,
      getPostById,
      getMediaById,
      getChannelById,
    ],
  );

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
};

export function useDemoStore() {
  const context = useContext(DemoStoreContext);
  if (!context) {
    throw new Error('useDemoStore must be used within a DemoStoreProvider');
  }
  return context;
}
