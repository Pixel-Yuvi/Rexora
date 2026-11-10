import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Workspace, WorkspaceContextType } from '@/types/workspace';
import { useDemoStore } from '@/store/demo-store';

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { workspaceSlug } = useParams<{ workspaceSlug?: string }>();
  const navigate = useNavigate();
  const { workspaces } = useDemoStore();
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(() => {
    return workspaces[0] || {
      id: 'ws_summit',
      name: 'Summit Agency',
      slug: 'summit-agency',
      timezone: 'Asia/Kolkata',
      role: 'owner',
      pendingApprovalsCount: 3,
      channelsCount: 3,
      createdAt: '2026-01-15T00:00:00Z',
    };
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (workspaceSlug) {
      const match = workspaces.find((w) => w.slug === workspaceSlug);
      if (match) {
        setCurrentWorkspace(match);
      }
    } else if (workspaces.length > 0 && workspaces[0]) {
      setCurrentWorkspace(workspaces[0]);
    }
  }, [workspaceSlug, workspaces]);

  const switchWorkspace = (slug: string) => {
    const match = workspaces.find((w) => w.slug === slug);
    if (match) {
      setIsLoading(true);
      setCurrentWorkspace(match);
      setTimeout(() => {
        setIsLoading(false);
        navigate(`/app/${match.slug}/overview`);
      }, 50);
    }
  };

  const createWorkspace = async (data: { name: string; slug: string; timezone: string }): Promise<Workspace> => {
    const newWs: Workspace = {
      id: `ws_${Date.now()}`,
      name: data.name,
      slug: data.slug,
      timezone: data.timezone,
      role: 'owner',
      pendingApprovalsCount: 0,
      channelsCount: 0,
      createdAt: new Date().toISOString(),
    };
    return newWs;
  };

  return (
    <WorkspaceContext.Provider
      value={{
        currentWorkspace,
        workspaces,
        isLoading,
        switchWorkspace,
        createWorkspace,
      }}
    >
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
