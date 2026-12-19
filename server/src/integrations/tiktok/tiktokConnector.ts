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

export class TikTokConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'tiktok';
  private clientKey: string;

  constructor(clientKey = process.env.TIKTOK_CLIENT_KEY || 'unconfigured-tiktok-client-key') {
    this.clientKey = clientKey;
  }

  public getAuthorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string {
    const params = new URLSearchParams({
      client_key: this.clientKey,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'user.info.basic,video.publish,video.upload,video.list',
      state,
    });
    if (codeChallenge) {
      params.append('code_challenge', codeChallenge);
      params.append('code_challenge_method', 'S256');
    }
    return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
  }

  public async exchangeCode(
    _code: string,
    _redirectUri: string,
    _codeVerifier?: string,
  ): Promise<TokenExchangeResult> {
    assertProviderTransport('tiktok');
    throw new SocialIntegrationError({
      message: 'TikTok OAuth token exchange transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'tiktok',
      statusCode: 501,
    });
  }

  public async refreshToken(
    _refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    assertProviderTransport('tiktok');
    throw new SocialIntegrationError({
      message: 'TikTok token refresh transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'tiktok',
      statusCode: 501,
    });
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.tiktok;
    if (!payload.media || payload.media.length === 0) {
      errors.push('TikTok requires at least one video or photo carousel item.');
    } else {
      const first = payload.media[0];
      if (first.mediaType === 'video' && first.fileSizeBytes > caps.maxVideoSizeBytes) {
        errors.push('TikTok video exceeds maximum size limit of 4 GB.');
      }
      if (
        first.mediaType === 'video' &&
        first.durationSeconds &&
        first.durationSeconds > caps.maxVideoDurationSeconds
      ) {
        errors.push('TikTok video duration exceeds maximum limit of 10 minutes.');
      }
      if (payload.media.length > caps.maxMediaCount) {
        errors.push(`TikTok supports at most ${caps.maxMediaCount} media items.`);
      }
    }
    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(
        `TikTok caption length (${payload.content.length}) exceeds ${caps.maxCaptionLength} characters.`,
      );
    }
    return { valid: errors.length === 0, errors };
  }

  public async publishPost(
    _account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('tiktok');
    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `TikTok validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'tiktok',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }
    throw new SocialIntegrationError({
      message: 'TikTok publishing transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'tiktok',
      statusCode: 501,
    });
  }

  public async getAnalytics(
    _account: { platformAccountId: string; accessToken: string },
    _options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('tiktok');
    throw new SocialIntegrationError({
      message: 'TikTok analytics transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'tiktok',
      statusCode: 501,
    });
  }
}

export const tiktokConnector = new TikTokConnector();
