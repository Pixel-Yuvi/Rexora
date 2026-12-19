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

export class XConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'x';
  private clientId: string;

  constructor(clientId = process.env.X_CLIENT_ID || 'unconfigured-x-client-id') {
    this.clientId = clientId;
  }

  public getAuthorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'tweet.read tweet.write users.read offline.access',
      state,
    });
    if (codeChallenge) {
      params.append('code_challenge', codeChallenge);
      params.append('code_challenge_method', 'S256');
    }
    return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
  }

  public async exchangeCode(
    _code: string,
    _redirectUri: string,
    _codeVerifier?: string,
  ): Promise<TokenExchangeResult> {
    assertProviderTransport('x');
    throw new SocialIntegrationError({
      message: 'X OAuth token exchange transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'x',
      statusCode: 501,
    });
  }

  public async refreshToken(
    _refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    assertProviderTransport('x');
    throw new SocialIntegrationError({
      message: 'X token refresh transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'x',
      statusCode: 501,
    });
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.x;
    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(
        `X post length (${payload.content.length}) exceeds ${caps.maxCaptionLength} characters.`,
      );
    }
    if (payload.media && payload.media.length > caps.maxMediaCount) {
      errors.push(`X supports at most ${caps.maxMediaCount} media attachments.`);
    }
    if (payload.media) {
      for (const item of payload.media) {
        if (item.mediaType === 'video' && item.durationSeconds && item.durationSeconds > caps.maxVideoDurationSeconds) {
          errors.push('X standard video exceeds maximum duration of 140 seconds.');
        }
        if (item.mediaType === 'image' && item.fileSizeBytes > caps.maxImageSizeBytes) {
          errors.push('X image exceeds maximum size of 5 MB.');
        }
      }
    }
    return { valid: errors.length === 0, errors };
  }

  public async publishPost(
    _account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('x');
    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `X validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'x',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }
    throw new SocialIntegrationError({
      message: 'X publishing transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'x',
      statusCode: 501,
    });
  }

  public async getAnalytics(
    _account: { platformAccountId: string; accessToken: string },
    _options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('x');
    throw new SocialIntegrationError({
      message: 'X analytics transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'x',
      statusCode: 501,
    });
  }
}

export const xConnector = new XConnector();
