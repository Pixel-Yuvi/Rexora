import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env, isPersistentStoreRequired, isSupabaseConfigured } from '../config/env.js';
import {
  getAccountDeletionRepository,
  getAuthSessionRevocationRepository,
  getProfileRepository,
  getTwoFactorRepository,
} from '../database/persistentRepositories.js';
import { AuthUser } from '../types/auth.js';
import {
  BadRequestError,
  ConflictError,
  ServiceUnavailableError,
  UnauthorizedError,
} from '../utils/problemDetails.js';
import { getSupabaseAdmin, getSupabaseAnon } from '../integrations/supabase.js';
import { oauthManager } from '../integrations/core/oauthManager.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { logger } from '../utils/logger.js';
import { TwoFactorRecord, AccountDeletionRequest } from '../types/auth.js';
import {
  buildOtpauthUri,
  generateBase32Secret,
  generateRecoveryCodes,
  verifyTotp,
} from '../utils/totp.js';

export type OAuthIdentityProvider = 'google' | 'github';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
  requiresEmailConfirmation?: boolean;
  message?: string;
  /** Set to true when the account has 2FA enabled and a TOTP challenge is required. */
  twoFactorRequired?: boolean;
  /** Signed, short-lived pending 2FA challenge token issued after verified primary authentication. */
  twoFactorToken?: string;
}

interface SealedSupabaseSession {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

interface TwoFactorChallengeJwtPayload {
  sub?: string;
  email?: string;
  jti?: string;
  purpose?: string;
  aud?: string | string[];
  iss?: string;
  exp?: number;
  rememberMe?: boolean;
  sealedSession?: string;
}

const MAX_TWO_FACTOR_CHALLENGE_FAILURES = 5;

export interface AuthProvidersStatus {
  emailPassword: boolean;
  magicLink: boolean;
  supabaseConfigured: boolean;
  google: {
    configured: boolean;
    mode: 'direct_oauth' | 'supabase_oauth' | 'unconfigured';
  };
  github: {
    configured: boolean;
    mode: 'direct_oauth' | 'supabase_oauth' | 'unconfigured';
  };
}

// Pre-computed hash strictly for isolated unit test suite (NODE_ENV=test only; disabled in live/prod)
const TEST_SANDBOX_HASH =
  process.env.NODE_ENV === 'test' && !isSupabaseConfigured()
    ? bcrypt.hashSync('password123', 10)
    : undefined;

function deterministicUuidFromEmail(email: string): string {
  const hash = crypto
    .createHash('sha256')
    .update(`rexora-user:${email.trim().toLowerCase()}`)
    .digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `a${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}

export class AuthService {
  // Deterministic test-only users enabled exclusively in isolated test runs without Supabase
  private users: Array<AuthUser & { passwordHash?: string }> =
    process.env.NODE_ENV === 'test' && !isSupabaseConfigured() && TEST_SANDBOX_HASH
      ? [
          {
            id: '11111111-1111-1111-1111-111111111111',
            email: 'owner@example.com',
            fullName: 'Demo Owner',
            avatarUrl: '',
            provider: 'email',
            passwordHash: TEST_SANDBOX_HASH,
          },
          {
            id: '22222222-2222-2222-2222-222222222222',
            email: 'elena@rexora.io',
            fullName: 'the owner',
            avatarUrl: '',
            provider: 'email',
            passwordHash: TEST_SANDBOX_HASH,
          },
          {
            id: '33333333-3333-3333-3333-333333333333',
            email: 'marcus@rexora.io',
            fullName: 'Utkarsh',
            avatarUrl: '',
            provider: 'email',
            passwordHash: TEST_SANDBOX_HASH,
          },
          {
            id: '44444444-4444-4444-4444-444444444444',
            email: 'priya@rexora.io',
            fullName: 'Kshitij',
            avatarUrl: '',
            provider: 'email',
            passwordHash: TEST_SANDBOX_HASH,
          },
        ]
      : [];

  private goTrueSettingsCache: { expiresAt: number; google: boolean; github: boolean } | null =
    null;
  private twoFactorFailedAttempts = new Map<string, number>();

  private externalTokenMarkerKey(token: string): string {
    return `mfa-ok:${crypto.createHash('sha256').update(token).digest('hex')}`;
  }

  public async markExternalTokenMfaVerified(
    token: string,
    userId: string,
    expiresInSeconds = 3600,
  ): Promise<void> {
    if (!token) return;
    const decoded = jwt.decode(token) as { exp?: number } | null;
    const expiresAtMs = decoded?.exp
      ? decoded.exp * 1000
      : Date.now() + expiresInSeconds * 1000;
    await getAuthSessionRevocationRepository().revokeToken({
      jti: this.externalTokenMarkerKey(token),
      userId,
      purpose: 'access',
      expiresAtMs,
    });
  }

  public async isExternalTokenMfaVerified(token: string): Promise<boolean> {
    if (!token) return false;
    return getAuthSessionRevocationRepository().isTokenRevoked(
      this.externalTokenMarkerKey(token),
    );
  }

  public issueTwoFactorChallengeToken(
    user: AuthUser,
    rememberMe = false,
    sealedSession?: SealedSupabaseSession,
  ): string {
    const payload: Record<string, unknown> = {
      sub: user.id,
      email: user.email,
      jti: crypto.randomUUID(),
      purpose: '2fa_challenge',
      rememberMe: Boolean(rememberMe),
      provider: user.provider || 'email',
    };
    if (sealedSession) {
      payload.sealedSession = tokenManager.encryptToken(JSON.stringify(sealedSession));
    }
    return jwt.sign(payload, env.SUPABASE_JWT_SECRET, {
      expiresIn: 300,
      audience: 'rexora-2fa',
      issuer: 'rexora-api',
    });
  }

  private async probeGoTrueOAuthRedirect(
    provider: OAuthIdentityProvider,
    redirectTo: string,
  ): Promise<{ ok: boolean; errorMessage?: string }> {
    const query = new URLSearchParams({
      provider,
      redirect_to: redirectTo,
    });
    const authorizeUrl = `${env.SUPABASE_URL}/auth/v1/authorize?${query.toString()}`;
    try {
      const probe = await fetch(authorizeUrl, { redirect: 'manual' });
      if (probe.status >= 300 && probe.status < 400) {
        return { ok: true };
      }
      const errBody = await probe.text().catch(() => '');
      let msg = errBody;
      try {
        const parsed = JSON.parse(errBody) as { msg?: string; error_description?: string };
        msg = parsed.msg || parsed.error_description || errBody;
      } catch {
        // plain text error
      }
      return { ok: false, errorMessage: msg || `Supabase returned HTTP ${probe.status}` };
    } catch (err) {
      return {
        ok: false,
        errorMessage:
          err instanceof Error ? err.message : 'Unable to reach Supabase OAuth endpoint',
      };
    }
  }

  private async fetchGoTrueExternalProviders(): Promise<{ google: boolean; github: boolean }> {
    if (!isSupabaseConfigured()) {
      return { google: false, github: false };
    }
    if (this.goTrueSettingsCache && Date.now() < this.goTrueSettingsCache.expiresAt) {
      return { google: this.goTrueSettingsCache.google, github: this.goTrueSettingsCache.github };
    }
    try {
      const res = await fetch(`${env.SUPABASE_URL}/auth/v1/settings`, {
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
        },
      });
      if (res.ok) {
        const json = (await res.json()) as { external?: { google?: boolean; github?: boolean } };
        let google = Boolean(json.external?.google);
        let github = Boolean(json.external?.github);
        const cb = `${env.PUBLIC_APP_URL || 'https://rexora-app.netlify.app'}/auth/callback`;
        if (google) {
          const check = await this.probeGoTrueOAuthRedirect('google', cb);
          google = check.ok;
        }
        if (github) {
          const check = await this.probeGoTrueOAuthRedirect('github', cb);
          github = check.ok;
        }
        this.goTrueSettingsCache = { expiresAt: Date.now() + 30_000, google, github };
        return { google, github };
      }
    } catch (err) {
      logger.warn('Failed to inspect Supabase GoTrue external auth settings', { err });
    }
    return { google: false, github: false };
  }

  getProvidersStatus(): AuthProvidersStatus {
    const supabaseConfigured = isSupabaseConfigured();
    const hasDirectGoogle = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    const hasDirectGithub = Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);

    return {
      emailPassword: true,
      magicLink: supabaseConfigured,
      supabaseConfigured,
      google: {
        configured: hasDirectGoogle || Boolean(this.goTrueSettingsCache?.google),
        mode: hasDirectGoogle
          ? 'direct_oauth'
          : this.goTrueSettingsCache?.google
            ? 'supabase_oauth'
            : 'unconfigured',
      },
      github: {
        configured: hasDirectGithub || Boolean(this.goTrueSettingsCache?.github),
        mode: hasDirectGithub
          ? 'direct_oauth'
          : this.goTrueSettingsCache?.github
            ? 'supabase_oauth'
            : 'unconfigured',
      },
    };
  }

  async getLiveProvidersStatus(): Promise<AuthProvidersStatus> {
    const supabaseConfigured = isSupabaseConfigured();
    const hasDirectGoogle = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    const hasDirectGithub = Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
    const goTrue = await this.fetchGoTrueExternalProviders();

    return {
      emailPassword: true,
      magicLink: supabaseConfigured,
      supabaseConfigured,
      google: {
        configured: hasDirectGoogle || goTrue.google,
        mode: hasDirectGoogle ? 'direct_oauth' : goTrue.google ? 'supabase_oauth' : 'unconfigured',
      },
      github: {
        configured: hasDirectGithub || goTrue.github,
        mode: hasDirectGithub ? 'direct_oauth' : goTrue.github ? 'supabase_oauth' : 'unconfigured',
      },
    };
  }

  private getRefreshJwtSecret(): string {
    return crypto
      .createHmac('sha256', 'rexora-refresh-token-v1')
      .update(env.SUPABASE_JWT_SECRET)
      .digest('hex');
  }

  public generateAccessToken(
    user: AuthUser,
    expiresInSeconds = 86400,
    options?: { sessionEpoch?: number; mfaVerified?: boolean },
  ): string {
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        jti: crypto.randomUUID(),
        type: 'access',
        sessionEpoch: options?.sessionEpoch ?? 1,
        ...(options?.mfaVerified ? { mfa: 'totp' } : {}),
        user_metadata: {
          full_name: user.fullName,
          avatar_url: user.avatarUrl,
        },
        app_metadata: {
          provider: user.provider || 'email',
        },
        aud: 'authenticated',
        iss: 'rexora-api',
        role: 'authenticated',
      },
      env.SUPABASE_JWT_SECRET,
      { expiresIn: expiresInSeconds },
    );
  }

  public generateRefreshToken(
    userId: string,
    options?: { sessionEpoch?: number; mfaVerified?: boolean; rememberMe?: boolean },
  ): string {
    return jwt.sign(
      {
        sub: userId,
        jti: crypto.randomUUID(),
        type: 'refresh',
        sessionEpoch: options?.sessionEpoch ?? 1,
        mfaVerified: Boolean(options?.mfaVerified),
        rememberMe: Boolean(options?.rememberMe),
      },
      this.getRefreshJwtSecret(),
      {
        expiresIn: 30 * 86400,
        audience: 'rexora-refresh',
        issuer: 'rexora-api',
      },
    );
  }

  private async mintSessionTokens(
    user: AuthUser,
    expiresInSeconds = 86400,
    mfaVerified = false,
  ): Promise<AuthTokens> {
    const sessionEpoch = await getAuthSessionRevocationRepository().getSessionEpoch(user.id);
    const rememberMe = expiresInSeconds > 86400;
    return {
      accessToken: this.generateAccessToken(user, expiresInSeconds, { sessionEpoch, mfaVerified }),
      refreshToken: this.generateRefreshToken(user.id, {
        sessionEpoch,
        mfaVerified,
        rememberMe,
      }),
      expiresIn: expiresInSeconds,
      user,
    };
  }

  public async revokeSessionOnSignOut(
    accessToken?: string,
    refreshToken?: string,
  ): Promise<void> {
    const revocationRepo = getAuthSessionRevocationRepository();

    if (accessToken) {
      try {
        const decoded = jwt.decode(accessToken) as {
          sub?: string;
          jti?: string;
          exp?: number;
        } | null;
        const expiresAtMs = decoded?.exp ? decoded.exp * 1000 : Date.now() + 86400 * 1000;
        if (decoded?.jti) {
          await revocationRepo.revokeToken({
            jti: decoded.jti,
            userId: decoded.sub,
            purpose: 'access',
            expiresAtMs,
          });
        }
        const fp = `revoked:${crypto.createHash('sha256').update(accessToken).digest('hex')}`;
        await revocationRepo.revokeToken({
          jti: fp,
          userId: decoded?.sub,
          purpose: 'access',
          expiresAtMs,
        });
      } catch {
        // Non-fatal fallback
      }
    }

    if (refreshToken) {
      try {
        const decoded = jwt.decode(refreshToken) as {
          sub?: string;
          jti?: string;
          exp?: number;
        } | null;
        const expiresAtMs = decoded?.exp ? decoded.exp * 1000 : Date.now() + 30 * 86400 * 1000;
        if (decoded?.jti) {
          await revocationRepo.revokeToken({
            jti: decoded.jti,
            userId: decoded.sub,
            purpose: 'refresh',
            expiresAtMs,
          });
        }
        const refreshFp = `revoked-refresh:${crypto.createHash('sha256').update(refreshToken).digest('hex')}`;
        await revocationRepo.revokeToken({
          jti: refreshFp,
          userId: decoded?.sub,
          purpose: 'refresh',
          expiresAtMs,
        });
      } catch {
        // Non-fatal fallback
      }
    }
  }

  private upsertLocalUser(user: AuthUser, passwordHash?: string): AuthUser {
    const normalizedEmail = user.email.trim().toLowerCase();
    const existing = this.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      existing.fullName = user.fullName || existing.fullName;
      existing.avatarUrl = user.avatarUrl || existing.avatarUrl;
      existing.provider = user.provider || existing.provider;
      if (passwordHash) existing.passwordHash = passwordHash;
      return {
        id: existing.id,
        email: existing.email,
        fullName: existing.fullName,
        avatarUrl: existing.avatarUrl,
        provider: existing.provider,
      };
    }

    const record: AuthUser & { passwordHash?: string } = {
      id: user.id || deterministicUuidFromEmail(normalizedEmail),
      email: normalizedEmail,
      fullName: user.fullName || normalizedEmail.split('@')[0] || 'Rexora User',
      avatarUrl: user.avatarUrl,
      provider: user.provider || 'email',
      passwordHash,
    };
    this.users.push(record);
    return {
      id: record.id,
      email: record.email,
      fullName: record.fullName,
      avatarUrl: record.avatarUrl,
      provider: record.provider,
    };
  }

  public async hasEnabledTwoFactor(userId: string): Promise<boolean> {
    const record = await getTwoFactorRepository().getActiveByUserId(userId);
    return record?.status === 'enabled';
  }

  async challengeTwoFactor(
    pendingToken: string,
    token: string,
    rememberMeOverride?: boolean,
  ): Promise<AuthTokens> {
    let decoded: TwoFactorChallengeJwtPayload;
    try {
      decoded = jwt.verify(pendingToken, env.SUPABASE_JWT_SECRET, {
        algorithms: ['HS256'],
        audience: 'rexora-2fa',
        issuer: 'rexora-api',
      }) as TwoFactorChallengeJwtPayload;
    } catch {
      throw new UnauthorizedError(
        'Two-factor challenge token is invalid or expired. Please sign in again.',
      );
    }

    if (!decoded?.sub || !decoded?.jti || decoded.purpose !== '2fa_challenge') {
      throw new UnauthorizedError('Invalid two-factor challenge token.');
    }

    const revocationRepo = getAuthSessionRevocationRepository();
    if (await revocationRepo.isTokenRevoked(decoded.jti)) {
      throw new UnauthorizedError(
        'Two-factor challenge has already been completed or locked. Please sign in again.',
      );
    }

    const twoFactorRepo = getTwoFactorRepository();
    const record = await twoFactorRepo.getActiveByUserId(decoded.sub);
    if (!record || record.status !== 'enabled') {
      throw new BadRequestError('Two-factor authentication is not enabled for this account.');
    }

    const user = await this.getUserById(decoded.sub);
    if (!user) {
      throw new UnauthorizedError('User account no longer exists.');
    }

    const isValidTotp = verifyTotp(record.secret, token);
    const isValidRecovery = !isValidTotp
      ? await twoFactorRepo.consumeRecoveryCode(decoded.sub, token)
      : false;

    if (!isValidTotp && !isValidRecovery) {
      const failures = (this.twoFactorFailedAttempts.get(decoded.jti) ?? 0) + 1;
      if (failures >= MAX_TWO_FACTOR_CHALLENGE_FAILURES) {
        this.twoFactorFailedAttempts.delete(decoded.jti);
        await revocationRepo.revokeToken({
          jti: decoded.jti,
          userId: decoded.sub,
          purpose: '2fa_challenge',
          expiresAtMs: decoded.exp ? decoded.exp * 1000 : Date.now() + 300_000,
        });
        throw new UnauthorizedError(
          'Too many invalid two-factor attempts. Please sign in again.',
        );
      }
      this.twoFactorFailedAttempts.set(decoded.jti, failures);
      throw new UnauthorizedError('The two-factor code is invalid or expired. Try again.');
    }

    const consumed = await revocationRepo.consumeOneTimeToken({
      jti: decoded.jti,
      userId: decoded.sub,
      purpose: '2fa_challenge',
      expiresAtMs: decoded.exp ? decoded.exp * 1000 : Date.now() + 300_000,
    });
    this.twoFactorFailedAttempts.delete(decoded.jti);
    if (!consumed) {
      throw new UnauthorizedError('Two-factor challenge has already been completed.');
    }

    if (decoded.sealedSession) {
      try {
        const unsealed = JSON.parse(
          tokenManager.decryptToken(decoded.sealedSession),
        ) as SealedSupabaseSession;
        if (unsealed.accessToken) {
          await this.markExternalTokenMfaVerified(
            unsealed.accessToken,
            user.id,
            unsealed.expiresIn || 3600,
          );
          if (unsealed.refreshToken) {
            await this.markExternalTokenMfaVerified(
              unsealed.refreshToken,
              user.id,
              30 * 86400,
            );
          }
          return {
            accessToken: unsealed.accessToken,
            refreshToken: unsealed.refreshToken || '',
            expiresIn: unsealed.expiresIn || 3600,
            user,
          };
        }
      } catch {
        throw new UnauthorizedError('Sealed session expired. Please sign in again.');
      }
    }

    const rememberMe = rememberMeOverride ?? Boolean(decoded.rememberMe);
    const accessTtlSeconds = rememberMe ? 30 * 86400 : 86400;
    return this.mintSessionTokens(user, accessTtlSeconds, true);
  }

  async signIn(email: string, password: string, rememberMe = false): Promise<AuthTokens> {
    const normalizedEmail = email.trim().toLowerCase();
    // "Remember me" extends the access-token lifetime to 30 days (otherwise 24h).
    const accessTtlSeconds = rememberMe ? 30 * 86400 : 86400;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAnon();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error || !data.user || !data.session) {
        throw new UnauthorizedError(
          error?.message || 'Invalid email or password credentials provided',
        );
      }

      const authUser: AuthUser = {
        id: data.user.id,
        email: (data.user.email || normalizedEmail).toLowerCase(),
        fullName:
          (data.user.user_metadata?.full_name as string | undefined) ||
          normalizedEmail.split('@')[0],
        avatarUrl: data.user.user_metadata?.avatar_url as string | undefined,
        provider: 'email',
      };

      const profileRepo = getProfileRepository();
      if (profileRepo) {
        await profileRepo.upsertProfile({
          id: authUser.id,
          email: authUser.email,
          fullName: authUser.fullName,
          avatarUrl: authUser.avatarUrl,
        });
      }

      if (await this.hasEnabledTwoFactor(authUser.id)) {
        const twoFactorToken = this.issueTwoFactorChallengeToken(authUser, rememberMe, {
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresIn: data.session.expires_in || 3600,
        });
        return {
          accessToken: '',
          refreshToken: '',
          expiresIn: 0,
          user: authUser,
          twoFactorRequired: true,
          twoFactorToken,
          message: 'Two-factor authentication code required to continue.',
        };
      }

      return {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
        user: authUser,
      };
    }

    if (isPersistentStoreRequired()) {
      throw new ServiceUnavailableError('Supabase authentication configuration is required.');
    }

    const user = this.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password credentials provided');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password credentials provided');
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      provider: user.provider || 'email',
    };

    if (await this.hasEnabledTwoFactor(authUser.id)) {
      const twoFactorToken = this.issueTwoFactorChallengeToken(authUser, rememberMe);
      return {
        accessToken: '',
        refreshToken: '',
        expiresIn: 0,
        user: authUser,
        twoFactorRequired: true,
        twoFactorToken,
        message: 'Two-factor authentication code required to continue.',
      };
    }

    return this.mintSessionTokens(authUser, accessTtlSeconds, false);
  }

  async signUp(email: string, password: string, fullName: string): Promise<AuthTokens> {
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAnon();
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already')) {
          throw new ConflictError(`User account with email '${normalizedEmail}' already exists.`);
        }
        throw new BadRequestError(error.message);
      }

      if (!data.user) {
        throw new BadRequestError('Failed to register Supabase user account.');
      }

      const authUser: AuthUser = {
        id: data.user.id,
        email: (data.user.email || normalizedEmail).toLowerCase(),
        fullName,
        provider: 'email',
      };

      const profileRepo = getProfileRepository();
      if (profileRepo && data.session) {
        await profileRepo.upsertProfile({
          id: authUser.id,
          email: authUser.email,
          fullName: authUser.fullName,
        });
      }

      if (!data.session) {
        return {
          accessToken: '',
          refreshToken: '',
          expiresIn: 0,
          user: authUser,
          requiresEmailConfirmation: true,
          message: `Verification link sent to ${normalizedEmail}. Confirm your email before signing in.`,
        };
      }

      return {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
        user: authUser,
      };
    }

    if (isPersistentStoreRequired()) {
      throw new ServiceUnavailableError('Supabase authentication configuration is required.');
    }

    const existing = this.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new ConflictError(`User account with email '${normalizedEmail}' already exists.`);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const authUser = this.upsertLocalUser(
      {
        id: deterministicUuidFromEmail(normalizedEmail),
        email: normalizedEmail,
        fullName,
        provider: 'email',
      },
      passwordHash,
    );

    return this.mintSessionTokens(authUser, 86400, false);
  }

  async sendMagicLink(email: string, redirectTo: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isSupabaseConfigured()) {
      throw new ServiceUnavailableError(
        'Passwordless Gmail/Email links require SUPABASE_URL and SUPABASE_ANON_KEY to be configured in Netlify environment variables.',
      );
    }

    const supabase = getSupabaseAnon();
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: redirectTo,
      },
    });

    if (error) {
      throw new BadRequestError(error.message);
    }

    return {
      message: `Magic sign-in link sent to ${normalizedEmail}. Check your Gmail/email inbox.`,
    };
  }

  public async buildOAuthAuthorizationUrl(params: {
    provider: OAuthIdentityProvider;
    appOrigin: string;
    intent?: 'login' | 'authorize';
  }): Promise<{ authorizationUrl: string; mode: 'direct_oauth' | 'supabase_oauth' }> {
    const { provider, appOrigin, intent = 'login' } = params;
    const callbackUrl = `${appOrigin}/api/v1/auth/oauth/${provider}/callback`;

    if (provider === 'google' && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
      const { codeVerifier, codeChallenge } = oauthManager.generatePkcePair();
      const state = oauthManager.generateState(
        appOrigin,
        'google',
        callbackUrl,
        codeVerifier,
        15 * 60 * 1000,
        intent,
      );

      const scopes = ['openid', 'email', 'profile'];
      if (intent === 'authorize') {
        scopes.push('https://www.googleapis.com/auth/youtube.readonly');
      }

      const query = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: callbackUrl,
        response_type: 'code',
        scope: scopes.join(' '),
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      });

      if (intent === 'authorize') {
        query.set('access_type', 'offline');
        query.set('prompt', 'consent');
      }

      return {
        authorizationUrl: `https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`,
        mode: 'direct_oauth',
      };
    }

    if (provider === 'github' && env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
      const state = oauthManager.generateState(
        appOrigin,
        'github',
        callbackUrl,
        undefined,
        15 * 60 * 1000,
        intent,
      );

      const query = new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        redirect_uri: callbackUrl,
        scope: 'read:user user:email',
        state,
      });

      return {
        authorizationUrl: `https://github.com/login/oauth/authorize?${query.toString()}`,
        mode: 'direct_oauth',
      };
    }

    if (isSupabaseConfigured()) {
      const supabaseCallback = `${appOrigin}/auth/callback`;
      const probe = await this.probeGoTrueOAuthRedirect(provider, supabaseCallback);
      if (!probe.ok) {
        const detail = probe.errorMessage?.includes('missing OAuth secret')
          ? `Supabase ${provider.toUpperCase()} Client Secret is missing. Open Supabase Dashboard -> Authentication -> Sign In / Providers -> ${provider === 'google' ? 'Google' : 'GitHub'}, paste your Client Secret (callback: ${env.SUPABASE_URL}/auth/v1/callback), and click Save.`
          : `Supabase ${provider.toUpperCase()} provider is not ready (${probe.errorMessage || 'disabled'}). Enable it in Supabase Dashboard -> Authentication -> Sign In / Providers (callback: ${env.SUPABASE_URL}/auth/v1/callback).`;
        throw new ServiceUnavailableError(detail);
      }

      const query = new URLSearchParams({
        provider,
        redirect_to: supabaseCallback,
      });
      if (provider === 'google' && intent === 'authorize') {
        query.set('scopes', 'https://www.googleapis.com/auth/youtube.readonly');
        query.set('access_type', 'offline');
        query.set('prompt', 'consent');
      }
      return {
        authorizationUrl: `${env.SUPABASE_URL}/auth/v1/authorize?${query.toString()}`,
        mode: 'supabase_oauth',
      };
    }

    const missingVars =
      provider === 'google'
        ? 'GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET (or SUPABASE_URL & SUPABASE_ANON_KEY)'
        : 'GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET (or SUPABASE_URL & SUPABASE_ANON_KEY)';

    throw new ServiceUnavailableError(
      `${provider.toUpperCase()} OAuth is not configured on the backend yet. Configure ${missingVars} in Netlify Environment Variables.`,
    );
  }

  public async handleOAuthCallback(params: {
    provider: OAuthIdentityProvider;
    code: string;
    state: string;
  }): Promise<{
    appOrigin: string;
    authCode: string;
    provider: OAuthIdentityProvider;
    intent: 'login' | 'authorize';
  }> {
    const statePayload = oauthManager.verifyState(params.state);
    if (statePayload.platform !== params.provider) {
      throw new BadRequestError(`OAuth provider mismatch: expected '${statePayload.platform}'.`);
    }

    const appOrigin = statePayload.workspaceId;
    const intent = statePayload.intent || 'login';
    let identity: { email: string; fullName: string; avatarUrl?: string };

    if (params.provider === 'google') {
      if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        throw new ServiceUnavailableError(
          'Google OAuth client credentials are missing on the server.',
        );
      }

      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: params.code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: statePayload.redirectUri,
          grant_type: 'authorization_code',
          ...(statePayload.codeVerifier ? { code_verifier: statePayload.codeVerifier } : {}),
        }).toString(),
      });

      const tokenJson = (await tokenRes.json()) as {
        access_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenRes.ok || !tokenJson.access_token) {
        throw new UnauthorizedError(
          tokenJson.error_description || tokenJson.error || 'Google OAuth code exchange failed',
        );
      }

      const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      });
      const userInfo = (await userInfoRes.json()) as {
        email?: string;
        email_verified?: boolean;
        name?: string;
        picture?: string;
      };

      if (!userInfoRes.ok || !userInfo.email) {
        throw new UnauthorizedError('Google account did not return a verified email address.');
      }
      if (userInfo.email_verified === false) {
        throw new UnauthorizedError('Google account email must be verified.');
      }

      identity = {
        email: userInfo.email.toLowerCase(),
        fullName: userInfo.name || userInfo.email.split('@')[0],
        avatarUrl: userInfo.picture,
      };
    } else {
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
        throw new ServiceUnavailableError(
          'GitHub OAuth client credentials are missing on the server.',
        );
      }

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code: params.code,
          redirect_uri: statePayload.redirectUri,
        }),
      });

      const tokenJson = (await tokenRes.json()) as {
        access_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenRes.ok || !tokenJson.access_token) {
        throw new UnauthorizedError(
          tokenJson.error_description || tokenJson.error || 'GitHub OAuth code exchange failed',
        );
      }

      const ghHeaders = {
        Authorization: `Bearer ${tokenJson.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Rexora-Auth-Server',
      };

      const profileRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
      const profile = (await profileRes.json()) as {
        login?: string;
        name?: string;
        email?: string;
        avatar_url?: string;
      };

      if (!profileRes.ok) {
        throw new UnauthorizedError('Failed to fetch GitHub user profile.');
      }

      let resolvedEmail = profile.email;
      const emailsRes = await fetch('https://api.github.com/user/emails', { headers: ghHeaders });
      if (emailsRes.ok) {
        const emails = (await emailsRes.json()) as Array<{
          email: string;
          primary: boolean;
          verified: boolean;
        }>;
        const primaryVerified =
          emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);
        if (primaryVerified?.email) {
          resolvedEmail = primaryVerified.email;
        }
      }

      if (!resolvedEmail) {
        throw new UnauthorizedError('GitHub account has no verified email address available.');
      }

      identity = {
        email: resolvedEmail.toLowerCase(),
        fullName: profile.name || profile.login || resolvedEmail.split('@')[0],
        avatarUrl: profile.avatar_url,
      };
    }

    let userId: string | null = null;

    // Sync user into Supabase Auth if live Supabase is configured (never allow synthetic UUID fallback in live mode)
    if (isSupabaseConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
        email: identity.email,
        email_confirm: true,
        user_metadata: {
          full_name: identity.fullName,
          avatar_url: identity.avatarUrl,
        },
        app_metadata: {
          provider: params.provider,
        },
      });
      if (!error && created?.user?.id) {
        userId = created.user.id;
      } else {
        const { data: existingProfile } = await supabaseAdmin
          .from('profiles')
          .select('id')
          .eq('email', identity.email)
          .maybeSingle();
        if (existingProfile?.id) {
          userId = existingProfile.id;
        }
      }
      if (!userId) {
        throw new UnauthorizedError(
          'Unable to resolve verified Supabase user record for OAuth account. Verify SUPABASE_SERVICE_ROLE_KEY configuration.',
        );
      }
    } else if (isPersistentStoreRequired()) {
      throw new ServiceUnavailableError('Supabase authentication configuration is required.');
    } else {
      userId = deterministicUuidFromEmail(identity.email);
    }

    const authUser = this.upsertLocalUser({
      id: userId,
      email: identity.email,
      fullName: identity.fullName,
      avatarUrl: identity.avatarUrl,
      provider: params.provider,
    });

    const tokens = await this.mintSessionTokens(authUser, 86400, false);

    const jti = crypto.randomUUID();
    const authCode = tokenManager.encryptToken(
      JSON.stringify({
        jti,
        tokens,
        provider: params.provider,
        intent,
        exp: Date.now() + 90_000,
      }),
    );

    return {
      appOrigin,
      authCode,
      provider: params.provider,
      intent,
    };
  }

  public async exchangeOAuthCode(
    authCode: string,
  ): Promise<AuthTokens & { provider: OAuthIdentityProvider; intent: string }> {
    try {
      const decrypted = tokenManager.decryptToken(authCode);
      const payload = JSON.parse(decrypted) as {
        jti?: string;
        tokens: AuthTokens;
        provider: OAuthIdentityProvider;
        intent?: string;
        exp: number;
      };
      if (!payload.exp || Date.now() > payload.exp) {
        throw new UnauthorizedError('OAuth handoff code has expired. Please sign in again.');
      }
      if (payload.jti) {
        const consumed = await getAuthSessionRevocationRepository().consumeOneTimeToken({
          jti: payload.jti,
          userId: payload.tokens.user.id,
          purpose: 'oauth_code',
          expiresAtMs: payload.exp,
        });
        if (!consumed) {
          throw new UnauthorizedError('OAuth handoff code has already been exchanged.');
        }
      }
      this.upsertLocalUser(payload.tokens.user);
      if (await this.hasEnabledTwoFactor(payload.tokens.user.id)) {
        const twoFactorToken = this.issueTwoFactorChallengeToken(payload.tokens.user, false);
        return {
          accessToken: '',
          refreshToken: '',
          expiresIn: 0,
          user: payload.tokens.user,
          twoFactorRequired: true,
          twoFactorToken,
          message: 'Two-factor authentication code required to continue.',
          provider: payload.provider,
          intent: payload.intent || 'login',
        };
      }
      return {
        ...payload.tokens,
        provider: payload.provider,
        intent: payload.intent || 'login',
      };
    } catch (err) {
      if (err instanceof UnauthorizedError) throw err;
      throw new UnauthorizedError('Invalid or tampered OAuth handoff code.');
    }
  }

  async resolveExternalBearerToken(accessToken: string): Promise<AuthUser> {
    if (!isSupabaseConfigured()) {
      throw new UnauthorizedError(
        'Supabase session verification is unavailable when Supabase is not configured.',
      );
    }
    const supabase = getSupabaseAnon();
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data?.user) {
      throw new UnauthorizedError(
        error?.message || 'Supabase session token is invalid or expired.',
      );
    }
    const providerRaw = data.user.app_metadata?.provider;
    const provider = providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';

    const resolved: AuthUser = {
      id: data.user.id,
      email: (data.user.email || '').toLowerCase(),
      fullName:
        (data.user.user_metadata?.full_name as string | undefined) ||
        (data.user.user_metadata?.name as string | undefined) ||
        data.user.email?.split('@')[0] ||
        'Rexora User',
      avatarUrl:
        (data.user.user_metadata?.avatar_url as string | undefined) ||
        (data.user.user_metadata?.picture as string | undefined),
      provider,
    };

    const profileRepo = getProfileRepository();
    if (profileRepo && resolved.email) {
      await profileRepo.upsertProfile({
        id: resolved.id,
        email: resolved.email,
        fullName: resolved.fullName,
        avatarUrl: resolved.avatarUrl,
      });
    }

    return resolved;
  }

  async refreshSession(refreshToken: string): Promise<AuthTokens> {
    // Direct Google/GitHub OAuth and sandbox login issue signed HS256 refresh JWTs on a dedicated key/audience
    try {
      const decoded = jwt.verify(refreshToken, this.getRefreshJwtSecret(), {
        algorithms: ['HS256'],
        audience: 'rexora-refresh',
        issuer: 'rexora-api',
      }) as {
        sub?: string;
        jti?: string;
        type?: string;
        sessionEpoch?: number;
        mfaVerified?: boolean;
        rememberMe?: boolean;
        exp?: number;
      };
      if (decoded?.sub && decoded.type === 'refresh') {
        const revocationRepo = getAuthSessionRevocationRepository();
        const currentEpoch = await revocationRepo.getSessionEpoch(decoded.sub);
        if (typeof decoded.sessionEpoch !== 'number' || decoded.sessionEpoch < currentEpoch) {
          throw new UnauthorizedError('Session has been revoked. Please sign in again.');
        }

        if (decoded.jti) {
          const consumed = await revocationRepo.consumeOneTimeToken({
            jti: decoded.jti,
            userId: decoded.sub,
            purpose: 'refresh',
            expiresAtMs: decoded.exp ? decoded.exp * 1000 : Date.now() + 30 * 86400 * 1000,
          });
          if (!consumed) {
            // Replay of an already-rotated or logged-out refresh token: invalidate the session family.
            await revocationRepo.bumpSessionEpoch(decoded.sub);
            throw new UnauthorizedError('Refresh token has been revoked or already used.');
          }
        }

        const user = await this.getUserById(decoded.sub);
        if (!user) throw new UnauthorizedError('User account no longer exists.');
        if ((await this.hasEnabledTwoFactor(user.id)) && !decoded.mfaVerified) {
          throw new UnauthorizedError(
            'Two-factor verification required before refreshing this session.',
          );
        }
        const accessTtlSeconds = decoded.rememberMe ? 30 * 86400 : 86400;
        return this.mintSessionTokens(user, accessTtlSeconds, Boolean(decoded.mfaVerified));
      }
    } catch (err) {
      if (err instanceof UnauthorizedError) throw err;
      // Not an app refresh JWT — fall through to Supabase GoTrue opaque refresh token flow
    }

    if (isSupabaseConfigured()) {
      const revocationRepo = getAuthSessionRevocationRepository();
      const refreshFp = `revoked-refresh:${crypto.createHash('sha256').update(refreshToken).digest('hex')}`;
      if (await revocationRepo.isTokenRevoked(refreshFp)) {
        throw new UnauthorizedError('Refresh token has been revoked. Please sign in again.');
      }

      const supabase = getSupabaseAnon();
      const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
      if (error || !data.session || !data.user) {
        throw new UnauthorizedError(error?.message || 'Refresh token is invalid or expired.');
      }
      if (await this.hasEnabledTwoFactor(data.user.id)) {
        const verifiedRefresh = await this.isExternalTokenMfaVerified(refreshToken);
        if (!verifiedRefresh) {
          throw new UnauthorizedError(
            'Two-factor verification required before refreshing this session.',
          );
        }
      }
      await revocationRepo.revokeToken({
        jti: refreshFp,
        userId: data.user.id,
        purpose: 'refresh',
        expiresAtMs: Date.now() + 30 * 86400 * 1000,
      });
      const providerRaw = data.user.app_metadata?.provider;
      const provider = providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';
      const user: AuthUser = {
        id: data.user.id,
        email: (data.user.email || '').toLowerCase(),
        fullName:
          (data.user.user_metadata?.full_name as string | undefined) ||
          (data.user.user_metadata?.name as string | undefined) ||
          data.user.email?.split('@')[0] ||
          'Rexora User',
        avatarUrl:
          (data.user.user_metadata?.avatar_url as string | undefined) ||
          (data.user.user_metadata?.picture as string | undefined),
        provider,
      };
      if (await this.hasEnabledTwoFactor(user.id)) {
        await this.markExternalTokenMfaVerified(
          data.session.access_token,
          user.id,
          data.session.expires_in || 3600,
        );
        await this.markExternalTokenMfaVerified(
          data.session.refresh_token,
          user.id,
          30 * 86400,
        );
      }
      return {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
        user,
      };
    }

    if (isPersistentStoreRequired()) {
      throw new ServiceUnavailableError('Supabase authentication configuration is required.');
    }

    throw new UnauthorizedError('Refresh token is invalid or expired.');
  }

  async requestPasswordReset(email: string, redirectTo: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isSupabaseConfigured()) {
      if (isPersistentStoreRequired()) {
        throw new ServiceUnavailableError('Password reset requires live Supabase configuration.');
      }
      return {
        message: `If an account exists for ${normalizedEmail}, a password recovery email will be sent.`,
      };
    }

    const supabase = getSupabaseAnon();
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo,
    });
    if (error) {
      throw new BadRequestError(error.message);
    }
    return {
      message: `If an account exists for ${normalizedEmail}, a password recovery link has been dispatched.`,
    };
  }

  async updatePassword(
    userId: string,
    newPassword: string,
    accessToken?: string,
    refreshToken?: string,
  ): Promise<{ message: string }> {
    if (!isSupabaseConfigured()) {
      if (isPersistentStoreRequired()) {
        throw new ServiceUnavailableError('Password update requires live Supabase configuration.');
      }
      const user = this.users.find((u) => u.id === userId);
      if (user) {
        user.passwordHash = await bcrypt.hash(newPassword, 10);
      }
      await getAuthSessionRevocationRepository().bumpSessionEpoch(userId);
      await this.revokeSessionOnSignOut(accessToken, refreshToken);
      return { message: 'Password updated successfully.' };
    }

    const admin = getSupabaseAdmin();
    const { error } = await admin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });
    if (error) {
      throw new BadRequestError(error.message);
    }
    if (accessToken) {
      try {
        await admin.auth.admin.signOut(accessToken, 'global');
      } catch {
        // Non-fatal if GoTrue token already rotated or unavailable in mocked runs
      }
    }
    await getAuthSessionRevocationRepository().bumpSessionEpoch(userId);
    await this.revokeSessionOnSignOut(accessToken, refreshToken);
    return { message: 'Password updated successfully.' };
  }

  async updateProfile(
    userId: string,
    updates: {
      fullName?: string;
      avatarUrl?: string;
      timezone?: string;
      preferredTheme?: 'dark' | 'luxury' | 'amoled' | 'light' | 'system';
      uiPreferences?: Record<string, unknown>;
    },
    accessToken?: string,
  ): Promise<
    AuthUser & {
      timezone?: string;
      preferredTheme?: string;
      uiPreferences?: Record<string, unknown>;
    }
  > {
    const profileRepo = getProfileRepository();
    if (profileRepo) {
      const updated = await profileRepo.updateOwnProfile(userId, updates, accessToken);
      if (isSupabaseConfigured() && (updates.fullName || updates.avatarUrl)) {
        try {
          const admin = getSupabaseAdmin();
          await admin.auth.admin.updateUserById(userId, {
            user_metadata: {
              ...(updates.fullName ? { full_name: updates.fullName } : {}),
              ...(updates.avatarUrl ? { avatar_url: updates.avatarUrl } : {}),
            },
          });
        } catch (err) {
          logger.warn('Non-fatal metadata sync warning during profile update', { err });
        }
      }
      return {
        id: updated.id,
        email: updated.email,
        fullName: updated.fullName,
        avatarUrl: updated.avatarUrl,
        timezone: updated.timezone,
        preferredTheme: updated.preferredTheme,
        uiPreferences: updated.uiPreferences,
      };
    }

    const u = this.users.find((user) => user.id === userId);
    if (u) {
      if (updates.fullName !== undefined) u.fullName = updates.fullName;
      if (updates.avatarUrl !== undefined) u.avatarUrl = updates.avatarUrl;
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        avatarUrl: u.avatarUrl,
        provider: u.provider,
        timezone: updates.timezone || 'Asia/Kolkata',
        preferredTheme: updates.preferredTheme || 'dark',
      };
    }
    return {
      id: userId,
      email: '',
      fullName: updates.fullName || 'Rexora Member',
      avatarUrl: updates.avatarUrl,
      timezone: updates.timezone || 'Asia/Kolkata',
      preferredTheme: updates.preferredTheme || 'dark',
    };
  }

  // ──────────────────────────────────────────────────────────────
  // Two-Factor Authentication (TOTP) + Account Deletion
  // ──────────────────────────────────────────────────────────────

  async setupTwoFactor(userId: string): Promise<{
    secret: string;
    otpauthUri: string;
    recoveryCodes: string[];
  }> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new UnauthorizedError('User account no longer exists.');
    }
    const twoFactorRepo = getTwoFactorRepository();
    const existing = await twoFactorRepo.getActiveByUserId(userId);
    if (existing?.status === 'enabled') {
      throw new ConflictError('Two-factor authentication is already enabled for this account.');
    }
    if (existing?.status === 'pending_setup') {
      if (existing.recoveryCodes.length > 0) {
        return {
          secret: existing.secret,
          otpauthUri: buildOtpauthUri(existing.secret, user.email),
          recoveryCodes: existing.recoveryCodes,
        };
      }
      const refreshedCodes = generateRecoveryCodes();
      await twoFactorRepo.saveRecord({
        ...existing,
        recoveryCodes: refreshedCodes,
      });
      return {
        secret: existing.secret,
        otpauthUri: buildOtpauthUri(existing.secret, user.email),
        recoveryCodes: refreshedCodes,
      };
    }

    const secret = generateBase32Secret();
    const recoveryCodes = generateRecoveryCodes();
    const record: TwoFactorRecord = {
      id: crypto.randomUUID(),
      userId,
      secret,
      recoveryCodes,
      status: 'pending_setup',
      createdAt: new Date().toISOString(),
    };
    await twoFactorRepo.saveRecord({
      ...record,
      recoveryCodes: [...recoveryCodes],
    });
    return {
      secret,
      otpauthUri: buildOtpauthUri(secret, user.email),
      recoveryCodes: [...recoveryCodes],
    };
  }

  async verifyTwoFactor(userId: string, token: string): Promise<{ message: string }> {
    const twoFactorRepo = getTwoFactorRepository();
    const record = await twoFactorRepo.getActiveByUserId(userId);
    if (!record || record.status !== 'pending_setup') {
      throw new BadRequestError('Two-factor setup was not started for this account.');
    }
    if (!verifyTotp(record.secret, token)) {
      throw new UnauthorizedError('The TOTP code is invalid or expired. Try again.');
    }
    await twoFactorRepo.saveRecord({
      ...record,
      status: 'enabled',
      enabledAt: new Date().toISOString(),
    });
    return { message: 'Two-factor authentication enabled successfully.' };
  }

  async disableTwoFactor(userId: string, token?: string): Promise<{ message: string }> {
    const twoFactorRepo = getTwoFactorRepository();
    const record = await twoFactorRepo.getActiveByUserId(userId);
    if (!record || record.status !== 'enabled') {
      throw new BadRequestError('Two-factor authentication is not enabled for this account.');
    }
    if (token) {
      const validTotp = verifyTotp(record.secret, token);
      const validRecovery = !validTotp
        ? await twoFactorRepo.consumeRecoveryCode(userId, token)
        : false;
      if (validTotp || validRecovery) {
        const latest = (await twoFactorRepo.getActiveByUserId(userId)) ?? record;
        await twoFactorRepo.saveRecord({
          ...latest,
          status: 'disabled',
          disabledAt: new Date().toISOString(),
        });
        return { message: 'Two-factor authentication disabled successfully.' };
      }
      throw new UnauthorizedError('The TOTP code or recovery code is invalid.');
    }
    // No code supplied: allow disabling only in non-persistent (sandbox) mode where
    // there is no live recovery path; production flows must always pass a code.
    if (!isSupabaseConfigured() && !isPersistentStoreRequired()) {
      await twoFactorRepo.saveRecord({
        ...record,
        status: 'disabled',
        disabledAt: new Date().toISOString(),
      });
      return { message: 'Two-factor authentication disabled successfully.' };
    }
    throw new BadRequestError('A valid TOTP or recovery code is required to disable 2FA.');
  }

  async requestAccountDeletion(
    userId: string,
    reason?: string,
  ): Promise<AccountDeletionRequest> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new UnauthorizedError('User account no longer exists.');
    }
    const repo = getAccountDeletionRepository();
    const pending = await repo.findPendingByUserId(userId);
    if (pending) {
      return pending;
    }
    const graceDays = Number(process.env.ACCOUNT_DELETION_GRACE_PERIOD_DAYS || 30);
    const record: AccountDeletionRequest = {
      id: crypto.randomUUID(),
      userId,
      email: user.email,
      reason: reason?.trim().slice(0, 500) || undefined,
      status: 'pending',
      scheduledAt: new Date(Date.now() + graceDays * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    return repo.createPending(record);
  }

  async cancelAccountDeletion(userId: string): Promise<{ message: string }> {
    const repo = getAccountDeletionRepository();
    const cancelled = await repo.cancelPending(userId);
    if (!cancelled) {
      throw new BadRequestError('No pending account deletion request found for this account.');
    }
    return { message: 'Account deletion request cancelled. Your account is safe.' };
  }

  async getUserByEmail(email: string): Promise<AuthUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const profileRepo = getProfileRepository();
    if (profileRepo) {
      const profile = await profileRepo.getByEmail(normalizedEmail);
      if (profile) {
        return {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          avatarUrl: profile.avatarUrl,
        };
      }
    }
    const u = this.users.find((user) => user.email.toLowerCase() === normalizedEmail);
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      provider: u.provider,
    };
  }

  async getUserById(userId: string, accessToken?: string): Promise<AuthUser | null> {
    const profileRepo = getProfileRepository();
    if (profileRepo) {
      const profile = await profileRepo.getById(userId, accessToken);
      if (profile) {
        return {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          avatarUrl: profile.avatarUrl,
        };
      }
      return null;
    }

    const u = this.users.find((user) => user.id === userId);
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      provider: u.provider,
    };
  }
}

export const authService = new AuthService();
