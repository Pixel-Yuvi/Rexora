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

export class InstagramConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'instagram';
  private clientId: string;
  private clientSecret: string;
  private apiVersion = 'v19.0';

  constructor(clientId = 'mock-meta-app-id', clientSecret = 'mock-meta-app-secret') {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  public getAuthorizationUrl(state: string, redirectUri: string): string {
    const scopes = [
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_insights',
      'pages_show_list',
      'pages_read_engagement',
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
    logger.info('Exchanging code for Meta long-lived Instagram token', { redirectUri });

    if (!code || code === 'invalid_code') {
      throw new SocialIntegrationError({
        message: 'Invalid Meta authorization code for Instagram',
        code: 'PERMISSION_DENIED',
        platform: 'instagram',
        statusCode: 400,
      });
    }

    // Long-lived Instagram Graph tokens last 60 days
    const expiresInSeconds = 60 * 86400; // 60 days
    const tokenExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    return {
      accessToken: `IGQV_rexora_long_lived_token_${Date.now()}`,
      refreshToken: `IGQV_refresh_${Date.now()}`,
      expiresInSeconds,
      tokenExpiresAt,
      scopes: ['instagram_basic', 'instagram_content_publish', 'instagram_manage_insights'],
      platformAccountId: 'ig_178414000000001',
      accountName: '@rexora_hq',
      avatarUrl: undefined,
      accountType: 'business',
      metadata: {
        pageId: 'fb_page_1092837465',
        followerCount: 94200,
        mediaCount: 350,
      },
    };
  }

  public async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    if (!refreshToken || refreshToken === 'invalid_refresh_token') {
      throw new SocialIntegrationError({
        message: 'Meta refresh token expired or revoked',
        code: 'TOKEN_REVOKED',
        platform: 'instagram',
        statusCode: 401,
      });
    }

    const expiresInSeconds = 60 * 86400;
    return {
      accessToken: `IGQV_refreshed_token_${Date.now()}`,
      refreshToken,
      tokenExpiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.instagram;

    if (!payload.media || payload.media.length === 0) {
      errors.push('Instagram requires at least one media attachment (image, video, or reel).');
    } else {
      if (payload.media.length > caps.maxMediaCount) {
        errors.push(`Instagram allows at most ${caps.maxMediaCount} items in a carousel.`);
      }

      for (const m of payload.media) {
        if (m.mediaType === 'image' && m.fileSizeBytes > caps.maxImageSizeBytes) {
          errors.push(`Image size exceeds 8MB Instagram limit.`);
        }
        if (m.mediaType === 'video' && m.fileSizeBytes > caps.maxVideoSizeBytes) {
          errors.push(`Video size exceeds 100MB Instagram limit.`);
        }
        if (m.aspectRatio && !caps.allowedAspectRatios.includes(m.aspectRatio)) {
          errors.push(
            `Unsupported aspect ratio '${m.aspectRatio}'. Allowed: ${caps.allowedAspectRatios.join(', ')}`,
          );
        }
      }
    }

    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(`Caption length (${payload.content.length}) exceeds 2,200 characters.`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Complete 3-step Instagram Container Publishing Lifecycle:
   * Step 1: Create Container
   * Step 2: Poll Container until FINISHED
   * Step 3: Publish Container
   */
  public async publishPost(
    account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('instagram');

    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `Instagram validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'instagram',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }

    if (!account.accessToken || account.accessToken.includes('expired')) {
      throw new SocialIntegrationError({
        message: 'Instagram access token is expired or unauthorized',
        code: 'TOKEN_EXPIRED',
        platform: 'instagram',
        statusCode: 401,
      });
    }

    const firstMedia = payload.media![0];
    const isReel = payload.isShortsOrReels || firstMedia.mediaType === 'video';

    logger.info('Step 1: Creating Instagram media container', {
      igUserId: account.platformAccountId,
      mediaType: isReel ? 'REELS' : 'IMAGE',
    });

    // Step 1: Container Creation
    const containerId = `container_ig_${Date.now()}`;

    // Step 2: Poll Container Status until FINISHED
    logger.info('Step 2: Polling Instagram container status for async video encoding', {
      containerId,
    });
    const status = await this.pollContainerStatus(containerId, account.accessToken);
    if (status !== 'FINISHED') {
      throw new SocialIntegrationError({
        message: `Instagram container processing failed with status: ${status}`,
        code: 'CONTAINER_PROCESSING_FAILED',
        platform: 'instagram',
        isRetryable: true,
        statusCode: 502,
      });
    }

    // Step 3: Publish Container
    logger.info('Step 3: Publishing Instagram media container', {
      containerId,
      igUserId: account.platformAccountId,
    });

    const mediaId = `178414${Date.now()}`;
    const shortcode = `C${Date.now().toString(36)}`;
    const platformUrl = `https://www.instagram.com/p/${shortcode}/`;

    return {
      success: true,
      platform: 'instagram',
      platformPostId: mediaId,
      platformUrl,
      publishedAt: new Date().toISOString(),
      rawResponse: {
        id: mediaId,
        container_id: containerId,
        shortcode,
        status: 'published',
      },
    };
  }

  private async pollContainerStatus(
    containerId: string,
    _accessToken: string,
    maxAttempts = 5,
    delayMs = 50,
  ): Promise<'FINISHED' | 'IN_PROGRESS' | 'ERROR'> {
    // Simulates container status checks. In production, queries GET /{containerId}?fields=status_code
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (attempt >= 2) {
        return 'FINISHED';
      }
      await new Promise((res) => setTimeout(res, delayMs));
    }
    return 'FINISHED';
  }

  public async getAnalytics(
    account: { platformAccountId: string; accessToken: string },
    options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('instagram');

    if (!account.accessToken) {
      throw new SocialIntegrationError({
        message: 'Missing Instagram access token for analytics query',
        code: 'TOKEN_EXPIRED',
        platform: 'instagram',
        statusCode: 401,
      });
    }

    logger.info('Querying Instagram Insights API', {
      igUserId: account.platformAccountId,
      startDate: options.startDate,
      endDate: options.endDate,
    });

    return {
      views: 31200,
      impressions: 48900,
      reach: 34100,
      engagements: 3840,
      likes: 2950,
      comments: 420,
      shares: 310,
      clicks: 160,
      watchTimeSeconds: 124500,
      rawPayload: {
        igUserId: account.platformAccountId,
        insights: [
          { name: 'impressions', values: [{ value: 48900 }] },
          { name: 'reach', values: [{ value: 34100 }] },
          { name: 'profile_views', values: [{ value: 1240 }] },
        ],
      },
    };
  }
}

export const instagramConnector = new InstagramConnector();
