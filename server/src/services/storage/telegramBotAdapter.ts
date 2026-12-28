import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { tokenManager } from '../../integrations/core/tokenManager.js';
import {
  redactSecrets,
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
  validateStorageFileContent,
} from './types.js';

export const TELEGRAM_OFFICIAL_API_BASE = 'https://api.telegram.org';
/** Official standard Telegram Bot API upload limit (sendDocument). */
export const TELEGRAM_BOT_MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
/** Official standard Telegram Bot API download limit (getFile). */
export const TELEGRAM_BOT_MAX_DOWNLOAD_BYTES = 20 * 1024 * 1024;

const BOT_TOKEN_PATTERN = /^\d{4,20}:[A-Za-z0-9_-]{20,100}$/;
const CHAT_ID_PATTERN = /^(?:-?\d{5,20}|@[A-Za-z][A-Za-z0-9_]{4,31})$/;
const REQUEST_TIMEOUT_MS = 30_000;

interface TelegramApiResponse<T> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

interface TelegramGetMeResult {
  id: number;
  is_bot: boolean;
  username?: string;
  first_name?: string;
}

interface TelegramGetChatResult {
  id: number;
  type: string;
  title?: string;
  username?: string;
}

interface TelegramSendDocumentResult {
  message_id: number;
  document?: {
    file_id: string;
    file_unique_id: string;
    file_name?: string;
    mime_type?: string;
    file_size?: number;
  };
}

interface TelegramGetFileResult {
  file_id: string;
  file_unique_id: string;
  file_size?: number;
  file_path?: string;
}

export interface TelegramIndexedFile {
  fileRef: string;
  messageId: number;
  fileId: string;
  fileUniqueId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  uploadedAt: string;
}

/**
 * Optional backing index for tracking Telegram Bot API file references uploaded by Rexora.
 * Telegram Bot API itself does not provide a channel message/file listing endpoint for bots.
 */
export interface TelegramFileIndex {
  list(): Promise<TelegramIndexedFile[]>;
  get(fileRef: string): Promise<TelegramIndexedFile | null>;
  upsert(entry: TelegramIndexedFile): Promise<void>;
  remove(fileRef: string): Promise<void>;
}

export interface TelegramBotAdapterOptions {
  /** Injectable fetch implementation for deterministic unit testing with mocked responses. */
  fetchFn?: typeof fetch;
  /** Optional backing reference index; when omitted, listFiles() honestly reports unsupported. */
  fileIndex?: TelegramFileIndex | null;
}

function validateApiBaseUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) {
    return TELEGRAM_OFFICIAL_API_BASE;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new StorageError({
      code: 'STORAGE_NOT_CONFIGURED',
      statusCode: 400,
      provider: 'telegram_bot',
      message: 'Telegram API base URL is invalid.',
    });
  }

  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    throw new StorageError({
      code: 'STORAGE_NOT_CONFIGURED',
      statusCode: 400,
      provider: 'telegram_bot',
      message: 'Telegram API base URL must use HTTPS without embedded credentials.',
    });
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^169\.254\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(?:1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new StorageError({
      code: 'STORAGE_NOT_CONFIGURED',
      statusCode: 400,
      provider: 'telegram_bot',
      message: 'Telegram API base URL cannot point to loopback, link-local, or private network hosts.',
    });
  }

  // Only permit the official Telegram Bot API host on standard HTTPS port 443.
  if (host !== 'api.telegram.org' || (parsed.port && parsed.port !== '443')) {
    throw new StorageError({
      code: 'STORAGE_NOT_CONFIGURED',
      statusCode: 400,
      provider: 'telegram_bot',
      message:
        'Only the official https://api.telegram.org (port 443) Bot API host is permitted by this adapter.',
    });
  }

  return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
}

function validateTelegramFilePath(filePath: string): string {
  if (
    !filePath ||
    filePath.includes('\0') ||
    filePath.includes('..') ||
    filePath.startsWith('/') ||
    filePath.startsWith('\\') ||
    filePath.includes('\\') ||
    filePath.includes('://') ||
    filePath.includes('?') ||
    filePath.includes('#')
  ) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'telegram_bot',
      message: 'Telegram returned an unsafe file_path value.',
    });
  }
  return filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function parseTelegramFileRef(fileRef: string): { messageId: number | null; fileId: string } {
  if (
    typeof fileRef !== 'string' ||
    !fileRef.trim() ||
    fileRef.includes('\0') ||
    // eslint-disable-next-line no-control-regex
    /[\x00-\x1f\x7f\s/\\]/.test(fileRef)
  ) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'telegram_bot',
      message: 'Telegram file reference contains invalid characters.',
    });
  }

  const trimmed = fileRef.trim();
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx > 0) {
    const left = trimmed.slice(0, colonIdx);
    const right = trimmed.slice(colonIdx + 1);
    if (/^\d+$/.test(left) && right.length > 0) {
      return { messageId: Number(left), fileId: right };
    }
  }

  return { messageId: null, fileId: trimmed };
}

/**
 * Official Telegram Bot API adapter (https://api.telegram.org/bot<TOKEN>/...).
 *
 * Distinct from user-account TDLib mode: uses a user-supplied bot token and a private storage
 * channel chat ID. Never promises unlimited storage and enforces standard Bot API size limits
 * (50 MB upload via sendDocument, 20 MB download via getFile).
 * Stored credentials are encrypted immediately with AES-256-GCM via tokenManager.encryptToken().
 */
export class TelegramBotAdapter implements StorageProviderAdapter {
  public readonly providerId = 'telegram_bot' as const;
  public readonly displayName = 'Telegram Bot API (Official)';

  private readonly fetchFn: typeof fetch;
  private readonly fileIndex: TelegramFileIndex | null;

  /** AES-256-GCM encrypted JSON envelope containing { botToken, chatId, apiBaseUrl }. */
  private encryptedConfigNote: string | null = null;
  private state: StorageConnectionState = {
    providerId: 'telegram_bot',
    status: 'disconnected',
    destination: null,
    connectedAt: null,
    lastError: null,
  };

  constructor(options: TelegramBotAdapterOptions = {}) {
    this.fetchFn = options.fetchFn ?? globalThis.fetch;
    this.fileIndex = options.fileIndex ?? null;
  }

  /**
   * Returns the AES-256-GCM encrypted configuration envelope for external DB persistence.
   * Contains no plaintext bot token.
   */
  public getEncryptedConfigNote(): string | null {
    return this.encryptedConfigNote;
  }

  public getCapabilities(): StorageCapabilities {
    return {
      supportsConnect: true,
      supportsListFiles: this.fileIndex !== null,
      supportsGetMetadata: true,
      supportsUpload: true,
      supportsDownload: true,
      supportsDelete: true,
      supportsCreateFolder: false,
      supportsFolders: false,
      supportsQuota: false,
      supportsFileCount: this.fileIndex !== null,
      supportsVerifyConnection: true,
      supportsStreaming: true,
      maxUploadBytes: TELEGRAM_BOT_MAX_UPLOAD_BYTES,
      maxDownloadBytes: TELEGRAM_BOT_MAX_DOWNLOAD_BYTES,
      requiresPersistentIndexForListing: true,
      notes:
        'Official Telegram Bot API mode only (distinct from TDLib user-account mode). Standard api.telegram.org limits: 50 MB upload (sendDocument), 20 MB download (getFile). Telegram does not expose quota bytes or guarantee archival capacity.',
    };
  }

  public getConnectionStatus(): StorageConnectionState {
    return {
      ...this.state,
      ...(this.state.metadata ? { metadata: { ...this.state.metadata } } : {}),
    };
  }

  public async connect(config: StorageConnectionConfig): Promise<StorageConnectionState> {
    const rawToken = config.botToken?.trim();
    const rawChatId = config.chatId?.trim();

    if (!rawToken || !rawChatId) {
      throw new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        statusCode: 400,
        provider: 'telegram_bot',
        message:
          'Official Telegram Bot API requires both a user-supplied botToken and a private channel chatId.',
      });
    }

    if (!BOT_TOKEN_PATTERN.test(rawToken)) {
      throw new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        statusCode: 400,
        provider: 'telegram_bot',
        message: 'Telegram botToken format is invalid.',
      });
    }

    if (!CHAT_ID_PATTERN.test(rawChatId)) {
      throw new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        statusCode: 400,
        provider: 'telegram_bot',
        message: 'Telegram chatId must be a numeric channel/chat ID (e.g. -100...) or @username.',
      });
    }

    const apiBaseUrl = validateApiBaseUrl(config.apiBaseUrl);

    // Encrypt config immediately with repository-standard AES-256-GCM envelope.
    this.encryptedConfigNote = tokenManager.encryptToken(
      JSON.stringify({
        botToken: rawToken,
        chatId: rawChatId,
        apiBaseUrl,
      }),
    );

    const verify = await this.verifyConnection();
    if (!verify.ok) {
      // Clear encrypted credentials if verification fails so unverified tokens do not linger.
      this.encryptedConfigNote = null;
      this.state = {
        providerId: 'telegram_bot',
        status: 'error',
        destination: null,
        connectedAt: null,
        lastError: verify.error ?? 'Failed to verify Telegram Bot API credentials.',
      };
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        message: this.state.lastError ?? 'Failed to verify Telegram Bot API credentials.',
      });
    }

    const safeDest =
      typeof verify.details?.chatTitle === 'string' && verify.details.chatTitle
        ? `telegram:${verify.details.chatTitle}`
        : `telegram:${rawChatId.startsWith('@') ? rawChatId : 'private-channel'}`;

    this.state = {
      providerId: 'telegram_bot',
      status: 'connected',
      destination: safeDest,
      connectedAt: new Date().toISOString(),
      lastError: null,
      metadata: {
        apiMode: 'official_bot_api',
        botUsername: (verify.details?.botUsername as string | null | undefined) ?? null,
        chatType: (verify.details?.chatType as string | null | undefined) ?? null,
        chatTitle: (verify.details?.chatTitle as string | null | undefined) ?? null,
        maxUploadBytes: TELEGRAM_BOT_MAX_UPLOAD_BYTES,
        maxDownloadBytes: TELEGRAM_BOT_MAX_DOWNLOAD_BYTES,
      },
    };
    return this.getConnectionStatus();
  }

  public async disconnect(): Promise<StorageConnectionState> {
    this.encryptedConfigNote = null;
    this.state = {
      providerId: 'telegram_bot',
      status: 'disconnected',
      destination: null,
      connectedAt: null,
      lastError: null,
    };
    return this.getConnectionStatus();
  }

  private getDecryptedConfig(): { botToken: string; chatId: string; apiBaseUrl: string } {
    if (!this.encryptedConfigNote) {
      throw new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        provider: 'telegram_bot',
        message: 'Telegram Bot API adapter is not configured. Connect with a bot token and channel chatId.',
      });
    }
    const raw = tokenManager.decryptToken(this.encryptedConfigNote);
    const parsed = JSON.parse(raw) as { botToken: string; chatId: string; apiBaseUrl: string };
    return parsed;
  }

  private async callBotApi<T>(
    method: string,
    body?: Record<string, unknown> | FormData,
  ): Promise<T> {
    const { botToken, apiBaseUrl } = this.getDecryptedConfig();
    const url = `${apiBaseUrl}/bot${botToken}/${method}`;

    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const init: RequestInit = {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...(body
        ? isFormData
          ? { body }
          : {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            }
        : {}),
    };

    let response: Response;
    try {
      response = await this.fetchFn(url, init);
    } catch (err) {
      const message = redactSecrets(err instanceof Error ? err.message : 'Network error', [botToken]);
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        retryable: true,
        message: `Telegram Bot API request failed for ${method}: ${message}`,
      });
    }

    let payload: TelegramApiResponse<T>;
    try {
      payload = (await response.json()) as TelegramApiResponse<T>;
    } catch {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        message: `Telegram Bot API returned non-JSON response (HTTP ${response.status}) for ${method}.`,
      });
    }

    if (!response.ok || !payload.ok || payload.result === undefined) {
      const safeDesc = redactSecrets(
        payload.description || `HTTP ${response.status}`,
        [botToken],
      );
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        statusCode: response.status === 429 ? 429 : 502,
        retryable: response.status === 429 || response.status >= 500,
        provider: 'telegram_bot',
        message: `Telegram Bot API ${method} failed: ${safeDesc}`,
      });
    }

    return payload.result;
  }

  public async verifyConnection(): Promise<StorageVerifyResult> {
    const checkedAt = new Date().toISOString();
    let chatId: string;
    try {
      chatId = this.getDecryptedConfig().chatId;
    } catch (err) {
      return {
        ok: false,
        providerId: 'telegram_bot',
        checkedAt,
        error: err instanceof Error ? err.message : 'Telegram Bot API is not configured.',
      };
    }

    try {
      const me = await this.callBotApi<TelegramGetMeResult>('getMe');
      if (!me.is_bot) {
        return {
          ok: false,
          providerId: 'telegram_bot',
          checkedAt,
          error: 'Supplied token did not resolve to a Telegram bot account.',
        };
      }

      const chat = await this.callBotApi<TelegramGetChatResult>('getChat', {
        chat_id: chatId,
      });

      return {
        ok: true,
        providerId: 'telegram_bot',
        checkedAt,
        details: {
          apiMode: 'official_bot_api',
          botUsername: me.username ?? null,
          chatType: chat.type ?? null,
          chatTitle: chat.title ?? chat.username ?? null,
        },
      };
    } catch (err) {
      return {
        ok: false,
        providerId: 'telegram_bot',
        checkedAt,
        error: err instanceof Error ? redactSecrets(err.message) : 'Verification failed.',
      };
    }
  }

  public async listFiles(options: StorageListOptions = {}): Promise<StorageListResult> {
    this.getDecryptedConfig();
    if (!this.fileIndex) {
      return {
        supported: false,
        entries: [],
        note:
          'Telegram Bot API does not provide a file/message listing endpoint for bots. Attach a persistent metadata index to list Rexora-uploaded references.',
      };
    }

    const items = await this.fileIndex.list();
    const limit = options.limit && options.limit > 0 ? Math.min(options.limit, 1000) : 500;
    const prefix = options.prefix?.trim().toLowerCase();
    const filtered = prefix
      ? items.filter((item) => item.fileName.toLowerCase().startsWith(prefix))
      : items;

    return {
      supported: true,
      entries: filtered.slice(0, limit).map((item) => ({
        fileRef: item.fileRef,
        name: item.fileName,
        path: item.fileRef,
        kind: 'file',
        sizeBytes: item.sizeBytes,
        mimeType: item.mimeType,
        sha256: item.sha256,
        createdAt: item.uploadedAt,
        updatedAt: item.uploadedAt,
        providerMetadata: {
          messageId: item.messageId,
          fileUniqueId: item.fileUniqueId,
        },
      })),
      note: 'Listing reflects indexed references uploaded through Rexora; Telegram Bot API cannot enumerate arbitrary channel history.',
    };
  }

  public async getFileMetadata(fileRef: string): Promise<StorageFileEntry> {
    this.getDecryptedConfig();
    const parsed = parseTelegramFileRef(fileRef);

    if (this.fileIndex) {
      const indexed = await this.fileIndex.get(fileRef);
      if (indexed) {
        return {
          fileRef: indexed.fileRef,
          name: indexed.fileName,
          path: indexed.fileRef,
          kind: 'file',
          sizeBytes: indexed.sizeBytes,
          mimeType: indexed.mimeType,
          sha256: indexed.sha256,
          createdAt: indexed.uploadedAt,
          updatedAt: indexed.uploadedAt,
          providerMetadata: {
            messageId: indexed.messageId,
            fileUniqueId: indexed.fileUniqueId,
          },
        };
      }
    }

    const fileInfo = await this.callBotApi<TelegramGetFileResult>('getFile', {
      file_id: parsed.fileId,
    });
    const derivedName = fileInfo.file_path
      ? fileInfo.file_path.split('/').pop() || parsed.fileId
      : parsed.fileId;

    return {
      fileRef,
      name: derivedName,
      path: fileRef,
      kind: 'file',
      sizeBytes: typeof fileInfo.file_size === 'number' ? fileInfo.file_size : null,
      mimeType: null,
      sha256: null,
      createdAt: null,
      updatedAt: null,
      providerMetadata: {
        fileUniqueId: fileInfo.file_unique_id,
        ...(parsed.messageId !== null ? { messageId: parsed.messageId } : {}),
      },
    };
  }

  public async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    const { chatId } = this.getDecryptedConfig();
    const { normalizedMime, safeFileName } = validateStorageFileContent({
      fileName: input.fileName,
      mimeType: input.mimeType,
      data: input.data,
      maxBytes: TELEGRAM_BOT_MAX_UPLOAD_BYTES,
      provider: 'telegram_bot',
    });

    const formData = new FormData();
    formData.append('chat_id', chatId);
    const blob = new Blob([new Uint8Array(input.data)], { type: normalizedMime });
    formData.append('document', blob, safeFileName);

    const result = await this.callBotApi<TelegramSendDocumentResult>('sendDocument', formData);
    const doc = result.document;
    if (!doc || !doc.file_id || typeof result.message_id !== 'number') {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        message: 'Telegram sendDocument response did not include expected message_id and document.file_id.',
      });
    }

    const sha256 = crypto.createHash('sha256').update(input.data).digest('hex');
    const fileRef = `${result.message_id}:${doc.file_id}`;
    const uploadedAt = new Date().toISOString();

    if (this.fileIndex) {
      await this.fileIndex.upsert({
        fileRef,
        messageId: result.message_id,
        fileId: doc.file_id,
        fileUniqueId: doc.file_unique_id,
        fileName: safeFileName,
        mimeType: normalizedMime,
        sizeBytes: input.data.length,
        sha256,
        uploadedAt,
      });
    }

    return {
      fileRef,
      name: safeFileName,
      path: fileRef,
      sizeBytes: input.data.length,
      mimeType: normalizedMime,
      sha256,
      uploadedAt,
      providerMetadata: {
        messageId: result.message_id,
        fileUniqueId: doc.file_unique_id,
      },
    };
  }

  public async download(fileRef: string): Promise<StorageDownloadResult> {
    const { botToken, apiBaseUrl } = this.getDecryptedConfig();
    const parsed = parseTelegramFileRef(fileRef);

    const fileInfo = await this.callBotApi<TelegramGetFileResult>('getFile', {
      file_id: parsed.fileId,
    });

    if (
      typeof fileInfo.file_size === 'number' &&
      fileInfo.file_size > TELEGRAM_BOT_MAX_DOWNLOAD_BYTES
    ) {
      throw new StorageError({
        code: 'FILE_TOO_LARGE',
        provider: 'telegram_bot',
        message: `File size (${fileInfo.file_size} bytes) exceeds standard Telegram Bot API getFile download limit (${TELEGRAM_BOT_MAX_DOWNLOAD_BYTES} bytes).`,
      });
    }

    if (!fileInfo.file_path) {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        message: 'Telegram getFile did not return a downloadable file_path.',
      });
    }

    const encodedFilePath = validateTelegramFilePath(fileInfo.file_path);
    const downloadUrl = `${apiBaseUrl}/file/bot${botToken}/${encodedFilePath}`;

    let response: Response;
    try {
      response = await this.fetchFn(downloadUrl, {
        method: 'GET',
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      const safeErr = redactSecrets(err instanceof Error ? err.message : 'Network error', [botToken]);
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        retryable: true,
        message: `Telegram file download failed: ${safeErr}`,
      });
    }

    if (!response.ok) {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        statusCode: response.status === 404 ? 404 : 502,
        provider: 'telegram_bot',
        message: `Telegram file download returned HTTP ${response.status}.`,
      });
    }

    // Stream chunks while enforcing the 20 MB cap even if Telegram omits or underreports file_size.
    const data = await this.readBoundedBody(response, TELEGRAM_BOT_MAX_DOWNLOAD_BYTES);
    const indexed = this.fileIndex ? await this.fileIndex.get(fileRef) : null;
    const fileName = indexed?.fileName ?? fileInfo.file_path.split('/').pop() ?? 'download.bin';
    const mimeType = indexed?.mimeType ?? 'application/octet-stream';
    const sha256 = crypto.createHash('sha256').update(data).digest('hex');

    return {
      fileRef,
      fileName,
      mimeType,
      sizeBytes: data.length,
      sha256,
      data,
      stream: Readable.from(data),
    };
  }

  private async readBoundedBody(response: Response, maxBytes: number): Promise<Buffer> {
    if (!response.body) {
      const buf = Buffer.from(await response.arrayBuffer());
      if (buf.length > maxBytes) {
        throw new StorageError({
          code: 'FILE_TOO_LARGE',
          provider: 'telegram_bot',
          message: `Downloaded file exceeds standard Telegram Bot API limit (${maxBytes} bytes).`,
        });
      }
      return buf;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => undefined);
          throw new StorageError({
            code: 'FILE_TOO_LARGE',
            provider: 'telegram_bot',
            message: `Downloaded file exceeds standard Telegram Bot API limit (${maxBytes} bytes).`,
          });
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
  }

  public async delete(fileRef: string): Promise<StorageDeleteResult> {
    const { chatId } = this.getDecryptedConfig();
    const parsed = parseTelegramFileRef(fileRef);

    let messageId = parsed.messageId;
    if (messageId === null && this.fileIndex) {
      const indexed = await this.fileIndex.get(fileRef);
      if (indexed) messageId = indexed.messageId;
    }

    if (messageId === null) {
      throw new StorageError({
        code: 'UNSUPPORTED_OPERATION',
        statusCode: 400,
        provider: 'telegram_bot',
        message:
          'Deleting a Telegram Bot API file requires its message_id. Supply "<messageId>:<fileId>" or use a backing metadata index.',
      });
    }

    const deleted = await this.callBotApi<boolean>('deleteMessage', {
      chat_id: chatId,
      message_id: messageId,
    });

    if (deleted !== true) {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        provider: 'telegram_bot',
        message: 'Telegram deleteMessage did not confirm deletion.',
      });
    }

    if (this.fileIndex) {
      await this.fileIndex.remove(fileRef);
    }

    return { deleted: true, fileRef };
  }

  public async createFolder(_folderPath: string): Promise<StorageFileEntry> {
    throw new StorageError({
      code: 'UNSUPPORTED_OPERATION',
      provider: 'telegram_bot',
      message: 'Telegram Bot API channels do not support native folder hierarchies.',
    });
  }

  public async getQuota(): Promise<StorageQuota> {
    this.getDecryptedConfig();
    const fileCount = this.fileIndex ? (await this.fileIndex.list()).length : null;
    return {
      supported: false,
      usedBytes: null,
      availableBytes: null,
      totalBytes: null,
      fileCount,
      measuredAt: new Date().toISOString(),
      note:
        'Telegram Bot API does not expose storage quota, used bytes, or available bytes. Do not treat Telegram channels as unbounded or guaranteed archival storage.',
    };
  }
}
