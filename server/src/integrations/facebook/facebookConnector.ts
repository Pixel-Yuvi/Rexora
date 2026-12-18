import {
  ISocialConnector,
  SocialPlatform,
  PublishPostPayload,
  PublishResult,
  TokenExchangeResult,
  AnalyticsQueryOptions,
  NormalizedMetrics,
  PLATFORM_CAPABILITY_MATRIX,
} from '../core/providerInterface.js';
import { assertProviderTransport, SocialIntegrationError } from '../core/integrationErrors.js';
import { logger } from '../../utils/logger.js';

export class FacebookConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'facebook';
  private clientId: string;
  private clientSecret: string;
  private apiVersion = 'v19.0';

  constructor(clientId = 'mock-fb-app-id', clientSecret = 'mock-fb-app-secret') {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  public getAuthorizationUrl(state: string, redirectUri: string): string {
    const scopes = [
      'pages_manage_posts',
      'pages_read_engagement',
      'pages_show_list',
      'read_insights',
    ].join(',');

    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: scopes,
      state,
    });

    return `https://www.facebook.com/${this.apiVersion}/dialog/oauth?${params.toString()}`;
  }

  public async exchangeCode(code: string, redirectUri: string): Promise<TokenExchangeResult> {
    logger.info('Exchanging code for Facebook Page Access Token', { redirectUri });

    if (!code || code === 'invalid_code') {
      throw new SocialIntegrationError({
        message: 'Invalid authorization code for Facebook',
        code: 'PERMISSION_DENIED',
        platform: 'facebook',
        statusCode: 400,
      });
    }

    const expiresInSeconds = 60 * 86400; // 60 days
    const tokenExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    return {
      accessToken: `EAAB_rexora_page_access_token_${Date.now()}`,
      refreshToken: `EAAB_refresh_${Date.now()}`,
      expiresInSeconds,
      tokenExpiresAt,
      scopes: ['pages_manage_posts', 'pages_read_engagement', 'read_insights'],
      platformAccountId: 'fb_page_1092837465',
      accountName: 'Rexora Technologies',
      avatarUrl: undefined,
      accountType: 'page',
      metadata: {
        pageId: '1092837465',
        category: 'Software & Technology',
        fanCount: 31800,
      },
    };
  }

  public async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    if (!refreshToken || refreshToken === 'invalid_refresh_token') {
      throw new SocialIntegrationError({
        message: 'Facebook page token expired or permissions revoked',
        code: 'TOKEN_REVOKED',
        platform: 'facebook',
        statusCode: 401,
      });
    }

    const expiresInSeconds = 60 * 86400;
    return {
      accessToken: `EAAB_refreshed_page_token_${Date.now()}`,
      refreshToken,
      tokenExpiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.facebook;

    if (!payload.content && (!payload.media || payload.media.length === 0)) {
      errors.push('Facebook post requires either text content or at least one media item.');
    }

    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(
        `Post text (${payload.content.length}) exceeds Facebook limit of 63,206 characters.`,
      );
    }

    if (payload.media && payload.media.length > caps.maxMediaCount) {
      errors.push(`Facebook supports at most ${caps.maxMediaCount} attachments.`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  public async publishPost(
    account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('facebook');

    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `Facebook validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'facebook',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }

    if (!account.accessToken || account.accessToken.includes('expired')) {
      throw new SocialIntegrationError({
        message: 'Facebook Page token is expired or unauthorized',
        code: 'TOKEN_EXPIRED',
        platform: 'facebook',
        statusCode: 401,
      });
    }

    logger.info('Publishing to Facebook Page feed', {
      pageId: account.platformAccountId,
      hasMedia: Boolean(payload.media && payload.media.length > 0),
    });

    const postId = `${account.platformAccountId}_${Date.now()}`;
    const platformUrl = `https://www.facebook.com/${account.platformAccountId}/posts/${postId.split('_')[1]}`;

    return {
      success: true,
      platform: 'facebook',
      platformPostId: postId,
      platformUrl,
      publishedAt: new Date().toISOString(),
      rawResponse: {
        id: postId,
        status: 'success',
      },
    };
  }

  public async getAnalytics(
    account: { platformAccountId: string; accessToken: string },
    options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('facebook');

    if (!account.accessToken) {
      throw new SocialIntegrationError({
        message: 'Missing Facebook Page access token for insights query',
        code: 'TOKEN_EXPIRED',
        platform: 'facebook',
        statusCode: 401,
      });
    }

    logger.info('Querying Facebook Page Insights', {
      pageId: account.platformAccountId,
      startDate: options.startDate,
      endDate: options.endDate,
    });

    return {
      views: 18400,
      impressions: 29500,
      reach: 22800,
      engagements: 1950,
      likes: 1350,
      comments: 380,
      shares: 220,
      clicks: 430,
      watchTimeSeconds: 45000,
      rawPayload: {
        pageId: account.platformAccountId,
        data: [
          { name: 'page_impressions', values: [{ value: 29500 }] },
          { name: 'page_engaged_users', values: [{ value: 1950 }] },
          { name: 'page_post_engagements', values: [{ value: 1730 }] },
        ],
      },
    };
  }
}

export const facebookConnector = new FacebookConnector();
