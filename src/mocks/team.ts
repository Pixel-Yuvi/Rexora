export type TeamRole = 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';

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
}

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'usr_elena',
    workspaceId: 'ws_summit',
    name: 'Elena Rostova',
    email: 'elena@summitagency.io',
    role: 'owner',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: 'Just now',
    joinedAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'usr_marcus',
    workspaceId: 'ws_summit',
    name: 'Marcus Vance',
    email: 'marcus@summitagency.io',
    role: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: '12 mins ago',
    joinedAt: '2026-01-18T00:00:00Z',
  },
  {
    id: 'usr_sarah',
    workspaceId: 'ws_summit',
    name: 'Sarah Jenkins',
    email: 'sarah.j@summitagency.io',
    role: 'editor',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: '1 hour ago',
    joinedAt: '2026-02-01T00:00:00Z',
  },
  {
    id: 'usr_david',
    workspaceId: 'ws_summit',
    name: 'David Kim',
    email: 'david.k@summitagency.io',
    role: 'analyst',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: false,
    status: 'active',
    lastActiveAt: '3 hours ago',
    joinedAt: '2026-02-15T00:00:00Z',
  },
  {
    id: 'usr_priya',
    workspaceId: 'ws_summit',
    name: 'Priya Sharma',
    email: 'priya.s@summitagency.io',
    role: 'editor',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: true,
    status: 'active',
    lastActiveAt: 'Yesterday',
    joinedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'usr_alex',
    workspaceId: 'ws_summit',
    name: 'Alex Rivera',
    email: 'alex.r@clientpartner.com',
    role: 'viewer',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
    twoFactorEnabled: false,
    status: 'active',
    lastActiveAt: '2 days ago',
    joinedAt: '2026-03-10T00:00:00Z',
  },
];
