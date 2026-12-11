import {
  ISocialConnector,
  SocialPlatform,
  PublishPostPayload,
  PublishResult,
  TokenExchangeResult,
  AnalyticsQueryOptions,
  NormalizedMetrics,
} from '../core/providerInterface.js';
import { SocialIntegrationError } from '../core/integrationErrors.js';

export interface MockConnectorOptions {
  simulateRateLimit?: boolean;
  simulateTokenExpired?: boolean;
  simulateEncodingFailure?: boolean;
  simulateNetworkError?: boolean;
  latencyMs?: number;
}

export class MockSocialConnector implements ISocialConnector {
  public readonly platform: SocialPlatform;
  public options: MockConnectorOptions;
  public publishedPosts: PublishPostPayload[] = [];

  constructor(platform: SocialPlatform, options: MockConnectorOptions = {}) {
    this.platform = platform;
    this.options = options;
  }

  public getAuthorizationUrl(state: string, redirectUri: string, _codeChallenge?: string): string {
    return `https://mock-auth.${this.platform}.com/oauth/authorize?state=${state}&redirect_uri=${encodeURIComponent(redirectUri)}`;
  }

  public async exchangeCode(code: string, _redirectUri: string): Promise<TokenExchangeResult> {
    if (this.options.simulateNetworkError) {
      throw new SocialIntegrationError({
        message: 'Mock network connection timeout',
        code: 'PLATFORM_UNAVAILABLE',
        platform: this.platform,
        isRetryable: true,
        statusCode: 504,
      });
    }

    if (code === 'invalid_code') {
      throw new SocialIntegrationError({
        message: 'Invalid authorization code',
        code: 'PERMISSION_DENIED',
        platform: this.platform,
        statusCode: 400,
      });
    }

    return {
      accessToken: `mock_access_token_${this.platform}_${Date.now()}`,
      refreshToken: `mock_refresh_token_${this.platform}_${Date.now()}`,
      expiresInSeconds: 3600,
      tokenExpiresAt: new Date(Date.now() + 3600 * 1000),
      scopes: [`${this.platform}.publish`, `${this.platform}.read`],
      platformAccountId: `mock_${this.platform}_acc_123`,
      accountName: `Mock ${this.platform.toUpperCase()} Account`,
      avatarUrl: `https://images.unsplash.com/mock-${this.platform}.png`,
      accountType:
        this.platform === 'youtube'
          ? 'channel'
          : this.platform === 'instagram'
            ? 'creator'
            : 'page',
      metadata: { mock: true },
    };
  }

  public async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    if (this.options.simulateTokenExpired || refreshToken === 'revoked_token') {
      throw new SocialIntegrationError({
        message: 'Refresh token revoked by user',
        code: 'TOKEN_REVOKED',
        platform: this.platform,
        statusCode: 401,
      });
    }

    return {
      accessToken: `mock_refreshed_access_${this.platform}_${Date.now()}`,
      refreshToken,
      tokenExpiresAt: new Date(Date.now() + 3600 * 1000),
    };
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!payload.content && (!payload.media || payload.media.length === 0)) {
      errors.push('Post content or media is required.');
    }
    return { valid: errors.length === 0, errors };
  }

  public async publishPost(
    account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    if (this.options.latencyMs) {
      await new Promise((res) => setTimeout(res, this.options.latencyMs));
    }

    if (this.options.simulateTokenExpired) {
      throw new SocialIntegrationError({
        message: 'Mock token expired on target platform',
        code: 'TOKEN_EXPIRED',
        platform: this.platform,
        statusCode: 401,
      });
    }

    if (this.options.simulateRateLimit) {
      throw new SocialIntegrationError({
        message: 'Mock rate limit reached (HTTP 429)',
        code: 'RATE_LIMITED',
        platform: this.platform,
        isRetryable: true,
        retryAfterSeconds: 60,
        statusCode: 429,
      });
    }

    if (this.options.simulateEncodingFailure && this.platform === 'instagram') {
      throw new SocialIntegrationError({
        message: 'Mock Instagram media container encoding error',
        code: 'CONTAINER_PROCESSING_FAILED',
        platform: 'instagram',
        isRetryable: true,
        statusCode: 502,
      });
    }

    this.publishedPosts.push(payload);
    const mockPostId = `mock_post_${this.platform}_${Date.now()}`;

    return {
      success: true,
      platform: this.platform,
      platformPostId: mockPostId,
      platformUrl: `https://${this.platform}.com/post/${mockPostId}`,
      publishedAt: new Date().toISOString(),
      rawResponse: { id: mockPostId, mock: true },
    };
  }

  public async getAnalytics(
    _account: { platformAccountId: string; accessToken: string },
    _options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    return {
      views: 12500,
      impressions: 25000,
      reach: 18000,
      engagements: 1400,
      likes: 1100,
      comments: 200,
      shares: 100,
      clicks: 350,
      watchTimeSeconds: 42000,
      rawPayload: { mock: true, platform: this.platform },
    };
  }
}
