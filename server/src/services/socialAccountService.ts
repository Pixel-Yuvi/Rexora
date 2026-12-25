import { SocialAccountRecord } from '../database/repository.js';
import { getSocialAccountRepository } from '../database/persistentRepositories.js';
import { allowedOrigins, isPersistentStoreRequired } from '../config/env.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { oauthManager } from '../integrations/core/oauthManager.js';
import {
  ALL_SOCIAL_PLATFORMS,
  PLATFORM_CAPABILITY_MATRIX,
  SocialPlatform,
} from '../integrations/core/providerInterface.js';
import {
  NotFoundError,
  BadRequestError,
  ServiceUnavailableError,
} from '../utils/problemDetails.js';
import { logger } from '../utils/logger.js';

function assertRedirectUriAllowed(redirectUri: string): void {
  if (!isPersistentStoreRequired() || process.env.NODE_ENV === 'test') {
    return;
  }
  let parsed: URL;
  try {
    parsed = new URL(redirectUri);
  } catch {
    throw new BadRequestError('Invalid OAuth redirectUri format.');
  }
  if (!allowedOrigins.includes(parsed.origin)) {
    throw new BadRequestError(
      `OAuth redirectUri origin '${parsed.origin}' is not in ALLOWED_ORIGINS.`,
    );
  }
}

const PLATFORM_ENV_MAP: Record<SocialPlatform, { required: string[]; configured: () => boolean }> = {
  youtube: {
    required: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
    configured: () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  },
  instagram: {
    required: ['META_APP_ID', 'META_APP_SECRET'],
    configured: () =>
      Boolean(
        (process.env.META_APP_ID || process.env.FACEBOOK_APP_ID) &&
          (process.env.META_APP_SECRET || process.env.FACEBOOK_APP_SECRET),
      ),
  },
  facebook: {
    required: ['META_APP_ID', 'META_APP_SECRET'],
    configured: () =>
      Boolean(
        (process.env.META_APP_ID || process.env.FACEBOOK_APP_ID) &&
          (process.env.META_APP_SECRET || process.env.FACEBOOK_APP_SECRET),
      ),
  },
  tiktok: {
    required: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
    configured: () => Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET),
  },
  x: {
    required: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
    configured: () => Boolean(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET),
  },
  linkedin: {
    required: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
    configured: () =>
      Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
  },
  twitch: {
    required: ['TWITCH_CLIENT_ID', 'TWITCH_CLIENT_SECRET'],
    configured: () => Boolean(process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET),
  },
};

function assertProviderOAuthConfigured(platform: SocialPlatform): void {
  if (!isPersistentStoreRequired() || process.env.NODE_ENV === 'test') {
    return;
  }
  const spec = PLATFORM_ENV_MAP[platform];
  if (!spec.configured()) {
    throw new ServiceUnavailableError(
      `${platform} OAuth requires ${spec.required.join(' and ')} configured on the backend.`,
    );
  }
}

const IMPLEMENTED_TRANSPORTS = new Set<SocialPlatform>(['youtube']);

export class SocialAccountService {
  public listPlatformStatus() {
    const simulated = process.env.REXORA_ALLOW_SIMULATED_PROVIDER === 'true';
    return ALL_SOCIAL_PLATFORMS.map((platform) => {
      const envSpec = PLATFORM_ENV_MAP[platform];
      const oauthConfigured = envSpec.configured();
      const transportImplemented = IMPLEMENTED_TRANSPORTS.has(platform);
      return {
        platform,
        connectorRegistered: true,
        oauthConfigured,
        transportImplemented,
        simulatedModeEnabled: transportImplemented ? false : simulated,
        requiredEnvVars: envSpec.required,
        capabilities: PLATFORM_CAPABILITY_MATRIX[platform],
      };
    });
  }

  public initiateOAuth(params: {
    workspaceId: string;
    platform: SocialPlatform;
    redirectUri: string;
  }): { authorizationUrl: string; state: string } {
    assertProviderOAuthConfigured(params.platform);
    assertRedirectUriAllowed(params.redirectUri);
    const connector = connectorRegistry.get(params.platform);
    const { codeVerifier, codeChallenge } = oauthManager.generatePkcePair();
    const state = oauthManager.generateState(
      params.workspaceId,
      params.platform,
      params.redirectUri,
      codeVerifier,
    );
    const authorizationUrl = connector.getAuthorizationUrl(
      state,
      params.redirectUri,
      codeChallenge,
    );

    return {
      authorizationUrl,
      state,
    };
  }

  public async completeOAuthCallback(params: {
    code: string;
    state: string;
    expectedPlatform?: SocialPlatform;
  }): Promise<SocialAccountRecord> {
    const statePayload = oauthManager.verifyState(params.state);
    if (!ALL_SOCIAL_PLATFORMS.includes(statePayload.platform as SocialPlatform)) {
      throw new BadRequestError(`Unsupported social channel platform '${statePayload.platform}'.`);
    }
    const platform = statePayload.platform as SocialPlatform;
    if (params.expectedPlatform && params.expectedPlatform !== platform) {
      throw new BadRequestError(
        `OAuth callback platform '${params.expectedPlatform}' does not match signed state platform '${platform}'.`,
      );
    }
    assertProviderOAuthConfigured(platform);
    const connector = connectorRegistry.get(platform);

    logger.info('Completing OAuth callback for platform', {
      platform,
      workspaceId: statePayload.workspaceId,
    });

    const tokenResult = await connector.exchangeCode(
      params.code,
      statePayload.redirectUri,
      statePayload.codeVerifier,
    );

    const repo = getSocialAccountRepository();
    const existing = await repo.findByPlatformAccount(
      statePayload.workspaceId,
      platform,
      tokenResult.platformAccountId,
    );
    const account = await repo.upsert({
      workspaceId: statePayload.workspaceId,
      platform,
      accountName: tokenResult.accountName,
      platformAccountId: tokenResult.platformAccountId,
      avatarUrl: tokenResult.avatarUrl,
      accountType: tokenResult.accountType,
      status: 'active',
      tokenExpiresAt: tokenResult.tokenExpiresAt
        ? tokenResult.tokenExpiresAt.toISOString()
        : undefined,
      metadata: tokenResult.metadata || {},
    });

    try {
      await tokenManager.saveEncryptedTokens({
        accountId: account.id,
        accessToken: tokenResult.accessToken,
        refreshToken: tokenResult.refreshToken,
        scopes: tokenResult.scopes,
        tokenExpiresAt: account.tokenExpiresAt,
      });
    } catch (err) {
      if (!existing) {
        await repo.delete(account.id, statePayload.workspaceId).catch(() => undefined);
      }
      throw err;
    }

    return account;
  }

  public async listAccounts(
    workspaceId: string,
    accessToken?: string,
  ): Promise<SocialAccountRecord[]> {
    return getSocialAccountRepository().listByWorkspace(workspaceId, accessToken);
  }

  public async getAccountById(
    workspaceId: string,
    accountId: string,
    accessToken?: string,
  ): Promise<SocialAccountRecord> {
    const account = await getSocialAccountRepository().getById(accountId, workspaceId, accessToken);
    if (!account) {
      throw new NotFoundError(`Social account ${accountId} not found in workspace.`);
    }
    return account;
  }

  public async disconnectAccount(
    workspaceId: string,
    accountId: string,
    accessToken?: string,
  ): Promise<void> {
    const repo = getSocialAccountRepository();
    const existing = await repo.getById(accountId, workspaceId, accessToken);
    if (!existing) {
      throw new NotFoundError(`Social account ${accountId} not found.`);
    }

    const connector = connectorRegistry.get(existing.platform);
    if (connector.revokeToken) {
      try {
        const creds = await tokenManager.getDecryptedTokens(accountId);
        if (creds.accessToken) {
          await connector.revokeToken(creds.accessToken);
        }
      } catch (err) {
        logger.warn('Best-effort provider token revocation failed during disconnect', {
          platform: existing.platform,
          accountId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    const deleted = await repo.delete(accountId, workspaceId, accessToken);
    if (!deleted) {
      throw new NotFoundError(`Social account ${accountId} not found.`);
    }
    await tokenManager.deleteTokens(accountId);
  }

  private refreshLocks = new Map<string, Promise<void>>();

  public async refreshAccountToken(
    accountId: string,
    workspaceId?: string,
    accessToken?: string,
  ): Promise<void> {
    const repo = getSocialAccountRepository();
    const account = workspaceId
      ? await repo.getById(accountId, workspaceId, accessToken)
      : await repo.getByIdForWorker(accountId);
    if (!account) {
      throw new NotFoundError(
        workspaceId
          ? `Social account ${accountId} not found in workspace.`
          : `Account not found: ${accountId}`,
      );
    }

    const inFlight = this.refreshLocks.get(accountId);
    if (inFlight) {
      return inFlight;
    }

    const refreshTask = (async () => {
      const { refreshToken, scopes } = await tokenManager.getDecryptedTokens(accountId);
      if (!refreshToken) {
        throw new BadRequestError(
          `No refresh token available for account ${accountId}. Please reconnect.`,
        );
      }

      const connector = connectorRegistry.get(account.platform);
      const refreshed = await connector.refreshToken(refreshToken);

      await tokenManager.saveEncryptedTokens({
        accountId,
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken || refreshToken,
        scopes,
        tokenExpiresAt: refreshed.tokenExpiresAt,
      });

      const expiryIso = refreshed.tokenExpiresAt
        ? refreshed.tokenExpiresAt.toISOString()
        : account.tokenExpiresAt;
      await repo.updateStatusAndExpiry(accountId, 'active', expiryIso);
    })().finally(() => {
      this.refreshLocks.delete(accountId);
    });

    this.refreshLocks.set(accountId, refreshTask);
    return refreshTask;
  }
}

export const socialAccountService = new SocialAccountService();
