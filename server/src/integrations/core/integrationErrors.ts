import { SocialPlatform } from './providerInterface.js';

export type IntegrationErrorCode =
  | 'TOKEN_EXPIRED'
  | 'TOKEN_REVOKED'
  | 'RATE_LIMITED'
  | 'INVALID_ASPECT_RATIO'
  | 'MEDIA_TOO_LARGE'
  | 'CONTAINER_PROCESSING_FAILED'
  | 'PLATFORM_UNAVAILABLE'
  | 'PERMISSION_DENIED'
  | 'VALIDATION_FAILED'
  | 'MISSING_MEDIA'
  | 'ACCOUNT_NOT_FOUND'
  | 'PROVIDER_CREDENTIALS_MISSING'
  | 'UNSUPPORTED_OPERATION'
  | 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED'
  | 'INTERNAL_CONNECTOR_ERROR';

/**
 * The provider connectors build a publish result locally. They do not yet send
 * an HTTP request to YouTube, Instagram or Facebook.
 *
 * Publishing must therefore fail loudly rather than report a success for a post
 * that was never sent. Set REXORA_ALLOW_SIMULATED_PROVIDER=true only in local
 * experiments, never in production.
 */
export function assertProviderTransport(platform: SocialPlatform): void {
  if (process.env.REXORA_ALLOW_SIMULATED_PROVIDER === 'true') return;
  throw new SocialIntegrationError({
    message:
      `${platform} publishing is not connected to the provider API yet. ` +
      'No request was sent, so this post was not published.',
    code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
    platform,
    statusCode: 501,
  });
}

export class SocialIntegrationError extends Error {
  public readonly code: IntegrationErrorCode;
  public readonly platform: SocialPlatform;
  public readonly isRetryable: boolean;
  public readonly retryAfterSeconds?: number;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(options: {
    message: string;
    code: IntegrationErrorCode;
    platform: SocialPlatform;
    isRetryable?: boolean;
    retryAfterSeconds?: number;
    statusCode?: number;
    details?: Record<string, unknown>;
  }) {
    super(options.message);
    this.name = 'SocialIntegrationError';
    this.code = options.code;
    this.platform = options.platform;
    this.isRetryable = options.isRetryable ?? false;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.statusCode = options.statusCode ?? (options.isRetryable ? 503 : 400);
    this.details = options.details;
  }
}

/**
 * Calculates exponential backoff with full jitter to avoid thundering herd problem.
 * Formula: min(maxSeconds, baseSeconds * 2^attempt) * (0.5 + Math.random() * 0.5)
 */
export function calculateBackoffSeconds(
  attempt: number,
  baseSeconds = 60,
  maxSeconds = 900,
): number {
  const exponential = Math.min(maxSeconds, baseSeconds * Math.pow(2, Math.max(0, attempt)));
  const jitter = 0.5 + Math.random() * 0.5;
  return Math.round(exponential * jitter);
}

export function isRetryableErrorCode(code: IntegrationErrorCode): boolean {
  switch (code) {
    case 'RATE_LIMITED':
    case 'PLATFORM_UNAVAILABLE':
    case 'CONTAINER_PROCESSING_FAILED':
      return true;
    case 'TOKEN_EXPIRED':
    case 'TOKEN_REVOKED':
    case 'INVALID_ASPECT_RATIO':
    case 'MEDIA_TOO_LARGE':
    case 'PERMISSION_DENIED':
    case 'VALIDATION_FAILED':
    case 'MISSING_MEDIA':
    case 'ACCOUNT_NOT_FOUND':
    case 'PROVIDER_CREDENTIALS_MISSING':
    case 'UNSUPPORTED_OPERATION':
    default:
      return false;
  }
}
