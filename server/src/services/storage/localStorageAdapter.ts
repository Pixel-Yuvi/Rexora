import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import {
  DEFAULT_ALLOWED_MIME_EXTENSIONS,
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

const DEFAULT_MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MiB
const TEMP_FILE_PREFIX = '.rexora-tmp-';
const WORKSPACE_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/;

function extensionToMimeType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  for (const [mime, exts] of Object.entries(DEFAULT_ALLOWED_MIME_EXTENSIONS)) {
    if (exts.includes(ext)) return mime;
  }
  return 'application/octet-stream';
}

function isOutsideRoot(rootReal: string, targetPath: string): boolean {
  const rel = path.relative(rootReal, targetPath);
  return rel.startsWith('..') || path.isAbsolute(rel);
}

function validateWorkspaceId(workspaceId: string): string {
  if (!workspaceId || !WORKSPACE_ID_PATTERN.test(workspaceId)) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Workspace identifier contains disallowed characters for local storage scoping.',
    });
  }
  return workspaceId;
}

function parseRelativeSegments(rawPath: string, allowEmpty: boolean): string[] {
  if (typeof rawPath !== 'string') {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Storage path must be a string.',
    });
  }

  if (
    rawPath.includes('\0') ||
    // eslint-disable-next-line no-control-regex
    /[\x00-\x1f\x7f]/.test(rawPath)
  ) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Storage path contains null or control characters.',
    });
  }

  // Block absolute POSIX paths, Windows drive letters, and UNC prefixes.
  if (
    rawPath.startsWith('/') ||
    rawPath.startsWith('\\') ||
    /^[a-zA-Z]:/.test(rawPath)
  ) {
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Absolute paths are not permitted inside managed local storage.',
    });
  }

  const trimmed = rawPath.trim();
  if (!trimmed) {
    if (allowEmpty) return [];
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Storage path cannot be empty.',
    });
  }

  // Split on both POSIX and Windows separators so Windows traversal inputs are caught uniformly.
  const parts = trimmed.split(/[\\/]+/).filter((part) => part.length > 0);
  if (parts.length === 0) {
    if (allowEmpty) return [];
    throw new StorageError({
      code: 'PATH_TRAVERSAL_BLOCKED',
      provider: 'local',
      message: 'Storage path cannot be empty.',
    });
  }

  for (const segment of parts) {
    if (segment === '.' || segment === '..' || segment.includes(':')) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Directory traversal or alternate data stream segments are blocked.',
      });
    }
    if (segment.startsWith(TEMP_FILE_PREFIX)) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Internal temporary file names cannot be accessed directly.',
      });
    }
  }

  return parts;
}

async function computeFileSha256Stream(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

async function tryGetFilesystemSpace(
  targetDir: string,
): Promise<{ availableBytes: number | null; totalBytes: number | null }> {
  const fsPromises = fs.promises as typeof fs.promises & {
    statfs?: (p: string) => Promise<{ bavail: number | bigint; blocks: number | bigint; bsize: number | bigint }>;
  };
  if (typeof fsPromises.statfs !== 'function') {
    return { availableBytes: null, totalBytes: null };
  }
  try {
    const stats = await fsPromises.statfs(targetDir);
    const availableBytes = Number(stats.bavail) * Number(stats.bsize);
    const totalBytes = Number(stats.blocks) * Number(stats.bsize);
    return {
      availableBytes: Number.isFinite(availableBytes) ? availableBytes : null,
      totalBytes: Number.isFinite(totalBytes) ? totalBytes : null,
    };
  } catch {
    return { availableBytes: null, totalBytes: null };
  }
}

export interface LocalStorageAdapterOptions {
  defaultRootDir?: string;
  maxFileSizeBytes?: number;
}

/**
 * Self-hosted local filesystem storage adapter with strict workspace isolation,
 * canonical containment checks, symlink blocking, MIME/extension/magic-byte validation,
 * SHA-256 digests, and atomic temp-file-plus-rename writes.
 */
export class LocalStorageAdapter implements StorageProviderAdapter {
  public readonly providerId = 'local' as const;
  public readonly displayName = 'Local Self-Hosted Filesystem';

  private baseRootReal: string | null = null;
  private workspaceRootReal: string | null = null;
  private workspaceId: string | null = null;
  private maxFileSizeBytes: number;
  private defaultRootDir?: string;
  private state: StorageConnectionState = {
    providerId: 'local',
    status: 'disconnected',
    destination: null,
    connectedAt: null,
    lastError: null,
  };

  constructor(options: LocalStorageAdapterOptions = {}) {
    this.defaultRootDir = options.defaultRootDir;
    this.maxFileSizeBytes = options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_BYTES;
  }

  public getCapabilities(): StorageCapabilities {
    return {
      supportsConnect: true,
      supportsListFiles: true,
      supportsGetMetadata: true,
      supportsUpload: true,
      supportsDownload: true,
      supportsDelete: true,
      supportsCreateFolder: true,
      supportsFolders: true,
      supportsQuota: true,
      supportsFileCount: true,
      supportsVerifyConnection: true,
      supportsStreaming: true,
      maxUploadBytes: this.maxFileSizeBytes,
      maxDownloadBytes: this.maxFileSizeBytes,
      requiresPersistentIndexForListing: false,
      notes:
        'Workspace-scoped directory under REXORA_LOCAL_STORAGE_DIR. Symlinks inside the storage root are rejected. Available disk bytes come from fs.statfs when supported by the host OS.',
    };
  }

  public getConnectionStatus(): StorageConnectionState {
    return {
      ...this.state,
      ...(this.state.metadata ? { metadata: { ...this.state.metadata } } : {}),
    };
  }

  public async connect(config: StorageConnectionConfig): Promise<StorageConnectionState> {
    const wsId = validateWorkspaceId(config.workspaceId);
    const configuredRoot =
      config.rootDir || this.defaultRootDir || process.env.REXORA_LOCAL_STORAGE_DIR;

    if (!configuredRoot || !configuredRoot.trim()) {
      const err = new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        provider: 'local',
        statusCode: 400,
        message:
          'Local storage root directory is not configured. Provide rootDir or set REXORA_LOCAL_STORAGE_DIR.',
      });
      this.state = {
        providerId: 'local',
        status: 'error',
        destination: null,
        connectedAt: null,
        lastError: err.message,
      };
      throw err;
    }

    if (configuredRoot.includes('\0')) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Configured local storage root contains null bytes.',
      });
    }

    if (typeof config.maxFileSizeBytes === 'number' && config.maxFileSizeBytes > 0) {
      this.maxFileSizeBytes = config.maxFileSizeBytes;
    }

    const resolvedBase = path.resolve(configuredRoot.trim());
    await fs.promises.mkdir(resolvedBase, { recursive: true, mode: 0o700 });
    const baseStat = await fs.promises.lstat(resolvedBase);
    if (baseStat.isSymbolicLink() || !baseStat.isDirectory()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Local storage root directory must be a real directory, not a symlink.',
      });
    }

    const baseReal = await fs.promises.realpath(resolvedBase);
    const workspaceDir = path.resolve(baseReal, wsId);
    if (isOutsideRoot(baseReal, workspaceDir)) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Workspace storage path escapes configured root directory.',
      });
    }

    // Ensure workspace subdir is not a symlink pointing outside baseReal.
    const existingWsStat = await this.safeLstat(workspaceDir);
    if (existingWsStat?.isSymbolicLink()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Workspace storage directory cannot be a symbolic link.',
      });
    }

    await fs.promises.mkdir(workspaceDir, { recursive: false, mode: 0o700 }).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== 'EEXIST') throw err;
    });

    const wsReal = await fs.promises.realpath(workspaceDir);
    if (isOutsideRoot(baseReal, wsReal)) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Resolved workspace directory escapes the storage root.',
      });
    }

    this.baseRootReal = baseReal;
    this.workspaceRootReal = wsReal;
    this.workspaceId = wsId;
    this.state = {
      providerId: 'local',
      status: 'connected',
      destination: `local://${wsId}`,
      connectedAt: new Date().toISOString(),
      lastError: null,
      metadata: {
        workspaceScoped: true,
        maxFileSizeBytes: this.maxFileSizeBytes,
      },
    };
    return this.getConnectionStatus();
  }

  public async disconnect(): Promise<StorageConnectionState> {
    this.baseRootReal = null;
    this.workspaceRootReal = null;
    this.workspaceId = null;
    this.state = {
      providerId: 'local',
      status: 'disconnected',
      destination: null,
      connectedAt: null,
      lastError: null,
    };
    return this.getConnectionStatus();
  }

  private requireWorkspaceRoot(): string {
    if (!this.workspaceRootReal || !this.baseRootReal || this.state.status !== 'connected') {
      throw new StorageError({
        code: 'STORAGE_NOT_CONFIGURED',
        provider: 'local',
        message: 'Local storage adapter is not connected. Call connect() first.',
      });
    }
    return this.workspaceRootReal;
  }

  private async safeLstat(targetPath: string): Promise<fs.Stats | null> {
    try {
      return await fs.promises.lstat(targetPath);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === 'ENOENT') return null;
      throw err;
    }
  }

  /**
   * Resolves a relative path inside the workspace root, strictly blocking lexical traversal,
   * sibling prefix escapes, absolute paths, and any symlink along the path.
   */
  private async resolveContainedPath(
    relativePath: string,
    options: { allowEmpty?: boolean; checkAllSegments?: boolean } = {},
  ): Promise<{ absolutePath: string; normalizedRelative: string; segments: string[] }> {
    const rootReal = this.requireWorkspaceRoot();
    const segments = parseRelativeSegments(relativePath, options.allowEmpty ?? false);
    const candidate = path.resolve(rootReal, ...segments);

    if (isOutsideRoot(rootReal, candidate)) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Resolved path escapes the workspace storage root.',
      });
    }

    if (options.checkAllSegments !== false) {
      let current = rootReal;
      for (const seg of segments) {
        current = path.join(current, seg);
        const st = await this.safeLstat(current);
        if (!st) break;
        if (st.isSymbolicLink()) {
          throw new StorageError({
            code: 'PATH_TRAVERSAL_BLOCKED',
            provider: 'local',
            message: 'Symbolic links are blocked inside managed local storage.',
          });
        }
        const real = await fs.promises.realpath(current);
        if (isOutsideRoot(rootReal, real)) {
          throw new StorageError({
            code: 'PATH_TRAVERSAL_BLOCKED',
            provider: 'local',
            message: 'Resolved real path escapes the workspace storage root.',
          });
        }
      }
    }

    return {
      absolutePath: candidate,
      normalizedRelative: segments.join('/'),
      segments,
    };
  }

  private async ensureFolderSegments(segments: string[]): Promise<string> {
    const rootReal = this.requireWorkspaceRoot();
    let current = rootReal;
    for (const seg of segments) {
      current = path.join(current, seg);
      if (isOutsideRoot(rootReal, current)) {
        throw new StorageError({
          code: 'PATH_TRAVERSAL_BLOCKED',
          provider: 'local',
          message: 'Folder path escapes the workspace storage root.',
        });
      }
      const existing = await this.safeLstat(current);
      if (existing) {
        if (existing.isSymbolicLink()) {
          throw new StorageError({
            code: 'PATH_TRAVERSAL_BLOCKED',
            provider: 'local',
            message: 'Cannot traverse symbolic link while creating folder.',
          });
        }
        if (!existing.isDirectory()) {
          throw new StorageError({
            code: 'PROVIDER_API_ERROR',
            statusCode: 409,
            provider: 'local',
            message: `Path segment '${seg}' already exists and is not a directory.`,
          });
        }
      } else {
        await fs.promises.mkdir(current, { mode: 0o700 });
      }
      const real = await fs.promises.realpath(current);
      if (isOutsideRoot(rootReal, real)) {
        throw new StorageError({
          code: 'PATH_TRAVERSAL_BLOCKED',
          provider: 'local',
          message: 'Created folder escapes the workspace storage root.',
        });
      }
    }
    return current;
  }

  public async createFolder(folderPath: string): Promise<StorageFileEntry> {
    const { normalizedRelative, segments } = await this.resolveContainedPath(folderPath, {
      allowEmpty: false,
    });
    const absPath = await this.ensureFolderSegments(segments);
    const stat = await fs.promises.lstat(absPath);
    return {
      fileRef: normalizedRelative,
      name: segments[segments.length - 1]!,
      path: normalizedRelative,
      kind: 'folder',
      sizeBytes: null,
      mimeType: null,
      sha256: null,
      createdAt: stat.birthtime.toISOString(),
      updatedAt: stat.mtime.toISOString(),
    };
  }

  public async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    const { normalizedMime, safeFileName } = validateStorageFileContent({
      fileName: input.fileName,
      mimeType: input.mimeType,
      data: input.data,
      maxBytes: this.maxFileSizeBytes,
      provider: 'local',
    });

    const folderSegments = input.folderPath
      ? parseRelativeSegments(input.folderPath, true)
      : [];
    const targetDir = await this.ensureFolderSegments(folderSegments);
    const relativePath = [...folderSegments, safeFileName].join('/');
    const { absolutePath: targetPath } = await this.resolveContainedPath(relativePath, {
      allowEmpty: false,
    });

    const existingTarget = await this.safeLstat(targetPath);
    if (existingTarget?.isSymbolicLink()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Refusing to overwrite a symbolic link.',
      });
    }
    if (existingTarget?.isDirectory()) {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        statusCode: 409,
        provider: 'local',
        message: 'A directory already exists at the target file path.',
      });
    }

    const sha256 = crypto.createHash('sha256').update(input.data).digest('hex');
    const tempFileName = `${TEMP_FILE_PREFIX}${crypto.randomBytes(12).toString('hex')}`;
    const tempPath = path.join(targetDir, tempFileName);

    const rootReal = this.requireWorkspaceRoot();
    if (isOutsideRoot(rootReal, tempPath)) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Temporary upload path escapes the workspace storage root.',
      });
    }

    const noFollow = (fs.constants as { O_NOFOLLOW?: number }).O_NOFOLLOW ?? 0;
    const flags = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | noFollow;

    let handle: fs.promises.FileHandle | null = null;
    try {
      handle = await fs.promises.open(tempPath, flags, 0o600);
      await handle.writeFile(input.data);
      await handle.sync();
      await handle.close();
      handle = null;

      await fs.promises.rename(tempPath, targetPath);
    } catch (err) {
      if (handle) {
        await handle.close().catch(() => undefined);
      }
      await fs.promises.unlink(tempPath).catch(() => undefined);
      if (err instanceof StorageError) throw err;
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        statusCode: 500,
        provider: 'local',
        message: 'Failed to atomically write file to local storage.',
      });
    }

    return {
      fileRef: relativePath,
      name: safeFileName,
      path: relativePath,
      sizeBytes: input.data.length,
      mimeType: normalizedMime,
      sha256,
      uploadedAt: new Date().toISOString(),
    };
  }

  public async listFiles(options: StorageListOptions = {}): Promise<StorageListResult> {
    const { absolutePath: startDir, normalizedRelative: startRel } =
      await this.resolveContainedPath(options.prefix ?? '', { allowEmpty: true });

    const st = await this.safeLstat(startDir);
    if (!st) {
      throw new StorageError({
        code: 'FILE_NOT_FOUND',
        provider: 'local',
        message: `Storage directory '${startRel || '/'}' was not found.`,
      });
    }
    if (!st.isDirectory()) {
      throw new StorageError({
        code: 'PROVIDER_API_ERROR',
        statusCode: 400,
        provider: 'local',
        message: 'List prefix must point to a directory.',
      });
    }

    const entries: StorageFileEntry[] = [];
    const dirents = await fs.promises.readdir(startDir, { withFileTypes: true });
    const limit = options.limit && options.limit > 0 ? Math.min(options.limit, 1000) : 500;

    for (const dirent of dirents) {
      if (entries.length >= limit) break;
      if (dirent.name.startsWith(TEMP_FILE_PREFIX)) continue;
      // Never follow or expose symlinks.
      if (dirent.isSymbolicLink()) continue;

      const rel = startRel ? `${startRel}/${dirent.name}` : dirent.name;
      const abs = path.join(startDir, dirent.name);
      const itemStat = await this.safeLstat(abs);
      if (!itemStat || itemStat.isSymbolicLink()) continue;

      entries.push({
        fileRef: rel,
        name: dirent.name,
        path: rel,
        kind: itemStat.isDirectory() ? 'folder' : 'file',
        sizeBytes: itemStat.isFile() ? itemStat.size : null,
        mimeType: itemStat.isFile() ? extensionToMimeType(dirent.name) : null,
        sha256: null,
        createdAt: itemStat.birthtime.toISOString(),
        updatedAt: itemStat.mtime.toISOString(),
      });
    }

    entries.sort((a, b) => a.path.localeCompare(b.path));
    return {
      supported: true,
      entries,
    };
  }

  public async getFileMetadata(fileRef: string): Promise<StorageFileEntry> {
    const { absolutePath, normalizedRelative, segments } = await this.resolveContainedPath(fileRef, {
      allowEmpty: false,
    });

    const stat = await this.safeLstat(absolutePath);
    if (!stat) {
      throw new StorageError({
        code: 'FILE_NOT_FOUND',
        provider: 'local',
        message: `File '${normalizedRelative}' was not found.`,
      });
    }
    if (stat.isSymbolicLink()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Symbolic links are blocked inside managed local storage.',
      });
    }

    const name = segments[segments.length - 1]!;
    const isFile = stat.isFile();
    const sha256 = isFile ? await computeFileSha256Stream(absolutePath) : null;

    return {
      fileRef: normalizedRelative,
      name,
      path: normalizedRelative,
      kind: isFile ? 'file' : 'folder',
      sizeBytes: isFile ? stat.size : null,
      mimeType: isFile ? extensionToMimeType(name) : null,
      sha256,
      createdAt: stat.birthtime.toISOString(),
      updatedAt: stat.mtime.toISOString(),
    };
  }

  public async download(fileRef: string): Promise<StorageDownloadResult> {
    const { absolutePath, normalizedRelative, segments } = await this.resolveContainedPath(fileRef, {
      allowEmpty: false,
    });

    const stat = await this.safeLstat(absolutePath);
    if (!stat || !stat.isFile()) {
      throw new StorageError({
        code: 'FILE_NOT_FOUND',
        provider: 'local',
        message: `File '${normalizedRelative}' was not found.`,
      });
    }
    if (stat.isSymbolicLink()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Symbolic links are blocked inside managed local storage.',
      });
    }
    if (stat.size > this.maxFileSizeBytes) {
      throw new StorageError({
        code: 'FILE_TOO_LARGE',
        provider: 'local',
        message: `File size (${stat.size} bytes) exceeds download limit (${this.maxFileSizeBytes} bytes).`,
      });
    }

    const noFollow = (fs.constants as { O_NOFOLLOW?: number }).O_NOFOLLOW ?? 0;
    const handle = await fs.promises.open(absolutePath, fs.constants.O_RDONLY | noFollow);
    let data: Buffer;
    try {
      data = await handle.readFile();
    } finally {
      await handle.close();
    }

    const fileName = segments[segments.length - 1]!;
    const sha256 = crypto.createHash('sha256').update(data).digest('hex');

    return {
      fileRef: normalizedRelative,
      fileName,
      mimeType: extensionToMimeType(fileName),
      sizeBytes: data.length,
      sha256,
      data,
      stream: Readable.from(data),
    };
  }

  public async delete(fileRef: string): Promise<StorageDeleteResult> {
    const { absolutePath, normalizedRelative } = await this.resolveContainedPath(fileRef, {
      allowEmpty: false,
    });

    const stat = await this.safeLstat(absolutePath);
    if (!stat) {
      throw new StorageError({
        code: 'FILE_NOT_FOUND',
        provider: 'local',
        message: `File or folder '${normalizedRelative}' was not found.`,
      });
    }
    if (stat.isSymbolicLink()) {
      throw new StorageError({
        code: 'PATH_TRAVERSAL_BLOCKED',
        provider: 'local',
        message: 'Refusing to delete a symbolic link inside managed local storage.',
      });
    }

    if (stat.isDirectory()) {
      try {
        await fs.promises.rmdir(absolutePath);
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === 'ENOTEMPTY') {
          throw new StorageError({
            code: 'PROVIDER_API_ERROR',
            statusCode: 409,
            provider: 'local',
            message: 'Directory is not empty. Delete its contents first.',
          });
        }
        throw err;
      }
    } else {
      await fs.promises.unlink(absolutePath);
    }

    return {
      deleted: true,
      fileRef: normalizedRelative,
    };
  }

  public async getQuota(): Promise<StorageQuota> {
    const rootReal = this.requireWorkspaceRoot();
    let usedBytes = 0;
    let fileCount = 0;

    const walk = async (dir: string): Promise<void> => {
      const dirents = await fs.promises.readdir(dir, { withFileTypes: true });
      for (const dirent of dirents) {
        if (dirent.name.startsWith(TEMP_FILE_PREFIX)) continue;
        if (dirent.isSymbolicLink()) continue;
        const full = path.join(dir, dirent.name);
        if (isOutsideRoot(rootReal, full)) continue;
        const st = await this.safeLstat(full);
        if (!st || st.isSymbolicLink()) continue;
        if (st.isDirectory()) {
          await walk(full);
        } else if (st.isFile()) {
          usedBytes += st.size;
          fileCount += 1;
        }
      }
    };

    await walk(rootReal);
    const space = await tryGetFilesystemSpace(rootReal);

    return {
      supported: true,
      usedBytes,
      availableBytes: space.availableBytes,
      totalBytes: space.totalBytes,
      fileCount,
      measuredAt: new Date().toISOString(),
      note:
        space.availableBytes === null
          ? 'Workspace used bytes measured directly; host OS did not report available disk bytes via fs.statfs.'
          : 'Workspace used bytes measured directly; available/total bytes reported by host filesystem via fs.statfs.',
    };
  }

  public async verifyConnection(): Promise<StorageVerifyResult> {
    const checkedAt = new Date().toISOString();
    let rootReal: string;
    try {
      rootReal = this.requireWorkspaceRoot();
    } catch (err) {
      return {
        ok: false,
        providerId: 'local',
        checkedAt,
        error: err instanceof Error ? err.message : 'Local storage is not connected.',
      };
    }

    const probeName = `${TEMP_FILE_PREFIX}probe-${crypto.randomBytes(8).toString('hex')}`;
    const probePath = path.join(rootReal, probeName);
    const noFollow = (fs.constants as { O_NOFOLLOW?: number }).O_NOFOLLOW ?? 0;

    try {
      const rootStat = await fs.promises.lstat(rootReal);
      if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
        return {
          ok: false,
          providerId: 'local',
          checkedAt,
          error: 'Workspace storage root is missing or is a symbolic link.',
        };
      }

      const handle = await fs.promises.open(
        probePath,
        fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | noFollow,
        0o600,
      );
      try {
        await handle.writeFile(Buffer.from('rexora-storage-probe'));
      } finally {
        await handle.close();
      }
      await fs.promises.unlink(probePath);

      return {
        ok: true,
        providerId: 'local',
        checkedAt,
        details: {
          workspaceId: this.workspaceId ?? null,
          writable: true,
        },
      };
    } catch {
      await fs.promises.unlink(probePath).catch(() => undefined);
      return {
        ok: false,
        providerId: 'local',
        checkedAt,
        error: 'Local storage write/delete verification probe failed.',
      };
    }
  }
}
