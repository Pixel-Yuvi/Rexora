export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
}

export interface WorkspaceContext {
  workspaceId: string;
  role: WorkspaceRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      workspace?: WorkspaceContext;
      correlationId?: string;
    }
  }
}
