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
import { SocialIntegrationError } from '../core/integrationErrors.js';
import { logger } from '../../utils/logger.js';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_REVOKE_URL = 'https://oauth2.googleapis.com/revoke';
const YOUTUBE_CHANNELS_URL = 'https://www.googleapis.com/youtube/v3/channels';
const YOUTUBE_UPLOAD_URL = 'https://www.googleapis.com/upload/youtube/v3/videos';
const YOUTUBE_ANALYTICS_URL = 'https://youtubeanalytics.googleapis.com/v2/reports';

const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
  'https://www.googleapis.com/auth/userinfo.profile',
];

// Conservative server-memory ceiling for single-shot serverless resumable upload.
// Larger assets must be streamed or uploaded directly from client to Google's session URI.
const MAX_SERVER_BUFFER_BYTES = 256 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 30_000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface GoogleErrorPayload {
  error?:
    | string
    | {
        code?: number;
        message?: string;
        status?: string;
        errors?: Array<{ reason?: string; message?: string; domain?: string }>;
      };
  error_description?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
}

interface YouTubeChannelsResponse {
  items?: Array<{
    id?: string;
    snippet?: {
      title?: string;
      customUrl?: string;
      thumbnails?: {
        default?: { url?: string };
        medium?: { url?: string };
      };
    };
    statistics?: {
      subscriberCount?: string;
      videoCount?: string;
      viewCount?: string;
    };
  }>;
}

interface YouTubeVideoResponse {
  id?: string;
  kind?: string;
  snippet?: {
    title?: string;
    description?: string;
    channelId?: string;
  };
  status?: {
    uploadStatus?: string;
    privacyStatus?: string;
  };
}

interface YouTubeAnalyticsResponse {
  kind?: string;
  columnHeaders?: Array<{ name: string; columnType?: string; dataType?: string }>;
  rows?: Array<Array<string | number>>;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80:') ||
    host.startsWith('::ffff:127.') ||
    host.startsWith('::ffff:10.') ||
    host.startsWith('::ffff:192.168.') ||
    host.startsWith('::ffff:169.254.') ||
    /^::ffff:172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

function validateSafeMediaUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SocialIntegrationError({
      message: 'YouTube video URL is invalid.',
      code: 'VALIDATION_FAILED',
      platform: 'youtube',
      statusCode: 400,
    });
  }
  if (parsed.protocol !== 'https:') {
    throw new SocialIntegrationError({
      message: 'YouTube video source URL must use HTTPS.',
      code: 'VALIDATION_FAILED',
      platform: 'youtube',
      statusCode: 400,
    });
  }
  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    throw new SocialIntegrationError({
      message: 'YouTube video source URL cannot target localhost or private networks.',
      code: 'VALIDATION_FAILED',
      platform: 'youtube',
      statusCode: 400,
    });
  }
  return parsed;
}

function parseRetryAfterSeconds(header: string | null): number | undefined {
  if (!header) return undefined;
  const num = Number(header.trim());
  if (Number.isFinite(num) && num >= 0) return Math.round(num);
  const dateMs = Date.parse(header);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, Math.round((dateMs - Date.now()) / 1000));
  }
  return undefined;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new SocialIntegrationError({
        message: 'Google API request timed out.',
        code: 'PLATFORM_UNAVAILABLE',
        platform: 'youtube',
        isRetryable: true,
        statusCode: 504,
      });
    }
    throw new SocialIntegrationError({
      message: `Unable to reach Google API: ${err instanceof Error ? err.message : 'network error'}`,
      code: 'PLATFORM_UNAVAILABLE',
      platform: 'youtube',
      isRetryable: true,
      statusCode: 503,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function safeParseJson<T>(res: Response): Promise<T | null> {
  const text = await res.text().catch(() => '');
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function mapGoogleApiError(
  res: Response,
  body: GoogleErrorPayload | null,
  context: string,
  isRefresh = false,
): SocialIntegrationError {
  const retryAfterSeconds = parseRetryAfterSeconds(res.headers.get('retry-after'));
  const oauthError = typeof body?.error === 'string' ? body.error : undefined;
  const apiError = typeof body?.error === 'object' && body?.error !== null ? body.error : undefined;
  const reasons = (apiError?.errors || []).map((e) => e.reason || '').filter(Boolean);
  const message =
    body?.error_description ||
    apiError?.message ||
    (oauthError ? `${context}: ${oauthError}` : `${context} failed with HTTP ${res.status}`);

  if (oauthError === 'invalid_grant') {
    return new SocialIntegrationError({
      message: isRefresh
        ? 'Google refresh token revoked or expired. Please reconnect YouTube.'
        : 'Google authorization code is invalid or expired.',
      code: isRefresh ? 'TOKEN_REVOKED' : 'PERMISSION_DENIED',
      platform: 'youtube',
      statusCode: isRefresh ? 401 : 400,
      isRetryable: false,
      details: { oauthError },
    });
  }

  if (
    res.status === 429 ||
    reasons.some((r) =>
      ['quotaExceeded', 'rateLimitExceeded', 'userRateLimitExceeded', 'dailyLimitExceeded'].includes(
        r,
      ),
    )
  ) {
    return new SocialIntegrationError({
      message: `YouTube API rate limit or quota exceeded: ${message}`,
      code: 'RATE_LIMITED',
      platform: 'youtube',
      isRetryable: true,
      retryAfterSeconds,
      statusCode: 429,
      details: { reasons },
    });
  }

  if (res.status === 401) {
    return new SocialIntegrationError({
      message: `YouTube access token expired or invalid: ${message}`,
      code: 'TOKEN_EXPIRED',
      platform: 'youtube',
      isRetryable: false,
      statusCode: 401,
    });
  }

  if (res.status === 403) {
    return new SocialIntegrationError({
      message: `YouTube permission denied: ${message}`,
      code: 'PERMISSION_DENIED',
      platform: 'youtube',
      isRetryable: false,
      statusCode: 403,
      details: { reasons },
    });
  }

  if (res.status >= 500) {
    return new SocialIntegrationError({
      message: `Google API temporarily unavailable: ${message}`,
      code: 'PLATFORM_UNAVAILABLE',
      platform: 'youtube',
      isRetryable: true,
      retryAfterSeconds,
      statusCode: 503,
    });
  }

  return new SocialIntegrationError({
    message,
    code: 'VALIDATION_FAILED',
    platform: 'youtube',
    isRetryable: false,
    statusCode: res.status >= 400 ? res.status : 400,
    details: { oauthError, reasons },
  });
}

export class YouTubeConnector implements ISocialConnector {
  public readonly platform: SocialPlatform = 'youtube';
  private readonly explicitClientId?: string;
  private readonly explicitClientSecret?: string;

  constructor(clientId?: string, clientSecret?: string) {
    this.explicitClientId = clientId?.trim() || undefined;
    this.explicitClientSecret = clientSecret?.trim() || undefined;
  }

  private getClientId(): string {
    const id = this.explicitClientId ?? process.env.GOOGLE_CLIENT_ID?.trim();
    if (!id) {
      throw new SocialIntegrationError({
        message: 'YouTube OAuth requires GOOGLE_CLIENT_ID configured on the backend.',
        code: 'PROVIDER_CREDENTIALS_MISSING',
        platform: 'youtube',
        statusCode: 503,
      });
    }
    return id;
  }

  private getClientCredentials(): { clientId: string; clientSecret: string } {
    const clientId = this.explicitClientId ?? process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = this.explicitClientSecret ?? process.env.GOOGLE_CLIENT_SECRET?.trim();
    const missing: string[] = [];
    if (!clientId) missing.push('GOOGLE_CLIENT_ID');
    if (!clientSecret) missing.push('GOOGLE_CLIENT_SECRET');
    if (missing.length > 0) {
      throw new SocialIntegrationError({
        message: `YouTube OAuth requires ${missing.join(' and ')} configured on the backend.`,
        code: 'PROVIDER_CREDENTIALS_MISSING',
        platform: 'youtube',
        statusCode: 503,
        details: { missingEnvVars: missing },
      });
    }
    return { clientId: clientId!, clientSecret: clientSecret! };
  }

  public getAuthorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string {
    const clientId = this.getClientId();
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: YOUTUBE_SCOPES.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state,
    });

    if (codeChallenge) {
      params.append('code_challenge', codeChallenge);
      params.append('code_challenge_method', 'S256');
    }

    return `${GOOGLE_AUTH_URL}?${params.toString()}`;
  }

  public async exchangeCode(
    code: string,
    redirectUri: string,
    codeVerifier?: string,
  ): Promise<TokenExchangeResult> {
    if (!code || !code.trim()) {
      throw new SocialIntegrationError({
        message: 'Authorization code is required for Google OAuth exchange.',
        code: 'PERMISSION_DENIED',
        platform: 'youtube',
        statusCode: 400,
      });
    }

    const { clientId, clientSecret } = this.getClientCredentials();
    logger.info('Exchanging OAuth authorization code with Google for YouTube tokens', {
      redirectUri,
    });

    const form = new URLSearchParams({
      code: code.trim(),
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });
    if (codeVerifier) {
      form.append('code_verifier', codeVerifier);
    }

    const tokenRes = await fetchWithTimeout(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });

    const tokenBody = await safeParseJson<GoogleTokenResponse & GoogleErrorPayload>(tokenRes);
    if (!tokenRes.ok) {
      throw mapGoogleApiError(tokenRes, tokenBody, 'Google OAuth token exchange');
    }
    if (!tokenBody?.access_token) {
      throw new SocialIntegrationError({
        message: 'Google OAuth token response did not include an access_token.',
        code: 'INTERNAL_CONNECTOR_ERROR',
        platform: 'youtube',
        statusCode: 502,
      });
    }

    const channelRes = await fetchWithTimeout(
      `${YOUTUBE_CHANNELS_URL}?part=snippet,statistics&mine=true`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${tokenBody.access_token}` },
      },
    );
    const channelBody = await safeParseJson<YouTubeChannelsResponse & GoogleErrorPayload>(
      channelRes,
    );
    if (!channelRes.ok) {
      throw mapGoogleApiError(channelRes, channelBody, 'YouTube channel lookup');
    }

    const channel = channelBody?.items?.[0];
    if (!channel?.id) {
      throw new SocialIntegrationError({
        message: 'Authenticated Google account does not have an associated YouTube channel.',
        code: 'ACCOUNT_NOT_FOUND',
        platform: 'youtube',
        statusCode: 404,
      });
    }

    const expiresInSeconds =
      typeof tokenBody.expires_in === 'number' && tokenBody.expires_in > 0
        ? tokenBody.expires_in
        : 3600;
    const tokenExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);
    const scopes = tokenBody.scope
      ? tokenBody.scope.split(/\s+/).filter(Boolean)
      : [...YOUTUBE_SCOPES];
    const subscriberCountRaw = channel.statistics?.subscriberCount;
    const videoCountRaw = channel.statistics?.videoCount;

    return {
      accessToken: tokenBody.access_token,
      refreshToken: tokenBody.refresh_token,
      expiresInSeconds,
      tokenExpiresAt,
      scopes,
      platformAccountId: channel.id,
      accountName: channel.snippet?.title || channel.id,
      avatarUrl: channel.snippet?.thumbnails?.medium?.url || channel.snippet?.thumbnails?.default?.url,
      accountType: 'channel',
      metadata: {
        channelId: channel.id,
        customUrl: channel.snippet?.customUrl,
        subscriberCount: subscriberCountRaw !== undefined ? Number(subscriberCountRaw) : undefined,
        videoCount: videoCountRaw !== undefined ? Number(videoCountRaw) : undefined,
      },
    };
  }

  public async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; tokenExpiresAt?: Date }> {
    if (!refreshToken || !refreshToken.trim()) {
      throw new SocialIntegrationError({
        message: 'Google refresh token is missing. Please reconnect YouTube.',
        code: 'TOKEN_REVOKED',
        platform: 'youtube',
        statusCode: 401,
      });
    }

    const { clientId, clientSecret } = this.getClientCredentials();
    const form = new URLSearchParams({
      refresh_token: refreshToken.trim(),
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
    });

    const res = await fetchWithTimeout(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    const body = await safeParseJson<GoogleTokenResponse & GoogleErrorPayload>(res);
    if (!res.ok) {
      throw mapGoogleApiError(res, body, 'Google token refresh', true);
    }
    if (!body?.access_token) {
      throw new SocialIntegrationError({
        message: 'Google token refresh response did not include an access_token.',
        code: 'INTERNAL_CONNECTOR_ERROR',
        platform: 'youtube',
        statusCode: 502,
      });
    }

    const expiresInSeconds =
      typeof body.expires_in === 'number' && body.expires_in > 0 ? body.expires_in : 3600;
    return {
      accessToken: body.access_token,
      refreshToken: body.refresh_token || refreshToken,
      tokenExpiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  public async revokeToken(token: string): Promise<void> {
    if (!token || !token.trim()) return;
    const form = new URLSearchParams({ token: token.trim() });
    const res = await fetchWithTimeout(GOOGLE_REVOKE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (!res.ok && res.status !== 400) {
      const body = await safeParseJson<GoogleErrorPayload>(res);
      throw mapGoogleApiError(res, body, 'Google token revocation');
    }
  }

  public validatePayload(payload: PublishPostPayload): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const caps = PLATFORM_CAPABILITY_MATRIX.youtube;

    if (!payload.media || payload.media.length === 0) {
      errors.push('YouTube requires at least one video attachment.');
    } else {
      const video = payload.media[0];
      if (video.mediaType !== 'video') {
        errors.push(
          `YouTube does not support image or document uploads. Received MIME: ${video.mimeType}`,
        );
      }
      if (video.fileSizeBytes > caps.maxVideoSizeBytes) {
        errors.push('Video exceeds maximum YouTube limit of 256GB.');
      }
      if (video.durationSeconds && video.durationSeconds > caps.maxVideoDurationSeconds) {
        errors.push('Video duration exceeds maximum YouTube limit of 12 hours.');
      }
      if (payload.isShortsOrReels) {
        if (video.durationSeconds && video.durationSeconds > 60) {
          errors.push('YouTube Shorts must be 60 seconds or less.');
        }
        if (video.aspectRatio && video.aspectRatio !== '9:16') {
          errors.push('YouTube Shorts must have a 9:16 vertical aspect ratio.');
        }
      }
    }

    if (payload.content.length > caps.maxCaptionLength) {
      errors.push(`Description length (${payload.content.length}) exceeds 5,000 characters.`);
    }

    if (payload.title && payload.title.length > 100) {
      errors.push(`Video title length (${payload.title.length}) exceeds 100 characters.`);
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
    if (!account.accessToken || !account.accessToken.trim()) {
      throw new SocialIntegrationError({
        message: 'YouTube access token is missing or expired.',
        code: 'TOKEN_EXPIRED',
        platform: 'youtube',
        statusCode: 401,
      });
    }

    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      const hasNonVideo = payload.media?.some((m) => m.mediaType !== 'video');
      throw new SocialIntegrationError({
        message: `YouTube validation failed: ${validation.errors.join('; ')}`,
        code: hasNonVideo ? 'UNSUPPORTED_OPERATION' : 'VALIDATION_FAILED',
        platform: 'youtube',
        statusCode: 400,
        details: { errors: validation.errors },
      });
    }

    const video = payload.media![0];
    const safeUrl = validateSafeMediaUrl(video.url);
    if (video.fileSizeBytes > MAX_SERVER_BUFFER_BYTES) {
      throw new SocialIntegrationError({
        message:
          'Video exceeds the 256 MB server-side buffered upload limit. Direct client resumable upload is required for larger files.',
        code: 'MEDIA_TOO_LARGE',
        platform: 'youtube',
        statusCode: 413,
      });
    }

    logger.info('Initiating YouTube resumable video upload', {
      channelId: account.platformAccountId,
      mimeType: video.mimeType,
      isShorts: payload.isShortsOrReels,
    });

    // Fetch source media bytes with SSRF guard and redirect validation
    let mediaUrl = safeUrl.toString();
    let mediaRes = await fetchWithTimeout(mediaUrl, { method: 'GET', redirect: 'manual' });
    if (mediaRes.status >= 300 && mediaRes.status < 400) {
      const redirectLoc = mediaRes.headers.get('location');
      if (!redirectLoc) {
        throw new SocialIntegrationError({
          message: 'Media source returned a redirect without Location header.',
          code: 'VALIDATION_FAILED',
          platform: 'youtube',
          statusCode: 400,
        });
      }
      mediaUrl = validateSafeMediaUrl(new URL(redirectLoc, mediaUrl).toString()).toString();
      mediaRes = await fetchWithTimeout(mediaUrl, { method: 'GET', redirect: 'manual' });
    }
    if (!mediaRes.ok) {
      throw new SocialIntegrationError({
        message: `Failed to retrieve video source media (HTTP ${mediaRes.status}).`,
        code: 'MISSING_MEDIA',
        platform: 'youtube',
        statusCode: 400,
      });
    }

    const contentLengthHeader = mediaRes.headers.get('content-length');
    if (contentLengthHeader && Number(contentLengthHeader) > MAX_SERVER_BUFFER_BYTES) {
      throw new SocialIntegrationError({
        message: 'Video source exceeds the 256 MB server-side buffered upload limit.',
        code: 'MEDIA_TOO_LARGE',
        platform: 'youtube',
        statusCode: 413,
      });
    }

    const mediaBytes = new Uint8Array(await mediaRes.arrayBuffer());
    if (mediaBytes.byteLength === 0) {
      throw new SocialIntegrationError({
        message: 'Retrieved video media file is empty.',
        code: 'MISSING_MEDIA',
        platform: 'youtube',
        statusCode: 400,
      });
    }
    if (mediaBytes.byteLength > MAX_SERVER_BUFFER_BYTES) {
      throw new SocialIntegrationError({
        message: 'Retrieved video media exceeds the 256 MB server-side buffered upload limit.',
        code: 'MEDIA_TOO_LARGE',
        platform: 'youtube',
        statusCode: 413,
      });
    }

    const contentType = video.mimeType || mediaRes.headers.get('content-type') || 'video/mp4';
    const privacyStatus = payload.privacyStatus ?? 'private';
    const title = (payload.title || 'Untitled Video').slice(0, 100);

    // Step 1: Initiate YouTube Data API v3 resumable upload session
    const initRes = await fetchWithTimeout(
      `${YOUTUBE_UPLOAD_URL}?uploadType=resumable&part=snippet,status`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': contentType,
          'X-Upload-Content-Length': String(mediaBytes.byteLength),
        },
        body: JSON.stringify({
          snippet: {
            title,
            description: payload.content,
            tags: payload.tags,
            categoryId: '22',
          },
          status: {
            privacyStatus,
            selfDeclaredMadeForKids: false,
          },
        }),
      },
    );

    if (!initRes.ok) {
      const initErr = await safeParseJson<GoogleErrorPayload>(initRes);
      throw mapGoogleApiError(initRes, initErr, 'YouTube resumable upload initiation');
    }

    const uploadSessionUri = initRes.headers.get('location');
    if (!uploadSessionUri) {
      throw new SocialIntegrationError({
        message: 'YouTube upload session response did not include a Location header.',
        code: 'INTERNAL_CONNECTOR_ERROR',
        platform: 'youtube',
        statusCode: 502,
      });
    }

    // Step 2: Upload raw binary payload to the Google session URI
    const uploadRes = await fetchWithTimeout(uploadSessionUri, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(mediaBytes.byteLength),
      },
      body: mediaBytes,
    });

    const uploadBody = await safeParseJson<YouTubeVideoResponse & GoogleErrorPayload>(uploadRes);
    if (!uploadRes.ok) {
      throw mapGoogleApiError(uploadRes, uploadBody, 'YouTube video binary upload');
    }
    if (!uploadBody?.id) {
      throw new SocialIntegrationError({
        message: 'YouTube upload completed without returning a video ID.',
        code: 'INTERNAL_CONNECTOR_ERROR',
        platform: 'youtube',
        statusCode: 502,
      });
    }

    const isShorts = Boolean(payload.isShortsOrReels || payload.content.includes('#Shorts'));
    const platformUrl = isShorts
      ? `https://youtube.com/shorts/${uploadBody.id}`
      : `https://youtube.com/watch?v=${uploadBody.id}`;

    return {
      success: true,
      platform: 'youtube',
      platformPostId: uploadBody.id,
      platformUrl,
      publishedAt: new Date().toISOString(),
      rawResponse: uploadBody as unknown as Record<string, unknown>,
    };
  }

  public async getAnalytics(
    account: { platformAccountId: string; accessToken: string },
    options: AnalyticsQueryOptions,
  ): Promise<NormalizedMetrics> {
    if (!account.accessToken || !account.accessToken.trim()) {
      throw new SocialIntegrationError({
        message: 'Missing YouTube access token for analytics query.',
        code: 'TOKEN_EXPIRED',
        platform: 'youtube',
        statusCode: 401,
      });
    }

    if (!DATE_RE.test(options.startDate) || !DATE_RE.test(options.endDate)) {
      throw new SocialIntegrationError({
        message: 'YouTube analytics dates must use YYYY-MM-DD format.',
        code: 'VALIDATION_FAILED',
        platform: 'youtube',
        statusCode: 400,
      });
    }

    const metrics = [
      'views',
      'estimatedMinutesWatched',
      'likes',
      'comments',
      'shares',
      'subscribersGained',
    ].join(',');
    const params = new URLSearchParams({
      ids: 'channel==mine',
      startDate: options.startDate,
      endDate: options.endDate,
      metrics,
    });

    const res = await fetchWithTimeout(`${YOUTUBE_ANALYTICS_URL}?${params.toString()}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${account.accessToken}` },
    });

    const body = await safeParseJson<YouTubeAnalyticsResponse & GoogleErrorPayload>(res);
    if (!res.ok) {
      throw mapGoogleApiError(res, body, 'YouTube Analytics query');
    }

    const headers = body?.columnHeaders || [];
    const colIndex = (name: string) => headers.findIndex((h) => h.name === name);
    const sumCol = (name: string): number => {
      const idx = colIndex(name);
      if (idx < 0 || !body?.rows) return 0;
      return body.rows.reduce((acc, row) => acc + (Number(row[idx]) || 0), 0);
    };

    const views = sumCol('views');
    const estimatedMinutesWatched = sumCol('estimatedMinutesWatched');
    const likes = sumCol('likes');
    const comments = sumCol('comments');
    const shares = sumCol('shares');
    const subscribersGained = sumCol('subscribersGained');

    return {
      views,
      // YouTube Analytics API v2 reports.query does not expose impressions, reach, or clicks.
      // Return 0 honestly rather than inventing estimates.
      impressions: 0,
      reach: 0,
      engagements: likes + comments + shares,
      likes,
      comments,
      shares,
      clicks: 0,
      watchTimeSeconds: Math.round(estimatedMinutesWatched * 60),
      subscribersGained,
      rawPayload: {
        channelId: account.platformAccountId,
        startDate: options.startDate,
        endDate: options.endDate,
        unavailableMetrics: ['impressions', 'reach', 'clicks'],
        response: body ?? {},
      },
    };
  }
}

export const youtubeConnector = new YouTubeConnector();
