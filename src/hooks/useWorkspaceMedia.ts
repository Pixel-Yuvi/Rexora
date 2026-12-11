'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { httpMediaService } from '@/adapters/http-api-adapter';
import type { MediaAsset } from '@/mocks';

/**
 * Unified repository hook for Media Vault assets.
 * - Authenticated users query & upload strictly via Express API -> Supabase Storage/Postgres.
 * - Demo Sandbox users remain isolated inside client DemoStore.
 */
export function useWorkspaceMedia() {
  const { authMode } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const demo = useDemoStore();

  const [liveMedia, setLiveMedia] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = authMode === 'authenticated';

  const refreshMedia = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const items = await httpMediaService.listMedia(currentWorkspace.id);
      setLiveMedia(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace media library');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshMedia();
    } else {
      setLiveMedia([]);
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, refreshMedia]);

  const uploadFile = useCallback(
    async (file: File): Promise<MediaAsset> => {
      if (!isAuthenticated) {
        const cleanMime = (file.type || '').split(';')[0]!.trim().toLowerCase();
        const inferredType: MediaAsset['fileType'] = cleanMime.startsWith('video/')
          ? 'video'
          : cleanMime.startsWith('audio/')
            ? 'audio'
            : 'image';
        return demo.uploadMedia({
          title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
          filename: file.name,
          fileType: inferredType,
          mimeType: cleanMime || 'image/jpeg',
          sizeBytes: file.size,
          url: URL.createObjectURL(file),
        });
      }
      const uploaded = await httpMediaService.uploadFile(currentWorkspace.id, file);
      setLiveMedia((prev) => [uploaded, ...prev.filter((m) => m.id !== uploaded.id)]);
      return uploaded;
    },
    [isAuthenticated, demo, currentWorkspace?.id],
  );

  const deleteMedia = useCallback(
    async (mediaId: string): Promise<void> => {
      if (!isAuthenticated) {
        demo.deleteMedia(mediaId);
        return;
      }
      await httpMediaService.deleteMedia(mediaId, currentWorkspace.id);
      setLiveMedia((prev) => prev.filter((m) => m.id !== mediaId));
    },
    [isAuthenticated, demo, currentWorkspace?.id],
  );

  const getMediaById = useCallback(
    (mediaId: string): MediaAsset | undefined => {
      if (!isAuthenticated) {
        return demo.getMediaById(mediaId);
      }
      return liveMedia.find((m) => m.id === mediaId);
    },
    [isAuthenticated, demo, liveMedia],
  );

  return {
    media: isAuthenticated ? liveMedia : demo.media,
    isAuthenticated,
    isLoading,
    error,
    refreshMedia,
    uploadFile,
    uploadDemoMedia: demo.uploadMedia,
    deleteMedia,
    getMediaById,
  };
}
