export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';

export type MemberAccessStatus = 'pending' | 'approved' | 'rejected';

export type AutomationCapability =
  | 'publish_posts'
  | 'manage_channels'
  | 'use_ai_studio'
  | 'use_creative_studio'
  | 'approve_content'
  | 'manage_media'
  | 'view_analytics'
  | 'run_scheduler'
  | 'admin_control';

export type MemberPermissions = Record<AutomationCapability, boolean>;

export const DEFAULT_ROLE_PERMISSIONS: Record<WorkspaceRole, MemberPermissions> = {
  owner: {
    publish_posts: true,
    manage_channels: true,
    use_ai_studio: true,
    use_creative_studio: true,
    approve_content: true,
    manage_media: true,
    view_analytics: true,
    run_scheduler: true,
    admin_control: true,
  },
  admin: {
    publish_posts: true,
    manage_channels: true,
    use_ai_studio: true,
    use_creative_studio: true,
    approve_content: true,
    manage_media: true,
    view_analytics: true,
    run_scheduler: true,
    admin_control: true,
  },
  editor: {
    publish_posts: true,
    manage_channels: false,
    use_ai_studio: true,
    use_creative_studio: true,
    approve_content: false,
    manage_media: true,
    view_analytics: true,
    run_scheduler: true,
    admin_control: false,
  },
  analyst: {
    publish_posts: false,
    manage_channels: false,
    use_ai_studio: false,
    use_creative_studio: false,
    approve_content: false,
    manage_media: false,
    view_analytics: true,
    run_scheduler: false,
    admin_control: false,
  },
  viewer: {
    publish_posts: false,
    manage_channels: false,
    use_ai_studio: false,
    use_creative_studio: false,
    approve_content: false,
    manage_media: false,
    view_analytics: false,
    run_scheduler: false,
    admin_control: false,
  },
};

export function resolveMemberPermissions(
  role: WorkspaceRole,
  overrides?: Partial<MemberPermissions>,
): MemberPermissions {
  if (role === 'owner') {
    return { ...DEFAULT_ROLE_PERMISSIONS.owner };
  }
  return {
    ...DEFAULT_ROLE_PERMISSIONS[role],
    ...(overrides || {}),
  };
}

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  provider?: 'email' | 'google' | 'github';
}

export interface WorkspaceContext {
  workspaceId: string;
  role: WorkspaceRole;
  permissions?: MemberPermissions;
}

export type TwoFactorStatus = 'pending_setup' | 'enabled' | 'disabled';

export interface TwoFactorRecord {
  id: string;
  userId: string;
  secret: string;
  recoveryCodes: string[];
  status: TwoFactorStatus;
  enabledAt?: string;
  disabledAt?: string;
  createdAt: string;
}

export interface AccountDeletionRequest {
  id: string;
  userId: string;
  email: string;
  reason?: string;
  status: 'pending' | 'completed' | 'cancelled';
  scheduledAt: string;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      accessToken?: string;
      workspace?: WorkspaceContext;
      correlationId?: string;
    }
  }
}
