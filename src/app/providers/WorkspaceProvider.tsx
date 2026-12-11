'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Workspace, WorkspaceContextType } from '@/types/workspace';
import { useDemoStore } from '@/store/demo-store';
import { useAuth } from '@/app/providers/AuthProvider';
import { httpWorkspaceService } from '@/adapters/http-api-adapter';

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

const FALLBACK_PLACEHOLDER_WORKSPACE: Workspace = {
  id: 'ws_summit',
  name: 'Summit Agency',
  slug: 'summit-agency',
  timezone: 'Asia/Kolkata',
  role: 'owner',
  pendingApprovalsCount: 0,
  channelsCount: 0,
  createdAt: new Date().toISOString(),
};

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = useParams<{ workspaceSlug?: string }>();
  const workspaceSlug = params?.workspaceSlug;
  const router = useRouter();
  const { authMode, membership } = useAuth();
  const { workspaces: storeWorkspaces, createWorkspace: addWorkspaceToStore } = useDemoStore();

  const [liveWorkspaces, setLiveWorkspaces] = useState<Workspace[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const loadAuthenticatedWorkspaces = useCallback(async () => {
    if (authMode !== 'authenticated') return;
    setLiveLoading(true);
    setWorkspaceError(null);
    try {
      const rows = await httpWorkspaceService.listWorkspaces();
      if (membership) {
        const mapped = rows.map((w) =>
          w.id === membership.workspaceId || w.slug === membership.workspaceSlug
            ? { ...w, role: membership.role }
            : w,
        );
        setLiveWorkspaces(mapped);
      } else {
        setLiveWorkspaces(rows);
      }
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to load authorized workspaces.',
      );
      setLiveWorkspaces([]);
    } finally {
      setLiveLoading(false);
    }
  }, [authMode, membership]);

  useEffect(() => {
    if (authMode === 'authenticated') {
      loadAuthenticatedWorkspaces();
    }
  }, [authMode, loadAuthenticatedWorkspaces]);

  const workspaces = authMode === 'authenticated' ? liveWorkspaces : storeWorkspaces;

  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(() => {
    if (authMode === 'authenticated') {
      if (membership) {
        return {
          id: membership.workspaceId,
          name: membership.workspaceName,
          slug: membership.workspaceSlug,
          timezone: 'Asia/Kolkata',
          role: membership.role,
          pendingApprovalsCount: 0,
          channelsCount: 0,
          createdAt: new Date().toISOString(),
        };
      }
      return {
        id: '',
        name: 'Workspace',
        slug: workspaceSlug || '',
        timezone: 'Asia/Kolkata',
        role: 'viewer',
        pendingApprovalsCount: 0,
        channelsCount: 0,
        createdAt: '',
      };
    }
    return storeWorkspaces[0] || FALLBACK_PLACEHOLDER_WORKSPACE;
  });

  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    if (workspaceSlug) {
      const match = workspaces.find((w) => w.slug === workspaceSlug);
      if (match) {
        setCurrentWorkspace(match);
        setWorkspaceError(null);
        return;
      }
      if (authMode === 'authenticated' && !liveLoading && workspaces.length > 0) {
        router.replace(`/app/${workspaces[0]!.slug}/overview`);
        return;
      }
    }
    if (workspaces.length > 0 && workspaces[0]) {
      setCurrentWorkspace(workspaces[0]);
    } else if (authMode === 'authenticated') {
      if (membership) {
        setCurrentWorkspace({
          id: membership.workspaceId,
          name: membership.workspaceName,
          slug: membership.workspaceSlug,
          timezone: 'Asia/Kolkata',
          role: membership.role,
          pendingApprovalsCount: 0,
          channelsCount: 0,
          createdAt: new Date().toISOString(),
        });
      } else {
        setCurrentWorkspace({
          id: '',
          name: 'Workspace',
          slug: workspaceSlug || '',
          timezone: 'Asia/Kolkata',
          role: 'viewer',
          pendingApprovalsCount: 0,
          channelsCount: 0,
          createdAt: '',
        });
      }
    }
  }, [workspaceSlug, workspaces, authMode, membership, liveLoading, router]);

  const switchWorkspace = (slug: string) => {
    const match = workspaces.find((w) => w.slug === slug);
    if (match) {
      setIsSwitching(true);
      setCurrentWorkspace(match);
      setTimeout(() => {
        setIsSwitching(false);
        router.push(`/app/${match.slug}/overview`);
      }, 50);
    }
  };

  const createWorkspace = async (data: {
    name: string;
    slug: string;
    timezone: string;
  }): Promise<Workspace> => {
    if (authMode === 'authenticated') {
      const created = await httpWorkspaceService.createWorkspace(data);
      setLiveWorkspaces((prev) => [...prev, created]);
      setCurrentWorkspace(created);
      router.push(`/app/${created.slug}/overview`);
      return created;
    }

    const newWs = addWorkspaceToStore(data);
    setCurrentWorkspace(newWs);
    router.push(`/app/${newWs.slug}/overview`);
    return newWs;
  };

  const updateWorkspaceSettings = async (
    workspaceId: string,
    updates: {
      name?: string;
      slug?: string;
      timezone?: string;
      requireApproval?: boolean;
      brandVoice?: string;
    },
  ): Promise<Workspace> => {
    if (authMode === 'authenticated') {
      const updated = await httpWorkspaceService.updateWorkspaceSettings(workspaceId, updates);
      await loadAuthenticatedWorkspaces();
      if (updates.slug && updates.slug !== currentWorkspace.slug) {
        router.replace(`/app/${updates.slug}/settings`);
      }
      return updated;
    }
    return currentWorkspace;
  };

  return (
    <WorkspaceContext.Provider
      value={{
        currentWorkspace,
        workspaces,
        isLoading: isSwitching || liveLoading,
        switchWorkspace,
        createWorkspace,
        refreshWorkspaces: loadAuthenticatedWorkspaces,
        updateWorkspaceSettings,
      }}
    >
      {workspaceError && authMode === 'authenticated' ? (
        <div className="bg-danger/10 border-b border-danger/40 px-4 py-2 text-xs font-mono text-danger text-center">
          {workspaceError}
        </div>
      ) : null}
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
