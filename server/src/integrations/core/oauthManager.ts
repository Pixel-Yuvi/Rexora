import crypto from 'crypto';
import { env } from '../../config/env.js';
import { SocialPlatform } from './providerInterface.js';
import { SocialIntegrationError } from './integrationErrors.js';

export type OAuthProvider = SocialPlatform | 'google' | 'github';

export interface OAuthStatePayload {
  workspaceId: string;
  platform: OAuthProvider;
  redirectUri: string;
  nonce: string;
  expiresAt: number;
  codeVerifier?: string;
  intent?: 'login' | 'authorize';
}

export class OAuthManager {
  private secret: Buffer;

  constructor() {
    // Domain-separate OAuth HMAC state key from AES-256-GCM token key via HKDF-SHA256
    const baseMaterial = process.env.OAUTH_STATE_SECRET
      ? Buffer.from(process.env.OAUTH_STATE_SECRET, 'utf8')
      : Buffer.from(env.TOKEN_ENCRYPTION_KEY, 'utf8');
    this.secret = Buffer.from(
      crypto.hkdfSync(
        'sha256',
        baseMaterial,
        Buffer.alloc(0),
        Buffer.from('rexora-oauth-state-v1'),
        32,
      ),
    );
  }

  /**
   * Generates a tamper-proof signed OAuth state token.
   * Format: base64url(payloadJSON).base64url(hmacSignature)
   */
  public generateState(
    workspaceId: string,
    platform: OAuthProvider,
    redirectUri: string,
    codeVerifierOrTtl?: string | number,
    ttlMs = 15 * 60 * 1000,
    intent?: 'login' | 'authorize',
  ): string {
    let codeVerifier: string | undefined;
    let actualTtlMs = ttlMs;

    if (typeof codeVerifierOrTtl === 'number') {
      actualTtlMs = codeVerifierOrTtl;
      codeVerifier = undefined;
    } else {
      codeVerifier = codeVerifierOrTtl;
    }

    const payload: OAuthStatePayload = {
      workspaceId,
      platform,
      redirectUri,
      nonce: crypto.randomBytes(16).toString('hex'),
      expiresAt: Date.now() + actualTtlMs,
      codeVerifier,
      intent,
    };

    const payloadStr = JSON.stringify(payload);
    const payloadB64 = Buffer.from(payloadStr).toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.secret)
      .update(payloadB64)
      .digest('base64url');

    return `${payloadB64}.${signature}`;
  }

  /**
   * Verifies and decodes an OAuth state token.
   * Throws if tampered, malformed, or expired.
   */
  public verifyState(stateToken: string): OAuthStatePayload {
    const parts = stateToken.split('.');
    if (parts.length !== 2) {
      throw new SocialIntegrationError({
        message: 'Invalid OAuth state format',
        code: 'PERMISSION_DENIED',
        platform: 'youtube',
        statusCode: 400,
      });
    }

    const [payloadB64, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payloadB64)
      .digest('base64url');

    // Timing-safe comparison to prevent timing attacks
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSignature);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      throw new SocialIntegrationError({
        message: 'Invalid OAuth state signature (tampering detected)',
        code: 'PERMISSION_DENIED',
        platform: 'youtube',
        statusCode: 403,
      });
    }

    let payload: OAuthStatePayload;
    try {
      const decodedJson = Buffer.from(payloadB64, 'base64url').toString('utf8');
      payload = JSON.parse(decodedJson);
    } catch {
      throw new SocialIntegrationError({
        message: 'Malformed OAuth state JSON payload',
        code: 'PERMISSION_DENIED',
        platform: 'youtube',
        statusCode: 400,
      });
    }

    if (Date.now() > payload.expiresAt) {
      const errorPlatform: SocialPlatform =
        payload.platform === 'youtube' ||
        payload.platform === 'instagram' ||
        payload.platform === 'facebook'
          ? payload.platform
          : 'youtube';
      throw new SocialIntegrationError({
        message: 'OAuth state token has expired. Please initiate connection again.',
        code: 'TOKEN_EXPIRED',
        platform: errorPlatform,
        statusCode: 400,
      });
    }

    return payload;
  }

  /**
   * Generates RFC 7636 PKCE code_verifier and code_challenge (S256).
   */
  public generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
    return { codeVerifier, codeChallenge };
  }
}

export const oauthManager = new OAuthManager();
