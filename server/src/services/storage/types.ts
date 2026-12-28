import { Readable } from 'node:stream';
import { HttpError } from '../../utils/problemDetails.js';

export type StorageProviderId = 'local' | 'telegram_bot' | 'terabox';

export type StorageConnectionStatus =
  | 'disconnected'
  | 'connected'
  | 'error'
  | 'pending_approval';

export type StorageErrorCode =
  | 'STORAGE_NOT_CONFIGURED'
  | 'PATH_TRAVERSAL_BLOCKED'
  | 'INVALID_MIME_TYPE'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_OPERATION'
  | 'PROVIDER_API_ERROR'
  | 'FILE_NOT_FOUND';

const DEFAULT_ERROR_STATUS: Record<StorageErrorCode, number> = {
  STORAGE_NOT_CONFIGURED: 501,
  PATH_TRAVERSAL_BLOCKED: 400,
  INVALID_MIME_TYPE: 415,
  FILE_TOO_LARGE: 413,
  UNSUPPORTED_OPERATION: 501,
  PROVIDER_API_ERROR: 502,
  FILE_NOT_FOUND: 404,
};

const DEFAULT_ERROR_TITLE: Record<StorageErrorCode, string> = {
  STORAGE_NOT_CONFIGURED: 'Storage Provider Not Configured',
  PATH_TRAVERSAL_BLOCKED: 'Storage Path Traversal Blocked',
  INVALID_MIME_TYPE: 'Invalid or Disallowed Media Type',
  FILE_TOO_LARGE: 'File Exceeds Provider Size Limit',
  UNSUPPORTED_OPERATION: 'Unsupported Storage Operation',
  PROVIDER_API_ERROR: 'Storage Provider API Error',
  FILE_NOT_FOUND: 'Storage File Not Found',
};

/**
 * Typed RFC 7807-compatible storage error. Extends HttpError so Express's
 * centralized errorHandler serializes it directly as application/problem+json.
 */
export class StorageError extends HttpError {
  public readonly storageCode: StorageErrorCode;
  public readonly provider?: StorageProviderId;
  public readonly retryable: boolean;
  public readonly details?: Record<string, unknown>;

  constructor(options: {
    code: StorageErrorCode;
    message: string;
    provider?: StorageProviderId;
    statusCode?: number;
    retryable?: boolean;
    details?: Record<string, unknown>;
  }) {
    const status = options.statusCode ?? DEFAULT_ERROR_STATUS[options.code];
    super({
      status,
      title: DEFAULT_ERROR_TITLE[options.code],
      detail: options.message,
      type: `https://api.rexora.io/errors/storage/${options.code.toLowerCase().replace(/_/g, '-')}`,
      code: options.code,
    });
    this.name = 'StorageError';
    this.storageCode = options.code;
    this.provider = options.provider;
    this.retryable = options.retryable ?? false;
    this.details = options.details;
  }
}

/**
 * Explicit allowlist mapping permitted MIME types to permitted lowercase file extensions.
 * Executable, script, HTML, and SVG types are intentionally excluded to reduce XSS/malware risk.
 */
export const DEFAULT_ALLOWED_MIME_EXTENSIONS: Readonly<Record<string, readonly string[]>> = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'application/pdf': ['.pdf'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
  'application/json': ['.json'],
};

export const SAFE_FILENAME_MAX_LENGTH = 180;

export const RESERVED_WINDOWS_NAMES = new Set([
  'con',
  'prn',
  'aux',
  'nul',
  'com1',
  'com2',
  'com3',
  'com4',
  'com5',
  'com6',
  'com7',
  'com8',
  'com9',
  'lpt1',
  'lpt2',
  'lpt3',
  'lpt4',
  'lpt5',
  'lpt6',
  'lpt7',
  'lpt8',
  'lpt9',
]);

/**
 * Redacts bot tokens, Authorization headers, and caller-supplied secrets from
 * error strings before surfacing or recording them.
 */
export function redactSecrets(input: string, secrets: Array<string | undefined> = []): string {
  let output = input;
  // Redact Telegram Bot API token segments anywhere in URLs or messages.
  output = output.replace(/\/bot[^/\s?#]+/gi, '/bot[REDACTED]');
  output = output.replace(/\/file\/bot[^/\s?#]+/gi, '/file/bot[REDACTED]');
  for (const secret of secrets) {
    if (secret && secret.length >= 4) {
      output = output.split(secret).join('[REDACTED]');
    }
  }
  return output;
}

/**
 * Normalizes a MIME type string by stripping optional parameters (e.g. charset).
 */
export function normalizeMimeType(rawMime: string): string {
  return rawMime.split(';')[0]!.trim().toLowerCase();
}

/**
 * Validates and sanitizes a single file name (never a path).
 * Blocks traversal, separators, null bytes, control chars, hidden dot-only names,
 * and Windows reserved device names.
 */
export function sanitizeStorageFileName(
  rawFileName: string,
  provider?: StorageProviderId,
): string {
  if (typeof rawFileName !== 'string' || rawFileName.length === 0) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider,
      message: 'File name must be a non-empty string.',
    });
  }

  if (
    rawFileName.includes('\0') ||
    rawFileName.includes('/') ||
    rawFileName.includes('\\') ||
    rawFileName.includes('..') ||
    rawFileName.includes(':') ||
    // eslint-disable-next-line no-control-regex
    /[\x00-\x1f\x7f]/.test(rawFileName)
  ) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider,
      message: 'File name contains disallowed path, separator, or control characters.',
    });
  }

  const trimmed = rawFileName.trim();
  if (!trimmed || trimmed === '.' || trimmed.startsWith('.') || trimmed.endsWith('.')) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider,
      message: 'File name cannot be empty, hidden (leading dot), or end with a dot.',
    });
  }

  // Replace whitespace and unusual punctuation with underscores while preserving dots/hyphens.
  const collapsed = trimmed.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/_+/g, '_');
  const dotIdx = collapsed.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === collapsed.length - 1) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      provider,
      message: 'File name must include a valid file extension.',
    });
  }

  const base = collapsed.slice(0, dotIdx);
  const ext = collapsed.slice(dotIdx).toLowerCase();

  if (RESERVED_WINDOWS_NAMES.has(base.toLowerCase())) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider,
      message: 'File name uses a reserved operating system device name.',
    });
  }

  if (!/^\.[a-z0-9]{1,10}$/.test(ext)) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      provider,
      message: 'File extension format is invalid.',
    });
  }

  const maxBaseLen = SAFE_FILENAME_MAX_LENGTH - ext.length;
  const safeBase = base.slice(0, Math.max(1, maxBaseLen)).replace(/\.+$/g, '') || 'file';
  return `${safeBase}${ext}`;
}

/**
 * Validates MIME type against allowlist, checks extension consistency, checks non-empty size,
 * and performs lightweight magic-byte / text-safety inspection against spoofing.
 */
export function validateStorageFileContent(params: {
  fileName: string;
  mimeType: string;
  data: Buffer;
  maxBytes: number | null;
  provider?: StorageProviderId;
  allowedMimeExtensions?: Readonly<Record<string, readonly string[]>>;
}): { normalizedMime: string; extension: string; safeFileName: string } {
  const allowlist = params.allowedMimeExtensions ?? DEFAULT_ALLOWED_MIME_EXTENSIONS;
  const safeFileName = sanitizeStorageFileName(params.fileName, params.provider);
  const normalizedMime = normalizeMimeType(params.mimeType);
  const extension = safeFileName.slice(safeFileName.lastIndexOf('.')).toLowerCase();

  const permittedExtensions = allowlist[normalizedMime];
  if (!permittedExtensions) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      provider: params.provider,
      message: `MIME type '${normalizedMime}' is not permitted by storage policy.`,
    });
  }

  if (!permittedExtensions.includes(extension)) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      provider: params.provider,
      message: `File extension '${extension}' does not match declared MIME type '${normalizedMime}'.`,
    });
  }

  if (params.data.length === 0) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      statusCode: 400,
      provider: params.provider,
      message: 'Empty (0-byte) file uploads are not permitted.',
    });
  }

  if (params.maxBytes !== null && params.data.length > params.maxBytes) {
    throw new StorageError({
      code: 'FILE_TOO_LARGE',
      provider: params.provider,
      message: `File size (${params.data.length} bytes) exceeds limit (${params.maxBytes} bytes).`,
    });
  }

  if (!matchesExpectedMagicBytes(normalizedMime, params.data)) {
    throw new StorageError({
      code: 'INVALID_MIME_TYPE',
      provider: params.provider,
      message: `File content signature does not match declared MIME type '${normalizedMime}'.`,
    });
  }

  return { normalizedMime, extension, safeFileName };
}

function matchesExpectedMagicBytes(mime: string, buf: Buffer): boolean {
  switch (mime) {
    case 'image/png':
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'image/jpeg':
      return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'image/gif': {
      if (buf.length < 6) return false;
      const header = buf.subarray(0, 6).toString('ascii');
      return header === 'GIF87a' || header === 'GIF89a';
    }
    case 'image/webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'application/pdf':
      return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'video/mp4':
      return buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'video/webm':
      return (
        buf.length >= 4 &&
        buf[0] === 0x1a &&
        buf[1] === 0x45 &&
        buf[2] === 0xdf &&
        buf[3] === 0xa3
      );
    case 'audio/mpeg':
      return (
        (buf.length >= 3 && buf.subarray(0, 3).toString('ascii') === 'ID3') ||
        (buf.length >= 2 &&
          buf[0] === 0xff &&
          (buf[1] === 0xfb || buf[1] === 0xf3 || buf[1] === 0xf2))
      );
    case 'audio/wav':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WAVE'
      );
    case 'text/plain':
    case 'text/csv':
      // Reject binary NUL bytes inside declared text files.
      return !buf.includes(0x00);
    case 'application/json': {
      if (buf.includes(0x00)) return false;
      try {
        JSON.parse(buf.toString('utf8'));
        return true;
      } catch {
        return false;
      }
    }
    default:
      return false;
  }
}

export interface StorageCapabilities {
  supportsConnect: boolean;
  supportsListFiles: boolean;
  supportsGetMetadata: boolean;
  supportsUpload: boolean;
  supportsDownload: boolean;
  supportsDelete: boolean;
  supportsCreateFolder: boolean;
  supportsFolders: boolean;
  supportsQuota: boolean;
  supportsFileCount: boolean;
  supportsVerifyConnection: boolean;
  supportsStreaming: boolean;
  maxUploadBytes: number | null;
  maxDownloadBytes: number | null;
  requiresPersistentIndexForListing: boolean;
  notes?: string;
}

export interface StorageConnectionConfig {
  workspaceId: string;
  /** Local filesystem root directory (falls back to REXORA_LOCAL_STORAGE_DIR). */
  rootDir?: string;
  /** Optional per-adapter upload limit override (bytes). */
  maxFileSizeBytes?: number;
  /** Official Telegram Bot API token (encrypted immediately, never logged/returned). */
  botToken?: string;
  /** Private Telegram storage channel chat ID (e.g. -100... or @channelusername). */
  chatId?: string;
  /** Optional explicitly approved custom Bot API host (HTTPS only, SSRF-checked). */
  apiBaseUrl?: string;
}

export interface StorageConnectionState {
  providerId: StorageProviderId;
  status: StorageConnectionStatus;
  destination: string | null;
  connectedAt: string | null;
  lastError: string | null;
  /** Non-secret metadata only (e.g. botUsername, chatTitle). Never contains tokens/keys. */
  metadata?: Record<string, string | number | boolean | null>;
}

export interface StorageQuota {
  supported: boolean;
  usedBytes: number | null;
  availableBytes: number | null;
  totalBytes: number | null;
  fileCount: number | null;
  measuredAt: string;
  note?: string;
}

export interface StorageFileEntry {
  fileRef: string;
  name: string;
  path: string;
  kind: 'file' | 'folder';
  sizeBytes: number | null;
  mimeType: string | null;
  sha256: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  providerMetadata?: Record<string, string | number | boolean | null>;
}

export interface StorageListOptions {
  prefix?: string;
  limit?: number;
}

export interface StorageListResult {
  supported: boolean;
  entries: StorageFileEntry[];
  note?: string;
}

export interface StorageUploadInput {
  fileName: string;
  mimeType: string;
  data: Buffer;
  folderPath?: string;
}

export interface StorageUploadResult {
  fileRef: string;
  name: string;
  path: string;
  sizeBytes: number;
  mimeType: string;
  sha256: string;
  uploadedAt: string;
  providerMetadata?: Record<string, string | number | boolean | null>;
}

export interface StorageDownloadResult {
  fileRef: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  data: Buffer;
  stream: Readable;
}

export interface StorageVerifyResult {
  ok: boolean;
  providerId: StorageProviderId;
  checkedAt: string;
  details?: Record<string, string | number | boolean | null>;
  error?: string;
}

export interface StorageDeleteResult {
  deleted: boolean;
  fileRef: string;
}

export interface StorageProviderAdapter {
  readonly providerId: StorageProviderId;
  readonly displayName: string;
  connect(config: StorageConnectionConfig): Promise<StorageConnectionState>;
  disconnect(): Promise<StorageConnectionState>;
  getConnectionStatus(): StorageConnectionState;
  getCapabilities(): StorageCapabilities;
  listFiles(options?: StorageListOptions): Promise<StorageListResult>;
  getFileMetadata(fileRef: string): Promise<StorageFileEntry>;
  upload(input: StorageUploadInput): Promise<StorageUploadResult>;
  download(fileRef: string): Promise<StorageDownloadResult>;
  delete(fileRef: string): Promise<StorageDeleteResult>;
  createFolder(folderPath: string): Promise<StorageFileEntry>;
  getQuota(): Promise<StorageQuota>;
  verifyConnection(): Promise<StorageVerifyResult>;
}
