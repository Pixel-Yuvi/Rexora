export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  reactions: Array<{ emoji: string; count: number; userIds: string[] }>;
  attachmentUrl?: string;
}

export interface ChatChannel {
  id: string;
  name: string;
  isPrivate: boolean;
  isDirectMessage: boolean;
  topic?: string;
  unreadCount: number;
}

export const INITIAL_CHANNELS_LIST: ChatChannel[] = [
  {
    id: 'chan_general',
    name: 'general',
    isPrivate: false,
    isDirectMessage: false,
    topic: 'Workspace-wide campaign notices & watercooler',
    unreadCount: 0,
  },
  {
    id: 'chan_winter',
    name: 'campaign-winter-26',
    isPrivate: false,
    isDirectMessage: false,
    topic: 'Winter alpine hardshell push across YT & IG',
    unreadCount: 2,
  },
  {
    id: 'chan_approvals',
    name: 'client-approvals',
    isPrivate: true,
    isDirectMessage: false,
    topic: 'High-follower client reviews & sign-offs',
    unreadCount: 0,
  },
  {
    id: 'dm_kshitij',
    name: 'Kshitij',
    isPrivate: true,
    isDirectMessage: true,
    topic: 'Lead Editor',
    unreadCount: 1,
  },
  {
    id: 'dm_utkarsh',
    name: 'Utkarsh',
    isPrivate: true,
    isDirectMessage: true,
    topic: 'Studio Director',
    unreadCount: 0,
  },
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  chan_winter: [
    {
      id: 'msg_1',
      channelId: 'chan_winter',
      senderId: 'usr_adhyayan',
      senderName: 'Adhyayan',
      senderAvatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      text: 'Drafted the Colorado ridge test video reel (#post-8822). 42 seconds vertical cut. Ready for review!',
      timestamp: '10:14 AM',
      reactions: [{ emoji: '🔥', count: 3, userIds: ['usr_owner', 'usr_utkarsh', 'usr_kshitij'] }],
    },
    {
      id: 'msg_2',
      channelId: 'chan_winter',
      senderId: 'usr_kshitij',
      senderName: 'Kshitij',
      senderAvatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      text: 'Reviewed the hook and color grade. Looks pristine on mobile. the owner, do you want to hit approve?',
      timestamp: '10:22 AM',
      reactions: [{ emoji: '👍', count: 2, userIds: ['usr_adhyayan', 'usr_owner'] }],
    },
    {
      id: 'msg_3',
      channelId: 'chan_winter',
      senderId: 'usr_owner',
      senderName: 'the owner',
      senderAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      text: 'Checking it out in the approvals gateway right now. Caption hashtags look solid.',
      timestamp: '10:35 AM',
      reactions: [{ emoji: '❤️', count: 1, userIds: ['usr_adhyayan'] }],
    },
  ],
  chan_general: [
    {
      id: 'msg_g1',
      channelId: 'chan_general',
      senderId: 'usr_utkarsh',
      senderName: 'Utkarsh',
      senderAvatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      text: 'Morning team! Our total reach crossed 1.42M impressions this week across all active channels. 🚀',
      timestamp: '09:00 AM',
      reactions: [
        {
          emoji: '🙌',
          count: 4,
          userIds: ['usr_owner', 'usr_adhyayan', 'usr_kshitij', 'usr_utkarsh'],
        },
      ],
    },
    {
      id: 'msg_g2',
      channelId: 'chan_general',
      senderId: 'usr_utkarsh',
      senderName: 'Utkarsh',
      senderAvatar:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
      text: 'The Mont Blanc photo reel also drove a 14% lift in profile visits!',
      timestamp: '09:12 AM',
      reactions: [{ emoji: '⚡', count: 2, userIds: ['usr_owner', 'usr_utkarsh'] }],
    },
  ],
  chan_approvals: [
    {
      id: 'msg_a1',
      channelId: 'chan_approvals',
      senderId: 'usr_owner',
      senderName: 'the owner',
      senderAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      text: 'All posts scheduled for Friday afternoon have passed double review. Ready for autonomous queue.',
      timestamp: 'Yesterday at 4:30 PM',
      reactions: [
        { emoji: '✅', count: 3, userIds: ['usr_utkarsh', 'usr_adhyayan', 'usr_kshitij'] },
      ],
    },
  ],
  dm_kshitij: [
    {
      id: 'msg_dm1',
      channelId: 'dm_kshitij',
      senderId: 'usr_kshitij',
      senderName: 'Kshitij',
      senderAvatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      text: 'Hey the owner! Could you verify if we need to refresh the Facebook Page OAuth token before Thursday?',
      timestamp: '11:02 AM',
      reactions: [],
    },
  ],
  dm_utkarsh: [
    {
      id: 'msg_dm2',
      channelId: 'dm_utkarsh',
      senderId: 'usr_utkarsh',
      senderName: 'Utkarsh',
      senderAvatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      text: 'Added new 4K raw assets to the media vault for the upcoming summit campaign.',
      timestamp: '08:45 AM',
      reactions: [{ emoji: '👌', count: 1, userIds: ['usr_owner'] }],
    },
  ],
};
