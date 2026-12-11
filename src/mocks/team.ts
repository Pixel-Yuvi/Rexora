import type { AutomationCapability, MemberPermissions } from '@/services/auth';

export type TeamRole = 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';

export const AUTOMATION_CAPABILITY_META: Array<{
  key: AutomationCapability;
  label: string;
  description: string;
}> = [
  {
    key: 'publish_posts',
    label: 'Publish Posts',
    description: 'Create, schedule, and dispatch posts',
  },
  { key: 'use_ai_studio', label: 'AI Studio', description: 'Use AI caption & channel adaptation' },
  {
    key: 'use_creative_studio',
    label: 'Motion Studio',
    description: 'Generate motion graphics & export to vault',
  },
  {
    key: 'run_scheduler',
    label: 'Automation Queue',
    description: 'Trigger and manage scheduled cron dispatches',
  },
  {
    key: 'manage_channels',
    label: 'Social Channels',
    description: 'Connect, refresh, or disconnect OAuth accounts',
  },
  {
    key: 'approve_content',
    label: 'Content Approvals',
    description: 'Approve or reject team drafts',
  },
  { key: 'manage_media', label: 'Media Vault', description: 'Upload and remove studio assets' },
  {
    key: 'view_analytics',
    label: 'Analytics & Reports',
    description: 'Inspect metrics and export reports',
  },
  {
    key: 'admin_control',
    label: 'Admin Panel',
    description: 'Approve members and manage company gate',
  },
];

export const DEFAULT_CAPABILITIES_BY_ROLE: Record<TeamRole, MemberPermissions> = {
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

export interface AccessRequestItem {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider: 'email' | 'google' | 'github';
  requestedRole: TeamRole;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface TeamMember {
  id: string;
  workspaceId: string;
  name: string;
  email: string;
  role: TeamRole;
  avatarUrl: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'invited' | 'suspended';
  lastActiveAt: string;
  joinedAt: string;
  permissions?: MemberPermissions;
}

export const INITIAL_ACCESS_REQUESTS: AccessRequestItem[] = [
  {
    id: 'req_google_1',
    userId: 'usr_req_ananya',
    email: 'teammate.one@example.com',
    fullName: 'Utkarsh',
    avatarUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
    provider: 'google',
    requestedRole: 'editor',
    status: 'pending',
    createdAt: '2026-11-30T10:15:00Z',
  },
  {
    id: 'req_github_2',
    userId: 'usr_req_rohan',
    email: 'teammate.two@example.com',
    fullName: 'Kshitij',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80',
    provider: 'github',
    requestedRole: 'editor',
    status: 'pending',
    createdAt: '2026-11-30T11:20:00Z',
  },
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'usr_owner',
    workspaceId: 'ws_summit',
    name: 'the owner',
    email: 'owner@example.com',
    role: 'owner',
    avatarUrl:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=180&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: 'Just now',
    joinedAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'usr_utkarsh',
    workspaceId: 'ws_summit',
    name: 'Utkarsh',
    email: 'utkarsh@rexora.io',
    role: 'admin',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=180&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: '12 mins ago',
    joinedAt: '2026-01-18T00:00:00Z',
  },
  {
    id: 'usr_kshitij',
    workspaceId: 'ws_summit',
    name: 'Kshitij',
    email: 'kshitij@rexora.io',
    role: 'editor',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: '1 hour ago',
    joinedAt: '2026-02-01T00:00:00Z',
  },
  {
    id: 'usr_adhyayan',
    workspaceId: 'ws_summit',
    name: 'Adhyayan',
    email: 'adhyayan@rexora.io',
    role: 'analyst',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=180&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: '3 hours ago',
    joinedAt: '2026-02-15T00:00:00Z',
  },
];
