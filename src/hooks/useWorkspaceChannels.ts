'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { httpChannelService } from '@/adapters/http-api-adapter';
import type { ChannelAccount, SocialPlatform } from '@/types/channels';

export function useWorkspaceChannels() {
  const { authMode } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const demo = useDemoStore();

  const [liveChannels, setLiveChannels] = useState<ChannelAccount[]>([]);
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
      const items = await httpChannelService.listChannels(currentWorkspace.id);
      if (reqSeqRef.current === seq) setLiveChannels(items);
    } catch (err) {
      if (reqSeqRef.current === seq) {
        setError(err instanceof Error ? err.message : 'Unable to load connected social accounts');
      }
    } finally {
      if (reqSeqRef.current === seq) setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id, reqSeqRef]);

  useEffect(() => {
    setLiveChannels([]);
    if (isAuthenticated && currentWorkspace?.id) {
      refreshChannels();
    } else {
      reqSeqRef.current += 1;
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id, refreshChannels, reqSeqRef]);

  const syncChannel = useCallback(
    async (channelId: string) => {
      if (!isAuthenticated) {
        demo.syncChannelDemo(channelId);
        return;
      }
      await httpChannelService.syncChannel(channelId, currentWorkspace.id);
      await refreshChannels();
    },
    [isAuthenticated, demo, currentWorkspace?.id, refreshChannels],
  );

  const disconnectChannel = useCallback(
    async (channelId: string) => {
      if (!isAuthenticated) {
        demo.disconnectChannelDemo(channelId);
        return;
      }
      await httpChannelService.disconnect(channelId, currentWorkspace.id);
      setLiveChannels((prev) => prev.filter((c) => c.id !== channelId));
    },
    [isAuthenticated, demo, currentWorkspace?.id],
  );

  const initiateOAuthConnect = useCallback(
    async (platform: SocialPlatform): Promise<{ authorizationUrl: string; state: string }> => {
      const redirectUri =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/social-callback`
          : 'http://localhost:3000/auth/social-callback';
      return httpChannelService.initiateConnect(platform, redirectUri, currentWorkspace.id);
    },
    [currentWorkspace?.id],
  );

  return {
    channels: isAuthenticated ? liveChannels : demo.channels,
    isAuthenticated,
    isLoading,
    error,
    refreshChannels,
    syncChannel,
    disconnectChannel,
    initiateOAuthConnect,
    connectChannelDemo: demo.connectChannelDemo,
  };
}
