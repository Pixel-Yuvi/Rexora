'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { httpChatService } from '@/adapters/http-api-adapter';
import type { ChatChannel, ChatMessage } from '@/mocks';

export function useWorkspaceChat() {
  const { authMode, user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const demo = useDemoStore();

  const [liveChannels, setLiveChannels] = useState<ChatChannel[]>([]);
  const [liveMessages, setLiveMessages] = useState<Record<string, ChatMessage[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqSeqRef = useState(() => ({ current: 0 }))[0];

  const isAuthenticated = authMode === 'authenticated';

  const refreshChannels = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    const seq = ++reqSeqRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const channels = await httpChatService.listChannels(currentWorkspace.id);
      if (reqSeqRef.current === seq) setLiveChannels(channels);
    } catch (err) {
      if (reqSeqRef.current === seq) {
        setError(err instanceof Error ? err.message : 'Failed to load workspace channels');
      }
    } finally {
      if (reqSeqRef.current === seq) setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id, reqSeqRef]);

  useEffect(() => {
    setLiveChannels([]);
    setLiveMessages({});
    if (isAuthenticated && currentWorkspace?.id) {
      refreshChannels();
    } else {
      reqSeqRef.current += 1;
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id, refreshChannels, reqSeqRef]);

  const loadChannelMessages = useCallback(
    async (channelId: string) => {
      if (!isAuthenticated || !currentWorkspace?.id || !channelId) return;
      try {
        const msgs = await httpChatService.listMessages(currentWorkspace.id, channelId);
        setLiveMessages((prev) => ({ ...prev, [channelId]: msgs }));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load channel messages');
      }
    },
    [isAuthenticated, currentWorkspace?.id],
  );

  const createChannel = useCallback(
    async (name: string, topic?: string, isPrivate = false): Promise<ChatChannel> => {
      const created = await httpChatService.createChannel(currentWorkspace.id, {
        name,
        topic,
        isPrivate,
      });
      setLiveChannels((prev) => [...prev, created]);
      return created;
    },
    [currentWorkspace?.id],
  );

  const sendMessage = useCallback(
    async (channelId: string, text: string) => {
      if (!isAuthenticated) {
        demo.sendMessage(channelId, text);
        return;
      }
      const sent = await httpChatService.sendMessage(currentWorkspace.id, channelId, text);
      const enriched: ChatMessage = {
        ...sent,
        senderName: user?.fullName || sent.senderName,
        senderAvatar: user?.avatarUrl || sent.senderAvatar,
      };
      setLiveMessages((prev) => ({
        ...prev,
        [channelId]: [...(prev[channelId] || []), enriched],
      }));
    },
    [isAuthenticated, demo, currentWorkspace?.id, user?.fullName, user?.avatarUrl],
  );

  const toggleReaction = useCallback(
    (channelId: string, messageId: string, emoji: string) => {
      if (!isAuthenticated) {
        demo.toggleReaction(channelId, messageId, emoji);
      }
    },
    [isAuthenticated, demo],
  );

  return {
    chatChannels: isAuthenticated ? liveChannels : demo.chatChannels,
    chatMessages: isAuthenticated ? liveMessages : demo.chatMessages,
    isAuthenticated,
    isLoading,
    error,
    refreshChannels,
    loadChannelMessages,
    createChannel,
    sendMessage,
    toggleReaction,
  };
}
