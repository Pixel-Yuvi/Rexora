export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  timezone: string;
  role: WorkspaceRole;
  pendingApprovalsCount?: number;
  channelsCount?: number;
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  fullName: string;
  email: string;
  avatarUrl?: string;
  has2FA: boolean;
  lastActiveAt: string;
}

export interface WorkspaceContextType {
  currentWorkspace: Workspace;
  workspaces: Workspace[];
  isLoading: boolean;
  switchWorkspace: (slug: string) => void;
  createWorkspace: (data: { name: string; slug: string; timezone: string }) => Promise<Workspace>;
  refreshWorkspaces?: () => Promise<void>;
  updateWorkspaceSettings?: (
    workspaceId: string,
    updates: {
      name?: string;
      slug?: string;
      timezone?: string;
      requireApproval?: boolean;
      brandVoice?: string;
    },
  ) => Promise<Workspace>;
}
