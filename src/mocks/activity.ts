export interface ActivityLogEntry {
  id: string;
  workspaceId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  action:
    | 'create'
    | 'update'
    | 'approve'
    | 'reject'
    | 'schedule'
    | 'publish'
    | 'delete'
    | 'sync'
    | 'invite';
  category: 'content' | 'approvals' | 'channels' | 'team' | 'settings';
  description: string;
  targetEntityId: string;
  targetEntityType: 'post' | 'channel' | 'media' | 'member' | 'workspace';
  timestamp: string;
}

export const INITIAL_ACTIVITY: ActivityLogEntry[] = [
  {
    id: 'act_01',
    workspaceId: 'ws_summit',
    actorId: 'usr_adhyayan',
    actorName: 'Adhyayan',
    actorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    action: 'create',
    category: 'content',
    description: 'Submitted post #post-8822 for approval to Instagram & YouTube',
    targetEntityId: 'post-8822',
    targetEntityType: 'post',
    timestamp: 'Today at 10:15 AM',
  },
  {
    id: 'act_02',
    workspaceId: 'ws_summit',
    actorId: 'usr_owner',
    actorName: 'the owner',
    actorAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    action: 'approve',
    category: 'approvals',
    description: 'Approved post #post-8821 for automated dispatch on Nov 12',
    targetEntityId: 'post-8821',
    targetEntityType: 'post',
    timestamp: 'Yesterday at 3:10 PM',
  },
  {
    id: 'act_03',
    workspaceId: 'ws_summit',
    actorId: 'usr_utkarsh',
    actorName: 'Utkarsh',
    actorAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    action: 'publish',
    category: 'content',
    description: 'Published post #post-8823 to Facebook SummitApparel',
    targetEntityId: 'post-8823',
    targetEntityType: 'post',
    timestamp: 'Nov 8, 7:00 PM',
  },
  {
    id: 'act_04',
    workspaceId: 'ws_summit',
    actorId: 'usr_kshitij',
    actorName: 'Kshitij',
    actorAvatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    action: 'sync',
    category: 'channels',
    description: 'Triggered manual telemetry sync for YouTube @SummitHQ',
    targetEntityId: 'chan_yt_1',
    targetEntityType: 'channel',
    timestamp: 'Nov 8, 11:30 AM',
  },
  {
    id: 'act_05',
    workspaceId: 'ws_summit',
    actorId: 'usr_owner',
    actorName: 'the owner',
    actorAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    action: 'invite',
    category: 'team',
    description: 'Invited Adhyayan with viewer role access',
    targetEntityId: 'usr_adhyayan',
    targetEntityType: 'member',
    timestamp: 'Nov 6, 2:45 PM',
  },
];
