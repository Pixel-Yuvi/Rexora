import {
  DemoWorkspaceService,
  DemoPostService,
  DemoChannelService,
  DemoAnalyticsService,
} from '@/adapters/demo-adapter';
import {
  HttpWorkspaceService,
  HttpPostService,
  HttpChannelService,
  HttpAnalyticsService,
} from '@/adapters/http-api-adapter';
import type {
  IWorkspaceService,
  IPostService,
  IChannelService,
  IAnalyticsService,
} from './types';

const isLiveMode = process.env.NEXT_PUBLIC_API_MODE === 'live';

export const workspaceService: IWorkspaceService = isLiveMode
  ? new HttpWorkspaceService()
  : new DemoWorkspaceService();

export const postService: IPostService = isLiveMode
  ? new HttpPostService()
  : new DemoPostService();

export const channelService: IChannelService = isLiveMode
  ? new HttpChannelService()
  : new DemoChannelService();

export const analyticsService: IAnalyticsService = isLiveMode
  ? new HttpAnalyticsService()
  : new DemoAnalyticsService();

export * from './types';
