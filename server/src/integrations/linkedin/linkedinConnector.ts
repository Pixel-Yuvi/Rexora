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

export class LinkedInConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'linkedin';
  private clientId: string;

  constructor(clientId = process.env.LINKEDIN_CLIENT_ID || 'unconfigured-linkedin-client-id') {
    this.clientId = clientId;
  }

  public getAuthorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid profile w_member_social',
      state,
    });
    if (codeChallenge) {
      params.append('code_challenge', codeChallenge);
      params.append('code_challenge_method', 'S256');
    }
    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  public async exchangeCode(
    _code: string,
    _redirectUri: string,
    _codeVerifier?: string,
  ): Promise<TokenExchangeResult> {
    assertProviderTransport('linkedin');
    throw new SocialIntegrationError({
      message: 'LinkedIn OAuth token exchange transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'linkedin',
      statusCode: 501,
    });
  }

  public async refreshToken(
    _refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    assertProviderTransport('linkedin');
    throw new SocialIntegrationError({
      message: 'LinkedIn token refresh transport is not configured.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'linkedin',
      statusCode: 501,
    });
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.linkedin;
    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(
        `LinkedIn post length (${payload.content.length}) exceeds ${caps.maxCaptionLength} characters.`,
      );
    }
    if (payload.media && payload.media.length > caps.maxMediaCount) {
      errors.push(`LinkedIn supports at most ${caps.maxMediaCount} media attachments.`);
    }
    return { valid: errors.length === 0, errors };
  }

  public async publishPost(
    _account: { platformAccountId: string; accessToken: string },
    payload: PublishPostPayload,
  ): Promise<PublishResult> {
    assertProviderTransport('linkedin');
    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      throw new SocialIntegrationError({
        message: `LinkedIn validation failed: ${validation.errors.join('; ')}`,
        code: 'VALIDATION_FAILED',
        platform: 'linkedin',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }
    throw new SocialIntegrationError({
      message: 'LinkedIn publishing transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'linkedin',
      statusCode: 501,
    });
  }

  public async getAnalytics(
    _account: { platformAccountId: string; accessToken: string },
    _options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    assertProviderTransport('linkedin');
    throw new SocialIntegrationError({
      message: 'LinkedIn analytics transport is not implemented yet.',
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      platform: 'linkedin',
      statusCode: 501,
    });
  }
}

export const linkedinConnector = new LinkedInConnector();
