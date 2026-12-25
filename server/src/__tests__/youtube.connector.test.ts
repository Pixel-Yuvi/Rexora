/**
 * YouTubeConnector — Isolated Mocked-HTTP Unit & Integration Tests
 *
 * NOTE: Every HTTP call in this file is intercepted by a Jest mock of `global.fetch`.
 * Passing this suite verifies request construction, state/credential guards, error mapping,
 * rate-limit handling, and SSRF checks — NOT a live Google/YouTube end-to-end connection.
 */
import { YouTubeConnector } from '../integrations/youtube/youtubeConnector.js';
import { oauthManager } from '../integrations/core/oauthManager.js';
import { socialAccountService } from '../services/socialAccountService.js';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

describe('YouTubeConnector (Mocked HTTP — NOT live provider E2E)', () => {
  const originalFetch = global.fetch;
  const originalClientId = process.env.GOOGLE_CLIENT_ID;
  const originalClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  let fetchMock: jest.Mock;

  beforeEach(() => {
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'test-google-client-secret';
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
    else process.env.GOOGLE_CLIENT_ID = originalClientId;
    if (originalClientSecret === undefined) delete process.env.GOOGLE_CLIENT_SECRET;
    else process.env.GOOGLE_CLIENT_SECRET = originalClientSecret;
    jest.restoreAllMocks();
  });

  describe('Credentials & OAuth URL / State guards', () => {
    it('fails closed with PROVIDER_CREDENTIALS_MISSING when GOOGLE_CLIENT_ID is unset', () => {
      delete process.env.GOOGLE_CLIENT_ID;
      const yt = new YouTubeConnector();
      expect(() =>
        yt.getAuthorizationUrl('state-1', 'https://app.example.com/auth/callback', 'chal-1'),
      ).toThrow(/GOOGLE_CLIENT_ID/);
    });

    it('fails closed with PROVIDER_CREDENTIALS_MISSING on exchangeCode when secret is unset', async () => {
      delete process.env.GOOGLE_CLIENT_SECRET;
      const yt = new YouTubeConnector();
      await expect(
        yt.exchangeCode('valid-code', 'https://app.example.com/auth/callback'),
      ).rejects.toMatchObject({
        code: 'PROVIDER_CREDENTIALS_MISSING',
        statusCode: 503,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('builds valid Google OAuth2 authorization URL with PKCE S256 and offline consent', () => {
      const yt = new YouTubeConnector();
      const url = new URL(
        yt.getAuthorizationUrl('state-xyz', 'https://app.example.com/auth/callback', 'chal-abc'),
      );
      expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
      expect(url.searchParams.get('client_id')).toBe(
        'test-google-client-id.apps.googleusercontent.com',
      );
      expect(url.searchParams.get('access_type')).toBe('offline');
      expect(url.searchParams.get('prompt')).toBe('consent');
      expect(url.searchParams.get('code_challenge')).toBe('chal-abc');
      expect(url.searchParams.get('code_challenge_method')).toBe('S256');
      expect(url.searchParams.get('scope')).toContain('youtube.upload');
      expect(url.searchParams.get('scope')).toContain('yt-analytics.readonly');
      expect(url.searchParams.get('client_id')).not.toContain('mock');
    });

    it('rejects invalid/tampered OAuth state before calling Google', async () => {
      const state = oauthManager.generateState(
        workspaceId,
        'youtube',
        'https://app.example.com/auth/callback',
        'verifier-1',
      );
      const tampered = `${state.split('.')[0]}.bad_signature_value`;
      await expect(
        socialAccountService.completeOAuthCallback({
          code: 'code-123',
          state: tampered,
          expectedPlatform: 'youtube',
        }),
      ).rejects.toMatchObject({
        code: 'PERMISSION_DENIED',
        statusCode: 403,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('Token Exchange & Channel Retrieval', () => {
    it('exchanges auth code for real token payload and fetches YouTube channel identity', async () => {
      fetchMock
        .mockResolvedValueOnce(
          jsonResponse({
            access_token: 'real-access-tok',
            refresh_token: 'real-refresh-tok',
            expires_in: 3599,
            scope:
              'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
          }),
        )
        .mockResolvedValueOnce(
          jsonResponse({
            items: [
              {
                id: 'UC999realchannel',
                snippet: {
                  title: 'Pixel Creator',
                  customUrl: '@pixelcreator',
                  thumbnails: { medium: { url: 'https://yt3.ggpht.com/avatar.jpg' } },
                },
                statistics: { subscriberCount: '1250', videoCount: '42' },
              },
            ],
          }),
        );

      const yt = new YouTubeConnector();
      const result = await yt.exchangeCode(
        'auth-code-99',
        'https://app.example.com/auth/callback',
        'pkce-verifier-99',
      );

      expect(fetchMock).toHaveBeenCalledTimes(2);
      const [tokenUrl, tokenInit] = fetchMock.mock.calls[0];
      expect(tokenUrl).toBe('https://oauth2.googleapis.com/token');
      expect(String(tokenInit.body)).toContain('grant_type=authorization_code');
      expect(String(tokenInit.body)).toContain('code_verifier=pkce-verifier-99');

      expect(fetchMock.mock.calls[1][0]).toBe(
        'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      );
      expect(result.accessToken).toBe('real-access-tok');
      expect(result.refreshToken).toBe('real-refresh-tok');
      expect(result.platformAccountId).toBe('UC999realchannel');
      expect(result.accountName).toBe('Pixel Creator');
      expect(result.metadata).toEqual({
        channelId: 'UC999realchannel',
        customUrl: '@pixelcreator',
        subscriberCount: 1250,
        videoCount: 42,
      });
    });

    it('rejects empty authorization code without calling Google', async () => {
      const yt = new YouTubeConnector();
      await expect(
        yt.exchangeCode('', 'https://app.example.com/auth/callback'),
      ).rejects.toMatchObject({
        code: 'PERMISSION_DENIED',
        statusCode: 400,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('maps invalid_grant on token exchange to 400 PERMISSION_DENIED', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ error: 'invalid_grant', error_description: 'Code was already redeemed.' }, 400),
      );
      const yt = new YouTubeConnector();
      await expect(
        yt.exchangeCode('used-code', 'https://app.example.com/auth/callback'),
      ).rejects.toMatchObject({
        code: 'PERMISSION_DENIED',
        statusCode: 400,
      });
    });

    it('fails with 404 ACCOUNT_NOT_FOUND when Google account has no YouTube channel', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-no-chan', expires_in: 3600 }))
        .mockResolvedValueOnce(jsonResponse({ items: [] }));

      const yt = new YouTubeConnector();
      await expect(
        yt.exchangeCode('code-no-chan', 'https://app.example.com/auth/callback'),
      ).rejects.toMatchObject({
        code: 'ACCOUNT_NOT_FOUND',
        statusCode: 404,
      });
    });
  });

  describe('Token Refresh & Revocation', () => {
    it('refreshes access token and preserves existing refresh token if Google omits a new one', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ access_token: 'new-access-tok', expires_in: 3600 }),
      );
      const yt = new YouTubeConnector();
      const refreshed = await yt.refreshToken('existing-refresh-tok');
      expect(refreshed.accessToken).toBe('new-access-tok');
      expect(refreshed.refreshToken).toBe('existing-refresh-tok');
      expect(refreshed.tokenExpiresAt!.getTime()).toBeGreaterThan(Date.now() + 3000 * 1000);
    });

    it('maps invalid_grant on refresh to 401 TOKEN_REVOKED', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }, 400),
      );
      const yt = new YouTubeConnector();
      await expect(yt.refreshToken('revoked-tok')).rejects.toMatchObject({
        code: 'TOKEN_REVOKED',
        statusCode: 401,
        isRetryable: false,
      });
    });

    it('revokes token via Google revoke endpoint and tolerates 400 already-revoked', async () => {
      fetchMock.mockResolvedValueOnce(new Response('', { status: 400 }));
      const yt = new YouTubeConnector();
      await expect(yt.revokeToken('old-tok')).resolves.toBeUndefined();
      expect(fetchMock.mock.calls[0][0]).toBe('https://oauth2.googleapis.com/revoke');
    });
  });

  describe('Publishing (2-Step Resumable Upload) & Error / Unsupported Handling', () => {
    const baseAccount = { platformAccountId: 'UC999realchannel', accessToken: 'valid-access-tok' };
    const baseVideo = {
      url: 'https://cdn.example.com/clip.mp4',
      mimeType: 'video/mp4',
      mediaType: 'video' as const,
      fileSizeBytes: 1024,
      durationSeconds: 30,
      aspectRatio: '9:16',
    };

    it('executes media fetch -> resumable session init -> binary PUT and returns YouTube video URL', async () => {
      const fakeBytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
      fetchMock
        .mockResolvedValueOnce(
          new Response(fakeBytes, {
            status: 200,
            headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(fakeBytes.byteLength) },
          }),
        )
        .mockResolvedValueOnce(
          new Response('', {
            status: 200,
            headers: { Location: 'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=sess-1' },
          }),
        )
        .mockResolvedValueOnce(
          jsonResponse({
            kind: 'youtube#video',
            id: 'abc123XYZ',
            status: { uploadStatus: 'uploaded', privacyStatus: 'private' },
          }),
        );

      const yt = new YouTubeConnector();
      const result = await yt.publishPost(baseAccount, {
        postId: 'post-1',
        workspaceId,
        title: 'Launch Clip',
        content: 'Real resumable upload #Shorts',
        media: [baseVideo],
        isShortsOrReels: true,
      });

      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(fetchMock.mock.calls[1][0]).toBe(
        'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      );
      expect(JSON.parse(String(fetchMock.mock.calls[1][1].body)).status.privacyStatus).toBe('private');
      expect(fetchMock.mock.calls[2][0]).toBe(
        'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=sess-1',
      );
      expect(result.success).toBe(true);
      expect(result.platformPostId).toBe('abc123XYZ');
      expect(result.platformUrl).toBe('https://youtube.com/shorts/abc123XYZ');
    });

    it('rejects unsupported image upload with UNSUPPORTED_OPERATION', async () => {
      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-img',
          workspaceId,
          content: 'Trying image upload',
          media: [
            {
              url: 'https://cdn.example.com/pic.png',
              mimeType: 'image/png',
              mediaType: 'image',
              fileSizeBytes: 500,
            },
          ],
        }),
      ).rejects.toMatchObject({
        code: 'UNSUPPORTED_OPERATION',
        statusCode: 400,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('blocks non-HTTPS and private/loopback media URLs (SSRF guard)', async () => {
      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-ssrf-1',
          workspaceId,
          content: 'http media',
          media: [{ ...baseVideo, url: 'http://cdn.example.com/clip.mp4' }],
        }),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED', statusCode: 400 });

      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-ssrf-2',
          workspaceId,
          content: 'loopback media',
          media: [{ ...baseVideo, url: 'https://127.0.0.1/secret.mp4' }],
        }),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED', statusCode: 400 });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects missing/empty access token as TOKEN_EXPIRED', async () => {
      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(
          { platformAccountId: 'UC1', accessToken: '' },
          { postId: 'p', workspaceId, content: 'x', media: [baseVideo] },
        ),
      ).rejects.toMatchObject({ code: 'TOKEN_EXPIRED', statusCode: 401 });
    });

    it('maps YouTube quotaExceeded 403 error to retryable 429 RATE_LIMITED', async () => {
      fetchMock
        .mockResolvedValueOnce(
          new Response(new Uint8Array([1, 2, 3, 4]), {
            status: 200,
            headers: { 'Content-Type': 'video/mp4', 'Content-Length': '4' },
          }),
        )
        .mockResolvedValueOnce(
          jsonResponse(
            {
              error: {
                code: 403,
                message: 'The request cannot be completed because you have exceeded your quota.',
                errors: [{ reason: 'quotaExceeded', message: 'Quota exceeded.' }],
              },
            },
            403,
            { 'Retry-After': '120' },
          ),
        );

      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-quota',
          workspaceId,
          title: 'Quota test',
          content: 'Testing quota error',
          media: [baseVideo],
        }),
      ).rejects.toMatchObject({
        code: 'RATE_LIMITED',
        statusCode: 429,
        isRetryable: true,
        retryAfterSeconds: 120,
      });
    });

    it('maps HTTP 401 during upload initiation to TOKEN_EXPIRED', async () => {
      fetchMock
        .mockResolvedValueOnce(
          new Response(new Uint8Array([1, 2, 3, 4]), {
            status: 200,
            headers: { 'Content-Type': 'video/mp4' },
          }),
        )
        .mockResolvedValueOnce(
          jsonResponse({ error: { code: 401, message: 'Invalid Credentials' } }, 401),
        );

      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-401',
          workspaceId,
          content: 'Expired token',
          media: [baseVideo],
        }),
      ).rejects.toMatchObject({ code: 'TOKEN_EXPIRED', statusCode: 401 });
    });

    it('maps HTTP 503 during upload to retryable PLATFORM_UNAVAILABLE', async () => {
      fetchMock
        .mockResolvedValueOnce(
          new Response(new Uint8Array([1, 2, 3, 4]), {
            status: 200,
            headers: { 'Content-Type': 'video/mp4' },
          }),
        )
        .mockResolvedValueOnce(
          jsonResponse({ error: { code: 503, message: 'Backend Error' } }, 503),
        );

      const yt = new YouTubeConnector();
      await expect(
        yt.publishPost(baseAccount, {
          postId: 'post-503',
          workspaceId,
          content: 'Server error',
          media: [baseVideo],
        }),
      ).rejects.toMatchObject({ code: 'PLATFORM_UNAVAILABLE', isRetryable: true });
    });
  });

  describe('Analytics (YouTube Analytics API v2)', () => {
    it('queries reports.query, aggregates rows honestly, and zeroes unavailable metrics', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({
          kind: 'youtubeAnalytics#resultTable',
          columnHeaders: [
            { name: 'views' },
            { name: 'estimatedMinutesWatched' },
            { name: 'likes' },
            { name: 'comments' },
            { name: 'shares' },
            { name: 'subscribersGained' },
          ],
          rows: [
            [120, 45, 10, 2, 3, 4],
            [80, 15, 5, 1, 0, 1],
          ],
        }),
      );

      const yt = new YouTubeConnector();
      const metrics = await yt.getAnalytics(
        { platformAccountId: 'UC999realchannel', accessToken: 'valid-tok' },
        { platformAccountId: 'UC999realchannel', startDate: '2026-12-01', endDate: '2026-12-24' },
      );

      expect(fetchMock.mock.calls[0][0]).toContain(
        'https://youtubeanalytics.googleapis.com/v2/reports?',
      );
      expect(fetchMock.mock.calls[0][0]).toContain('ids=channel%3D%3Dmine');
      expect(metrics.views).toBe(200);
      expect(metrics.watchTimeSeconds).toBe(3600);
      expect(metrics.likes).toBe(15);
      expect(metrics.comments).toBe(3);
      expect(metrics.shares).toBe(3);
      expect(metrics.engagements).toBe(21);
      expect(metrics.subscribersGained).toBe(5);
      expect(metrics.impressions).toBe(0);
      expect(metrics.reach).toBe(0);
      expect(metrics.clicks).toBe(0);
    });

    it('rejects invalid date format and maps 429 rate limit on analytics query', async () => {
      const yt = new YouTubeConnector();
      await expect(
        yt.getAnalytics(
          { platformAccountId: 'UC1', accessToken: 'valid-tok' },
          { platformAccountId: 'UC1', startDate: '12/01/2026', endDate: '2026-12-24' },
        ),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED', statusCode: 400 });

      fetchMock.mockResolvedValueOnce(
        jsonResponse({ error: { code: 429, message: 'Rate Limit Exceeded' } }, 429, {
          'Retry-After': '30',
        }),
      );
      await expect(
        yt.getAnalytics(
          { platformAccountId: 'UC1', accessToken: 'valid-tok' },
          { platformAccountId: 'UC1', startDate: '2026-12-01', endDate: '2026-12-24' },
        ),
      ).rejects.toMatchObject({
        code: 'RATE_LIMITED',
        statusCode: 429,
        isRetryable: true,
        retryAfterSeconds: 30,
      });
    });
  });
});
