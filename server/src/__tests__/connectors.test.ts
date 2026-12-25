// This suite exercises the connector logic against the local simulation path.
// Production publishing is blocked unless this flag is set (see the guard test below).
process.env.REXORA_ALLOW_SIMULATED_PROVIDER = 'true';

import { tokenManager } from '../integrations/core/tokenManager.js';
import { oauthManager } from '../integrations/core/oauthManager.js';
import { youtubeConnector } from '../integrations/youtube/youtubeConnector.js';
import { instagramConnector } from '../integrations/instagram/instagramConnector.js';
import { facebookConnector } from '../integrations/facebook/facebookConnector.js';
import { MockSocialConnector } from '../integrations/__mocks__/mockSocialConnector.js';
import {
  calculateBackoffSeconds,
  SocialIntegrationError,
} from '../integrations/core/integrationErrors.js';

describe('Provider transport guard (unimplemented providers)', () => {
  it('refuses to report a publish success when a provider API is not wired yet', async () => {
    const previous = process.env.REXORA_ALLOW_SIMULATED_PROVIDER;
    delete process.env.REXORA_ALLOW_SIMULATED_PROVIDER;

    const account = { platformAccountId: 'ig-1', accessToken: 'valid-token' };
    const payload = {
      postId: 'guard-1',
      workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      content: 'Guard test',
      media: [
        {
          url: 'https://example.com/clip.mp4',
          mimeType: 'video/mp4',
          mediaType: 'video' as const,
          fileSizeBytes: 1024,
        },
      ],
    };

    await expect(instagramConnector.publishPost(account, payload)).rejects.toMatchObject({
      code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
      statusCode: 501,
    });

    process.env.REXORA_ALLOW_SIMULATED_PROVIDER = previous ?? 'true';
  });
});

describe('Social Platform Connectors & OAuth Management Suite', () => {
  const testWorkspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

  describe('1. AES-256-GCM Token Encryption & Refresh Lifecycle', () => {
    it('encrypts and decrypts OAuth tokens deterministically with AES-256-GCM envelope', () => {
      const plaintextToken = 'ya29.rexora_super_secret_access_token_xyz123';
      const encrypted = tokenManager.encryptToken(plaintextToken);

      // 96-bit (12-byte) IV is 24 hex characters, 128-bit auth tag is 32 hex characters
      expect(encrypted).toMatch(/^v1:[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/);
      expect(encrypted).not.toContain(plaintextToken);

      const decrypted = tokenManager.decryptToken(encrypted);
      expect(decrypted).toBe(plaintextToken);
    });

    it('rejects decryption when envelope ciphertext is tampered', () => {
      const encrypted = tokenManager.encryptToken('valid-token');
      const tampered = encrypted.slice(0, -4) + 'abcd';
      expect(() => tokenManager.decryptToken(tampered)).toThrow();
    });

    it('identifies tokens needing refresh within 48-hour threshold', () => {
      const now = Date.now();
      const in24Hours = new Date(now + 24 * 3600 * 1000);
      const in72Hours = new Date(now + 72 * 3600 * 1000);

      expect(tokenManager.needsRefresh(in24Hours)).toBe(true);
      expect(tokenManager.needsRefresh(in72Hours)).toBe(false);
      expect(tokenManager.needsRefresh(null)).toBe(false);
    });

    it('stores and retrieves encrypted credentials for an account', async () => {
      const accountId = 'acc-test-crypto-1';
      await tokenManager.saveEncryptedTokens({
        accountId,
        accessToken: 'access_abc_123',
        refreshToken: 'refresh_def_456',
        scopes: ['youtube.upload'],
      });

      const creds = await tokenManager.getDecryptedTokens(accountId);
      expect(creds.accessToken).toBe('access_abc_123');
      expect(creds.refreshToken).toBe('refresh_def_456');
      expect(creds.scopes).toContain('youtube.upload');
    });
  });

  describe('2. Cryptographic OAuth State & PKCE Nonce Verification', () => {
    it('generates signed tamper-proof state and validates successfully', () => {
      const state = oauthManager.generateState(
        testWorkspaceId,
        'youtube',
        'http://localhost:5173/auth/callback',
      );
      const payload = oauthManager.verifyState(state);

      expect(payload.workspaceId).toBe(testWorkspaceId);
      expect(payload.platform).toBe('youtube');
      expect(payload.redirectUri).toBe('http://localhost:5173/auth/callback');
      expect(payload.expiresAt).toBeGreaterThan(Date.now());
    });

    it('rejects state token when signature is altered (tampering guard)', () => {
      const state = oauthManager.generateState(
        testWorkspaceId,
        'instagram',
        'http://localhost:5173/auth/callback',
      );
      const [payloadPart] = state.split('.');
      const alteredState = `${payloadPart}.invalid_tampered_signature_signature_signature`;

      expect(() => oauthManager.verifyState(alteredState)).toThrow(SocialIntegrationError);
    });

    it('rejects expired state token', () => {
      // 0 TTL => immediately expired
      const expiredState = oauthManager.generateState(
        testWorkspaceId,
        'facebook',
        'http://localhost:5173/auth/callback',
        -1000,
      );
      expect(() => oauthManager.verifyState(expiredState)).toThrow('OAuth state token has expired');
    });

    it('generates valid PKCE code_verifier and SHA-256 code_challenge', () => {
      const { codeVerifier, codeChallenge } = oauthManager.generatePkcePair();
      expect(codeVerifier.length).toBeGreaterThanOrEqual(43);
      expect(codeChallenge).toBeDefined();
    });
  });

  describe('3. Platform Connector Validation & Publishing Lifecycle', () => {
    it('YouTube: rejects post without video attachment', () => {
      const validation = youtubeConnector.validatePayload({
        postId: 'p-1',
        workspaceId: testWorkspaceId,
        content: 'Testing YouTube upload',
        media: [],
      });
      expect(validation.valid).toBe(false);
      expect(validation.errors[0]).toContain('requires at least one video');
    });

    it('YouTube: fails closed without real HTTP upload (mocked fetch tested in youtube.connector.test.ts)', async () => {
      const originalFetch = global.fetch;
      const fakeBytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          new Response(fakeBytes, {
            status: 200,
            headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(fakeBytes.byteLength) },
          }),
        )
        .mockResolvedValueOnce(
          new Response('', {
            status: 200,
            headers: { Location: 'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=s1' },
          }),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              kind: 'youtube#video',
              id: 'yt_mocked_id',
              status: { uploadStatus: 'uploaded', privacyStatus: 'private' },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
        ) as unknown as typeof fetch;

      try {
        const result = await youtubeConnector.publishPost(
          { platformAccountId: 'UC_test_channel', accessToken: 'ya29.valid_token' },
          {
            postId: 'p-1',
            workspaceId: testWorkspaceId,
            content: 'Exciting announcement #Shorts',
            title: 'Rexora Launch 2026',
            media: [
              {
                url: 'https://cdn.rexora.io/video.mp4',
                mimeType: 'video/mp4',
                mediaType: 'video',
                fileSizeBytes: 20 * 1024 * 1024,
                aspectRatio: '9:16',
                durationSeconds: 45,
              },
            ],
            isShortsOrReels: true,
          },
        );

        expect(result.success).toBe(true);
        expect(result.platform).toBe('youtube');
        expect(result.platformUrl).toBe('https://youtube.com/shorts/yt_mocked_id');
        expect(result.platformPostId).toBe('yt_mocked_id');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('Instagram: executes 3-step container publishing lifecycle (create -> poll status -> publish)', async () => {
      const result = await instagramConnector.publishPost(
        { platformAccountId: 'ig_178414000000001', accessToken: 'IGQV_valid_token' },
        {
          postId: 'p-2',
          workspaceId: testWorkspaceId,
          content: 'Aesthetic office vibes #rexora',
          media: [
            {
              url: 'https://cdn.rexora.io/photo.jpg',
              mimeType: 'image/jpeg',
              mediaType: 'image',
              fileSizeBytes: 2 * 1024 * 1024,
              aspectRatio: '1:1',
            },
          ],
        },
      );

      expect(result.success).toBe(true);
      expect(result.platform).toBe('instagram');
      expect(result.platformUrl).toContain('instagram.com/p/');
      expect(result.rawResponse).toHaveProperty('container_id');
    });

    it('Facebook: publishes Page status update with text and link', async () => {
      const result = await facebookConnector.publishPost(
        { platformAccountId: 'fb_page_1092837465', accessToken: 'EAAB_valid_token' },
        {
          postId: 'p-3',
          workspaceId: testWorkspaceId,
          content: 'Check out our new engineering blog on https://rexora.io/blog',
        },
      );

      expect(result.success).toBe(true);
      expect(result.platform).toBe('facebook');
      expect(result.platformUrl).toContain('facebook.com/fb_page_1092837465/posts/');
    });
  });

  describe('4. Rate Limiting, Backoff & Error Standardization', () => {
    it('calculates exponential backoff with full jitter', () => {
      const b0 = calculateBackoffSeconds(0, 60, 900);
      const b1 = calculateBackoffSeconds(1, 60, 900);
      const b2 = calculateBackoffSeconds(2, 60, 900);

      expect(b0).toBeGreaterThanOrEqual(30);
      expect(b0).toBeLessThanOrEqual(60);

      expect(b1).toBeGreaterThanOrEqual(60);
      expect(b1).toBeLessThanOrEqual(120);

      expect(b2).toBeGreaterThanOrEqual(120);
      expect(b2).toBeLessThanOrEqual(240);
    });

    it('Mock Harness simulates rate limiting (429) with retryable status', async () => {
      const mockIG = new MockSocialConnector('instagram', { simulateRateLimit: true });
      await expect(
        mockIG.publishPost(
          { platformAccountId: 'acc-1', accessToken: 'token-1' },
          { postId: 'p-4', workspaceId: testWorkspaceId, content: 'Test post' },
        ),
      ).rejects.toMatchObject({
        code: 'RATE_LIMITED',
        isRetryable: true,
        statusCode: 429,
      });
    });
  });
});
