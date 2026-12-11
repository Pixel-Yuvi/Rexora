export interface NotificationItem {
  id: string;
  category: 'publishing' | 'approvals' | 'accounts' | 'system' | 'team';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  actionLabel?: string;
  severity: 'info' | 'success' | 'warning' | 'error';
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_01',
    category: 'approvals',
    title: 'New Post Awaiting Approval',
    message:
      'Adhyayan submitted "Testing ultra-light ripstop windproof shell" for YouTube & Instagram.',
    timestamp: '15 mins ago',
    isRead: false,
    actionUrl: '/app/summit-agency/approvals',
    actionLabel: 'Review in Gateway',
    severity: 'info',
  },
  {
    id: 'notif_02',
    category: 'accounts',
    title: 'Facebook Page Token Expiring Soon',
    message:
      'OAuth token for SummitApparelPage will expire in 4 days. Re-authenticate to ensure scheduled posts publish.',
    timestamp: '2 hours ago',
    isRead: false,
    actionUrl: '/app/summit-agency/accounts',
    actionLabel: 'Reconnect Account',
    severity: 'warning',
  },
  {
    id: 'notif_03',
    category: 'publishing',
    title: 'Post Published Successfully',
    message: 'Weekend expedition announcement was broadcast to Instagram & Facebook on schedule.',
    timestamp: 'Yesterday at 7:00 PM',
    isRead: true,
    actionUrl: '/app/summit-agency/overview?drawer=post-8823',
    actionLabel: 'View Performance',
    severity: 'success',
  },
  {
    id: 'notif_04',
    category: 'approvals',
    title: 'Kshitij Approved Post',
    message:
      'Post #post-8821 (Alpine Series Drops) was approved and moved into the automated publishing pipeline.',
    timestamp: 'Yesterday at 4:10 PM',
    isRead: true,
    actionUrl: '/app/summit-agency/calendar',
    actionLabel: 'View in Calendar',
    severity: 'success',
  },
  {
    id: 'notif_05',
    category: 'publishing',
    title: 'Publish Dispatch Warning',
    message:
      'Livestream Q&A (#post-8830) failed to publish on Facebook due to expired OAuth permissions.',
    timestamp: 'Nov 7, 2:01 PM',
    isRead: true,
    actionUrl: '/app/summit-agency/accounts',
    actionLabel: 'Fix OAuth Token',
    severity: 'error',
  },
  {
    id: 'notif_06',
    category: 'system',
    title: 'Weekly Analytics Digest Ready',
    message: 'Audience reach increased +18.4% this week. 142,000 net impressions generated.',
    timestamp: 'Nov 6, 8:00 AM',
    isRead: true,
    actionUrl: '/app/summit-agency/reports',
    actionLabel: 'View Report',
    severity: 'info',
  },
];
