import crypto from 'crypto';
import { db, SocialAccountRecord } from '../database/repository.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { oauthManager } from '../integrations/core/oauthManager.js';
import { SocialPlatform } from '../integrations/core/providerInterface.js';
import { NotFoundError, BadRequestError } from '../utils/problemDetails.js';
import { logger } from '../utils/logger.js';

export class SocialAccountService {
  public initiateOAuth(params: {
    workspaceId: string;
    platform: SocialPlatform;
    redirectUri: string;
  }): { authorizationUrl: string; state: string } {
    const connector = connectorRegistry.get(params.platform);
    const { codeVerifier, codeChallenge } = oauthManager.generatePkcePair();
    const state = oauthManager.generateState(
      params.workspaceId,
      params.platform,
      params.redirectUri,
      codeVerifier
    );
    const authorizationUrl = connector.getAuthorizationUrl(state, params.redirectUri, codeChallenge);

    return {
      authorizationUrl,
      state,
    };
  }

  public async completeOAuthCallback(params: {
    code: string;
    state: string;
  }): Promise<SocialAccountRecord> {
    const statePayload = oauthManager.verifyState(params.state);
    const connector = connectorRegistry.get(statePayload.platform);

    logger.info('Completing OAuth callback for platform', {
      platform: statePayload.platform,
      workspaceId: statePayload.workspaceId,
    });

    const tokenResult = await connector.exchangeCode(
      params.code,
      statePayload.redirectUri,
      statePayload.codeVerifier
    );

    // Upsert social account in repository
    let account = db.socialAccounts.find(
      (a) =>
        a.workspaceId === statePayload.workspaceId &&
        a.platform === statePayload.platform &&
        a.platformAccountId === tokenResult.platformAccountId
    );

    const now = new Date().toISOString();

    if (account) {
      account.accountName = tokenResult.accountName;
      account.avatarUrl = tokenResult.avatarUrl || account.avatarUrl;
      account.status = 'active';
      account.tokenExpiresAt = tokenResult.tokenExpiresAt ? tokenResult.tokenExpiresAt.toISOString() : undefined;
      account.metadata = { ...account.metadata, ...tokenResult.metadata };
      account.updatedAt = now;
    } else {
      account = {
        id: crypto.randomUUID(),
        workspaceId: statePayload.workspaceId,
        platform: statePayload.platform,
        accountName: tokenResult.accountName,
        platformAccountId: tokenResult.platformAccountId,
        avatarUrl: tokenResult.avatarUrl,
        accountType: tokenResult.accountType,
        status: 'active',
        tokenExpiresAt: tokenResult.tokenExpiresAt ? tokenResult.tokenExpiresAt.toISOString() : undefined,
        metadata: tokenResult.metadata || {},
        createdAt: now,
        updatedAt: now,
      };
      db.socialAccounts.push(account);
    }

    // Encrypt and persist tokens into secure token table
    await tokenManager.saveEncryptedTokens({
      accountId: account.id,
      accessToken: tokenResult.accessToken,
      refreshToken: tokenResult.refreshToken,
      scopes: tokenResult.scopes,
    });

    return account;
  }

  public async listAccounts(workspaceId: string): Promise<SocialAccountRecord[]> {
    return db.socialAccounts.filter((a) => a.workspaceId === workspaceId);
  }

  public async getAccountById(workspaceId: string, accountId: string): Promise<SocialAccountRecord> {
    const account = db.socialAccounts.find((a) => a.id === accountId && a.workspaceId === workspaceId);
    if (!account) {
      throw new NotFoundError(`Social account ${accountId} not found in workspace.`);
    }
    return account;
  }

  public async disconnectAccount(workspaceId: string, accountId: string): Promise<void> {
    const idx = db.socialAccounts.findIndex((a) => a.id === accountId && a.workspaceId === workspaceId);
    if (idx < 0) {
      throw new NotFoundError(`Social account ${accountId} not found.`);
    }

    db.socialAccounts.splice(idx, 1);
    await tokenManager.deleteTokens(accountId);
  }

  public async refreshAccountToken(accountId: string): Promise<void> {
    const account = db.socialAccounts.find((a) => a.id === accountId);
    if (!account) {
      throw new NotFoundError(`Account not found: ${accountId}`);
    }

    const { refreshToken } = await tokenManager.getDecryptedTokens(accountId);
    if (!refreshToken) {
      throw new BadRequestError(`No refresh token available for account ${accountId}. Please reconnect.`);
    }

    const connector = connectorRegistry.get(account.platform);
    const refreshed = await connector.refreshToken(refreshToken);

    await tokenManager.saveEncryptedTokens({
      accountId,
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken || refreshToken,
    });

    account.status = 'active';
    account.tokenExpiresAt = refreshed.tokenExpiresAt ? refreshed.tokenExpiresAt.toISOString() : account.tokenExpiresAt;
    account.updatedAt = new Date().toISOString();
  }
}

export const socialAccountService = new SocialAccountService();
