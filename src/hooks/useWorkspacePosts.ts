'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { httpPostService } from '@/adapters/http-api-adapter';
import type { Post } from '@/types/posts';

/**
 * Unified Phase B repository hook for Posts & Drafts vertical slice.
 * - Authenticated users persist strictly via Express API -> Supabase PostgreSQL.
 * - Demo Sandbox users stay strictly isolated in client DemoStore.
 */
export function useWorkspacePosts() {
  const { authMode, user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const demo = useDemoStore();

  const [livePosts, setLivePosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = authMode === 'authenticated';

  const withAuthorName = useCallback(
    (p: Post): Post => ({
      ...p,
      authorName: p.authorId === user?.id ? user.fullName || user.email : p.authorName,
    }),
    [user?.id, user?.fullName, user?.email],
  );

  const refreshPosts = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await httpPostService.listPosts(currentWorkspace.id);
      setLivePosts(rows.map(withAuthorName));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts from database');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id, withAuthorName]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshPosts();
    } else {
      setLivePosts([]);
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, refreshPosts]);

  const createPost = useCallback(
    async (data: Partial<Post>): Promise<Post> => {
      if (!isAuthenticated) {
        return demo.createPost(data);
      }
      const created = withAuthorName(
        await httpPostService.createPost({
          ...data,
          workspaceId: currentWorkspace.id,
        }),
      );
      setLivePosts((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
      return created;
    },
    [isAuthenticated, demo, currentWorkspace.id, withAuthorName],
  );

  const updatePost = useCallback(
    async (postId: string, data: Partial<Post>): Promise<Post> => {
      if (!isAuthenticated) {
        demo.updatePost(postId, data);
        const existing = demo.posts.find((p) => p.id === postId);
        return { ...(existing || ({} as Post)), ...data };
      }
      const updated = withAuthorName(
        await httpPostService.updatePost(postId, currentWorkspace.id, data),
      );
      setLivePosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      return updated;
    },
    [isAuthenticated, demo, currentWorkspace.id, withAuthorName],
  );

  const deletePost = useCallback(
    async (postId: string): Promise<void> => {
      if (!isAuthenticated) {
        demo.deletePost(postId);
        return;
      }
      await httpPostService.deletePost(postId, currentWorkspace.id);
      setLivePosts((prev) => prev.filter((p) => p.id !== postId));
    },
    [isAuthenticated, demo, currentWorkspace.id],
  );

  const approvePost = useCallback(
    async (postId: string): Promise<void> => {
      if (!isAuthenticated) {
        demo.approvePost(postId);
        return;
      }
      const approved = withAuthorName(
        await httpPostService.approvePost(postId, currentWorkspace.id),
      );
      setLivePosts((prev) => prev.map((p) => (p.id === postId ? approved : p)));
    },
    [isAuthenticated, demo, currentWorkspace.id, withAuthorName],
  );

  const schedulePost = useCallback(
    async (postId: string, scheduledAt: string): Promise<void> => {
      if (!isAuthenticated) {
        demo.schedulePost(postId, scheduledAt);
        return;
      }
      const updated = withAuthorName(
        await httpPostService.updatePost(postId, currentWorkspace.id, {
          status: 'scheduled',
          scheduledAt,
        }),
      );
      setLivePosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
    },
    [isAuthenticated, demo, currentWorkspace.id, withAuthorName],
  );

  const getPostById = useCallback(
    async (postId: string): Promise<Post | null> => {
      if (!isAuthenticated) {
        return demo.posts.find((p) => p.id === postId) ?? null;
      }
      return httpPostService.getPostById(postId, currentWorkspace.id);
    },
    [isAuthenticated, demo.posts, currentWorkspace.id],
  );

  return {
    posts: isAuthenticated ? livePosts : demo.posts,
    isAuthenticated,
    isLoading,
    error,
    refreshPosts,
    createPost,
    updatePost,
    deletePost,
    approvePost,
    schedulePost,
    getPostById,
    getMediaById: demo.getMediaById,
  };
}
