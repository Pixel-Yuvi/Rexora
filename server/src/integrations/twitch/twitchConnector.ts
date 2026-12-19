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

export class TwitchConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'twitch';
  private clientId: string;

  constructor(clientId = process.env.TWITCH_CLIENT_ID || 'unconfigured-twitch-client-id') {
    this.clientId = clientId;
  }

  public getAuthorizationUrl(state: string, redirectUri: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'channel:manage:schedule clips:edit user:read:email',
      state,
    });
    return `https://id.twitch.tv/oauth2/authorize?${params.toString()}`;
  }

  public async exchangeCode(
    _code: string,
    _redirectUri: string,
    _codeVerifier?: string,
  ): Promise<TokenExchangeResult> {
    assertProviderTransport('twitch');
    throw new SocialIntegrationError({
      message: 'Twitch OAuth token exchange transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'twitch',
      statusCode: 501,
    });
  }

  public async refreshToken(
    _refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    assertProviderTransport('twitch');
    throw new SocialIntegrationError({
      message: 'Twitch token refresh transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'twitch',
      statusCode: 501,
    });
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.twitch;
    const title = (payload.title || payload.content || '').trim();
    if (!title) {
      errors.push('Twitch stream segment requires a title.');
    } else if (title.length > caps.maxCaptionLength) {
      errors.push(
        `Twitch title length (${title.length}) exceeds ${caps.maxCaptionLength} characters.`,
      );
    }
    return { valid: errors.length === 0, errors };
  }

  public async publishPost(
    _account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('twitch');
    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `Twitch validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'twitch',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }
    throw new SocialIntegrationError({
      message: 'Twitch Helix publishing transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'twitch',
      statusCode: 501,
    });
  }

  public async getAnalytics(
    _account: { platformAccountId: string; accessToken: string },
    _options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('twitch');
    throw new SocialIntegrationError({
      message: 'Twitch analytics transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'twitch',
      statusCode: 501,
    });
  }
}

export const twitchConnector = new TwitchConnector();
