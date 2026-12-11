import crypto from 'crypto';
import { env, isPersistentStoreRequired, isSupabaseConfigured } from '../../config/env.js';
import { db } from '../../database/repository.js';
import { getSupabaseAdmin } from '../supabase.js';
import { logger } from '../../utils/logger.js';
import { SocialIntegrationError } from './integrationErrors.js';

export class TokenManager {
  private encryptionKey: Buffer;
  private keyId = 'v1';

  constructor() {
    const hexKey = env.TOKEN_ENCRYPTION_KEY.trim();
    if (!/^[0-9a-fA-F]{64}$/.test(hexKey)) {
      throw new Error(
        'SECURITY VIOLATION: TOKEN_ENCRYPTION_KEY must be exactly 64 hexadecimal characters (32 bytes for AES-256-GCM).',
      );
    }
    this.encryptionKey = Buffer.from(hexKey, 'hex');
  }

  /**
   * Encrypts plaintext token using AES-256-GCM.
   * Format: v1:<iv_hex>:<authTag_hex>:<ciphertext_hex>
   */
  public encryptToken(plainText: string): string {
    const iv = crypto.randomBytes(12); // Standard 96-bit (12-byte) IV for AES-GCM (NIST SP 800-38D)
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);

    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return `${this.keyId}:${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts AES-256-GCM ciphertext.
   */
  public decryptToken(serialized: string): string {
    const parts = serialized.split(':');
    if (parts.length !== 4) {
      throw new Error('Invalid encrypted token envelope format. Expected v1:iv:authTag:ciphertext');
    }

    const [_version, ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', this.encryptionKey, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  /**
   * Determines if a token requires proactive refresh (within 48 hours of expiration).
   */
  public needsRefresh(expiresAt: Date | string | null | undefined): boolean {
    if (!expiresAt) return false;
    const expDate = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
    const thresholdMs = 48 * 60 * 60 * 1000; // 48 hours
    return expDate.getTime() - Date.now() <= thresholdMs;
  }

  /**
   * Securely saves encrypted access and refresh tokens.
   */
  public async saveEncryptedTokens(params: {
    accountId: string;
    accessToken: string;
    refreshToken?: string;
    scopes?: string[];
    tokenExpiresAt?: Date | string;
  }): Promise<void> {
    const accessTokenEncrypted = this.encryptToken(params.accessToken);
    const refreshTokenEncrypted = params.refreshToken
      ? this.encryptToken(params.refreshToken)
      : undefined;

    if (isSupabaseConfigured()) {
      try {
        const client = getSupabaseAdmin();
        const payload: Record<string, unknown> = {
          account_id: params.accountId,
          access_token_encrypted: accessTokenEncrypted,
          refresh_token_encrypted: refreshTokenEncrypted,
          encryption_key_id: this.keyId,
          updated_at: new Date().toISOString(),
        };
        if (params.scopes !== undefined) {
          payload.scopes = params.scopes;
        }
        const { error } = await client
          .from('encrypted_social_tokens')
          .upsert(payload, { onConflict: 'account_id' });

        if (error) {
          logger.error('Failed to store encrypted tokens in Supabase', { error });
          throw error;
        }

        if (params.tokenExpiresAt) {
          const expiresIso =
            params.tokenExpiresAt instanceof Date
              ? params.tokenExpiresAt.toISOString()
              : params.tokenExpiresAt;
          const { error: accErr } = await client
            .from('social_accounts')
            .update({
              token_expires_at: expiresIso,
              status: 'active',
              updated_at: new Date().toISOString(),
            })
            .eq('id', params.accountId);
          if (accErr) {
            logger.warn('Failed to sync social_accounts.token_expires_at during token save', {
              accErr,
            });
          }
        }
        return;
      } catch (err) {
        if (isPersistentStoreRequired()) {
          throw err;
        }
        logger.warn(
          'Falling back to in-memory encrypted token storage in non-production test/dev',
          { err },
        );
      }
    } else if (isPersistentStoreRequired()) {
      throw new Error(
        'SUPABASE_UNCONFIGURED: Cannot persist encrypted OAuth tokens without Supabase.',
      );
    }

    // In-Memory store fallback
    const existingIndex = db.encryptedTokens.findIndex((t) => t.accountId === params.accountId);
    const record = {
      accountId: params.accountId,
      accessTokenEncrypted,
      refreshTokenEncrypted,
      encryptionKeyId: this.keyId,
      scopes: params.scopes ?? [],
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      db.encryptedTokens[existingIndex] = record;
    } else {
      db.encryptedTokens.push(record);
    }
  }

  /**
   * Fetches and decrypts credentials for an account.
   */
  public async getDecryptedTokens(
    accountId: string,
  ): Promise<{ accessToken: string; refreshToken?: string; scopes: string[] }> {
    let encryptedRecord: (typeof db.encryptedTokens)[number] | undefined;
    if (isSupabaseConfigured()) {
      try {
        const client = getSupabaseAdmin();
        const { data, error } = await client
          .from('encrypted_social_tokens')
          .select('*')
          .eq('account_id', accountId)
          .single();

        if (error && isPersistentStoreRequired()) {
          throw new SocialIntegrationError({
            message: `OAuth credential lookup failed for account ${accountId}: ${error.message}`,
            code: 'ACCOUNT_NOT_FOUND',
            platform: 'youtube',
            statusCode: 404,
            isRetryable: false,
          });
        }

        if (!error && data) {
          encryptedRecord = {
            accountId: data.account_id,
            accessTokenEncrypted: data.access_token_encrypted,
            refreshTokenEncrypted: data.refresh_token_encrypted,
            encryptionKeyId: data.encryption_key_id,
            scopes: data.scopes,
            updatedAt: data.updated_at,
          };
        }
      } catch (err) {
        if (isPersistentStoreRequired()) {
          throw err;
        }
        logger.warn('Failed to query encrypted tokens from Supabase', { err });
      }
    } else if (isPersistentStoreRequired()) {
      throw new SocialIntegrationError({
        message: 'Supabase must be configured to retrieve encrypted credentials in production.',
        code: 'TOKEN_REVOKED',
        platform: 'youtube',
        statusCode: 503,
        isRetryable: false,
      });
    } else {
      encryptedRecord = db.encryptedTokens.find((t) => t.accountId === accountId);
    }

    if (!encryptedRecord) {
      throw new SocialIntegrationError({
        message: `No OAuth credentials found for account: ${accountId}`,
        code: 'ACCOUNT_NOT_FOUND',
        platform: 'youtube', // generic
        statusCode: 404,
      });
    }

    const accessToken = this.decryptToken(encryptedRecord.accessTokenEncrypted);
    const refreshToken = encryptedRecord.refreshTokenEncrypted
      ? this.decryptToken(encryptedRecord.refreshTokenEncrypted)
      : undefined;

    return {
      accessToken,
      refreshToken,
      scopes: encryptedRecord.scopes,
    };
  }

  public async deleteTokens(accountId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const client = getSupabaseAdmin();
      const { error } = await client
        .from('encrypted_social_tokens')
        .delete()
        .eq('account_id', accountId);
      if (error && isPersistentStoreRequired()) {
        throw new Error(`Failed to delete OAuth tokens from Supabase: ${error.message}`);
      }
    }
    const idx = db.encryptedTokens.findIndex((t) => t.accountId === accountId);
    if (idx >= 0) {
      db.encryptedTokens.splice(idx, 1);
    }
  }
}

export const tokenManager = new TokenManager();
