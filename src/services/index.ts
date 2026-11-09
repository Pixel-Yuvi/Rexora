import {
  DemoWorkspaceService,
  DemoPostService,
  DemoChannelService,
  DemoAnalyticsService,
} from '@/adapters/demo-adapter';

export const workspaceService = new DemoWorkspaceService();
export const postService = new DemoPostService();
export const channelService = new DemoChannelService();
export const analyticsService = new DemoAnalyticsService();

export * from './types';
