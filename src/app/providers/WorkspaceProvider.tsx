import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Workspace, WorkspaceContextType } from '@/types/workspace';

const DEMO_WORKSPACES: Workspace[] = [
  {
    id: 'ws_summit',
    name: 'Summit Agency',
    slug: 'summit-agency',
    logoUrl: '/assets/branding/rexora-mark.svg',
    timezone: 'America/Chicago',
    role: 'owner',
    pendingApprovalsCount: 16,
    channelsCount: 6,
    createdAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'ws_nomad',
    name: 'Nomad Gear',
    slug: 'nomad-gear',
    logoUrl: undefined,
    timezone: 'America/Denver',
    role: 'editor',
    pendingApprovalsCount: 3,
    channelsCount: 3,
    createdAt: '2026-02-01T00:00:00Z',
  },
  {
    id: 'ws_apex',
    name: 'Apex Retail',
    slug: 'apex-retail',
    logoUrl: undefined,
    timezone: 'America/New_York',
    role: 'viewer',
    pendingApprovalsCount: 0,
    channelsCount: 2,
    createdAt: '2026-02-10T00:00:00Z',
  },
];

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { workspaceSlug } = useParams<{ workspaceSlug?: string }>();
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>(DEMO_WORKSPACES);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(() => {
    return DEMO_WORKSPACES[0]!;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (workspaceSlug) {
      const match = workspaces.find((w) => w.slug === workspaceSlug);
      if (match) {
        setCurrentWorkspace(match);
      }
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
    setWorkspaces((prev) => [...prev, newWs]);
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

export function useWorkspace(): WorkspaceContextType {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
