import {
  StorageCapabilities,
  StorageConnectionConfig,
  StorageConnectionState,
  StorageDeleteResult,
  StorageDownloadResult,
  StorageError,
  StorageFileEntry,
  StorageListOptions,
  StorageListResult,
  StorageProviderAdapter,
  StorageQuota,
  StorageUploadInput,
  StorageUploadResult,
  StorageVerifyResult,
} from './types.js';

export const TERABOX_INTEGRATIONS_URL = 'https://www.terabox.com/integrations';
export const TERABOX_TERMS_URL = 'https://www.terabox.com/terms/duty';

function teraboxNotConfiguredError(operation: string): StorageError {
  return new StorageError({
    code: 'STORAGE_NOT_CONFIGURED',
    statusCode: 501,
    provider: 'terabox',
    retryable: false,
    message:
      `TeraBox '${operation}' is unavailable: official enterprise/tailored API credentials ` +
      `(${TERABOX_INTEGRATIONS_URL}) are pending approval. In accordance with acceptable-use ` +
      `restrictions (${TERABOX_TERMS_URL}), Rexora never scrapes web endpoints, collects ` +
      'TeraBox passwords, imports browser cookies, bypasses CAPTCHA/2FA, or impersonates unofficial clients.',
  });
}

/**
 * TeraBox placeholder adapter implementing the shared StorageProviderAdapter contract.
 * Intentionally fails closed with HTTP 501 / STORAGE_NOT_CONFIGURED until approved
 * official enterprise/tailored API credentials are configured.
 */
export class TeraboxAdapter implements StorageProviderAdapter {
  public readonly providerId = 'terabox' as const;
  public readonly displayName = 'TeraBox (Official API Pending Approval)';

  private state: StorageConnectionState = {
    providerId: 'terabox',
    status: 'pending_approval',
    destination: null,
    connectedAt: null,
    lastError: null,
    metadata: {
      integrationsUrl: TERABOX_INTEGRATIONS_URL,
      termsUrl: TERABOX_TERMS_URL,
      scrapingDisabled: true,
    },
  };

  public getCapabilities(): StorageCapabilities {
    return {
      supportsConnect: false,
      supportsListFiles: false,
      supportsGetMetadata: false,
      supportsUpload: false,
      supportsDownload: false,
      supportsDelete: false,
      supportsCreateFolder: false,
      supportsFolders: false,
      supportsQuota: false,
      supportsFileCount: false,
      supportsVerifyConnection: false,
      supportsStreaming: false,
      maxUploadBytes: null,
      maxDownloadBytes: null,
      requiresPersistentIndexForListing: false,
      notes:
        `Pending approved official enterprise/tailored API access (${TERABOX_INTEGRATIONS_URL}). ` +
        `Subject to TeraBox acceptable-use terms (${TERABOX_TERMS_URL}). Zero scraping, cookies, or password collection.`,
    };
  }

  public getConnectionStatus(): StorageConnectionState {
    return {
      ...this.state,
      ...(this.state.metadata ? { metadata: { ...this.state.metadata } } : {}),
    };
  }

  public async connect(_config: StorageConnectionConfig): Promise<StorageConnectionState> {
    throw teraboxNotConfiguredError('connect');
  }

  public async disconnect(): Promise<StorageConnectionState> {
    this.state = {
      providerId: 'terabox',
      status: 'disconnected',
      destination: null,
      connectedAt: null,
      lastError: null,
      metadata: {
        integrationsUrl: TERABOX_INTEGRATIONS_URL,
        termsUrl: TERABOX_TERMS_URL,
        scrapingDisabled: true,
      },
    };
    return this.getConnectionStatus();
  }

  public async listFiles(_options?: StorageListOptions): Promise<StorageListResult> {
    throw teraboxNotConfiguredError('listFiles');
  }

  public async getFileMetadata(_fileRef: string): Promise<StorageFileEntry> {
    throw teraboxNotConfiguredError('getFileMetadata');
  }

  public async upload(_input: StorageUploadInput): Promise<StorageUploadResult> {
    throw teraboxNotConfiguredError('upload');
  }

  public async download(_fileRef: string): Promise<StorageDownloadResult> {
    throw teraboxNotConfiguredError('download');
  }

  public async delete(_fileRef: string): Promise<StorageDeleteResult> {
    throw teraboxNotConfiguredError('delete');
  }

  public async createFolder(_folderPath: string): Promise<StorageFileEntry> {
    throw teraboxNotConfiguredError('createFolder');
  }

  public async getQuota(): Promise<StorageQuota> {
    return {
      supported: false,
      usedBytes: null,
      availableBytes: null,
      totalBytes: null,
      fileCount: null,
      measuredAt: new Date().toISOString(),
      note:
        `TeraBox quota is unavailable because official API access (${TERABOX_INTEGRATIONS_URL}) is pending approval.`,
    };
  }

  public async verifyConnection(): Promise<StorageVerifyResult> {
    throw teraboxNotConfiguredError('verifyConnection');
  }
}
