import { SocialPlatform } from '../integrations/core/providerInterface.js';

export interface PostDispatchResult {
  postId: string;
  success: boolean;
  overallStatus: 'PUBLISHED' | 'PARTIALLY_PUBLISHED' | 'SCHEDULED' | 'FAILED';
  targetResults: {
    platform: SocialPlatform;
    success: boolean;
    platformPostId?: string;
    platformUrl?: string;
    error?: string;
    isRetryable?: boolean;
  }[];
  retryCount: number;
  nextAttemptAt?: string;
  errorMessage?: string;
}

export interface ClaimedJob {
  postId: string;
  workspaceId: string;
  workerId: string;
  scheduledAt: string;
  attempt: number;
}
