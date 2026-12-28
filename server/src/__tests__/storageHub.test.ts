import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import request from 'supertest';
import {
  LocalStorageAdapter,
  StorageError,
  StorageHub,
  TELEGRAM_BOT_MAX_DOWNLOAD_BYTES,
  TELEGRAM_BOT_MAX_UPLOAD_BYTES,
  TELEGRAM_OFFICIAL_API_BASE,
  TelegramBotAdapter,
  TelegramFileIndex,
  TelegramIndexedFile,
  TERABOX_INTEGRATIONS_URL,
  TERABOX_TERMS_URL,
  TeraboxAdapter,
} from '../services/storage/index.js';
import { createStorageRoutes } from '../routes/storageRoutes.js';
import { errorHandler } from '../middlewares/errorHandler.js';
import { workspaceService } from '../services/workspaceService.js';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Valid minimal file magic-byte payloads.
const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const TEXT_BYTES = Buffer.from('Hello from Rexora storage hub!', 'utf8');

const FAKE_BOT_TOKEN = '123456789:TEST_ONLY_FAKE_BOT_TOKEN_do_not_use_in_prod';
const FAKE_CHAT_ID = '-1001234567890';

class InMemoryTelegramIndex implements TelegramFileIndex {
  private readonly items = new Map<string, TelegramIndexedFile>();
  async list(): Promise<TelegramIndexedFile[]> {
    return Array.from(this.items.values());
  }
  async get(fileRef: string): Promise<TelegramIndexedFile | null> {
    return this.items.get(fileRef) ?? null;
  }
  async upsert(entry: TelegramIndexedFile): Promise<void> {
    this.items.set(entry.fileRef, entry);
  }
  async remove(fileRef: string): Promise<void> {
    this.items.delete(fileRef);
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Rexora Storage Hub & Provider Adapters', () => {
  describe('1. LocalStorageAdapter (real temp dir)', () => {
    let tempRoot: string;
    let outsideDir: string;
    let adapter: LocalStorageAdapter;
    const workspaceId = 'ws-storage-test-1';

    beforeEach(async () => {
      tempRoot = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'rexora-storage-'));
      outsideDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'rexora-outside-'));
      await fs.promises.writeFile(path.join(outsideDir, 'secret.txt'), 'TOP_SECRET');
      adapter = new LocalStorageAdapter({ maxFileSizeBytes: 1024 * 1024 });
      await adapter.connect({ workspaceId, rootDir: tempRoot });
    });

    afterEach(async () => {
      await fs.promises.rm(tempRoot, { recursive: true, force: true });
      await fs.promises.rm(outsideDir, { recursive: true, force: true });
    });

    it('fails explicitly when rootDir and REXORA_LOCAL_STORAGE_DIR are missing', async () => {
      const prev = process.env.REXORA_LOCAL_STORAGE_DIR;
      delete process.env.REXORA_LOCAL_STORAGE_DIR;
      const unconfigured = new LocalStorageAdapter();

      try {
        await expect(unconfigured.connect({ workspaceId: 'ws-no-root' })).rejects.toMatchObject({
          code: 'STORAGE_NOT_CONFIGURED',
          status: 400,
        });
      } finally {
        if (prev !== undefined) process.env.REXORA_LOCAL_STORAGE_DIR = prev;
      }
    });

    it('verifies write/read/delete probe without leaving stray temp files', async () => {
      const result = await adapter.verifyConnection();
      expect(result.ok).toBe(true);
      expect(result.providerId).toBe('local');
      expect(result.details?.writable).toBe(true);

      const list = await adapter.listFiles();
      expect(list.supported).toBe(true);
      expect(list.entries).toEqual([]);
    });

    it('performs real folder creation, upload, SHA-256 verification, metadata, list, download, quota, and delete', async () => {
      const folder = await adapter.createFolder('campaigns/2026');
      expect(folder.kind).toBe('folder');
      expect(folder.path).toBe('campaigns/2026');

      const expectedSha = crypto.createHash('sha256').update(PNG_BYTES).digest('hex');
      const uploaded = await adapter.upload({
        fileName: 'Hero Banner (Final).png',
        mimeType: 'image/png',
        folderPath: 'campaigns/2026',
        data: PNG_BYTES,
      });

      expect(uploaded.name).toBe('Hero_Banner_Final_.png');
      expect(uploaded.path).toBe('campaigns/2026/Hero_Banner_Final_.png');
      expect(uploaded.sizeBytes).toBe(PNG_BYTES.length);
      expect(uploaded.mimeType).toBe('image/png');
      expect(uploaded.sha256).toBe(expectedSha);

      const listed = await adapter.listFiles({ prefix: 'campaigns/2026' });
      expect(listed.supported).toBe(true);
      expect(listed.entries).toHaveLength(1);
      expect(listed.entries[0]?.name).toBe('Hero_Banner_Final_.png');

      const meta = await adapter.getFileMetadata(uploaded.fileRef);
      expect(meta.sizeBytes).toBe(PNG_BYTES.length);
      expect(meta.sha256).toBe(expectedSha);
      expect(meta.mimeType).toBe('image/png');

      const downloaded = await adapter.download(uploaded.fileRef);
      expect(downloaded.data.equals(PNG_BYTES)).toBe(true);
      expect(downloaded.sha256).toBe(expectedSha);
      downloaded.stream.destroy();

      const quota = await adapter.getQuota();
      expect(quota.supported).toBe(true);
      expect(quota.usedBytes).toBe(PNG_BYTES.length);
      expect(quota.fileCount).toBe(1);
      expect(quota.availableBytes === null || quota.availableBytes >= 0).toBe(true);

      const deleted = await adapter.delete(uploaded.fileRef);
      expect(deleted).toEqual({ deleted: true, fileRef: uploaded.fileRef });

      await expect(adapter.download(uploaded.fileRef)).rejects.toMatchObject({
        code: 'FILE_NOT_FOUND',
        status: 404,
      });

      // Clean empty folders.
      await expect(adapter.delete('campaigns/2026')).resolves.toEqual({
        deleted: true,
        fileRef: 'campaigns/2026',
      });
    });

    it('blocks path traversal, absolute paths, null bytes, Windows drive paths, and reserved names', async () => {
      const traversalInputs = [
        '../outside/secret.txt',
        'campaigns/../../secret.txt',
        '..\\outside\\secret.txt',
        '/etc/passwd',
        '\\windows\\system32\\config',
        'C:\\Windows\\win.ini',
        'good.txt\0.png',
        'folder/./file.txt',
        'file.txt:ads',
        '.rexora-tmp-secret',
      ];

      for (const badPath of traversalInputs) {
        await expect(adapter.download(badPath)).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
        await expect(adapter.createFolder(badPath)).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
      }

      await expect(
        adapter.upload({
          fileName: 'CON.txt',
          mimeType: 'text/plain',
          data: TEXT_BYTES,
        }),
      ).rejects.toMatchObject({
        code: 'PATH_TRAVERSAL_BLOCKED',
      });

      await expect(
        adapter.upload({
          fileName: '../escape.png',
          mimeType: 'image/png',
          data: PNG_BYTES,
        }),
      ).rejects.toMatchObject({
        code: 'PATH_TRAVERSAL_BLOCKED',
      });

      await expect(
        adapter.connect({ workspaceId: '../evil', rootDir: tempRoot }),
      ).rejects.toMatchObject({
        code: 'PATH_TRAVERSAL_BLOCKED',
      });
    });

    it('blocks symlink escapes pointing outside the workspace root', async () => {
      const wsDir = path.join(tempRoot, workspaceId);
      const linkPath = path.join(wsDir, 'escape-link.txt');
      const linkDirPath = path.join(wsDir, 'escape-dir');

      let createdFileLink = false;
      let createdDirLink = false;
      try {
        await fs.promises.symlink(path.join(outsideDir, 'secret.txt'), linkPath, 'file');
        createdFileLink = true;
      } catch {
        // On restricted Windows accounts without Developer Mode/SeCreateSymbolicLinkPrivilege,
        // directory junctions still test real escape prevention.
      }

      try {
        await fs.promises.symlink(
          outsideDir,
          linkDirPath,
          process.platform === 'win32' ? 'junction' : 'dir',
        );
        createdDirLink = true;
      } catch {
        // Skip only if OS denies both symlinks and junctions.
      }

      if (!createdFileLink && !createdDirLink) {
        return;
      }

      if (createdFileLink) {
        await expect(adapter.download('escape-link.txt')).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
        await expect(adapter.delete('escape-link.txt')).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
      }

      if (createdDirLink) {
        await expect(adapter.download('escape-dir/secret.txt')).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
        await expect(
          adapter.upload({
            fileName: 'pwn.txt',
            mimeType: 'text/plain',
            folderPath: 'escape-dir',
            data: TEXT_BYTES,
          }),
        ).rejects.toMatchObject({
          code: 'PATH_TRAVERSAL_BLOCKED',
        });
      }

      // listFiles must never expose symlink/junction entries.
      const listed = await adapter.listFiles();
      expect(listed.entries.map((e) => e.name)).not.toContain('escape-link.txt');
      expect(listed.entries.map((e) => e.name)).not.toContain('escape-dir');
    });

    it('rejects disallowed MIME types, SVG/HTML, extension mismatch, magic-byte spoofing, empty, and oversized files', async () => {
      // Disallowed executable & SVG.
      await expect(
        adapter.upload({
          fileName: 'evil.exe',
          mimeType: 'application/x-msdownload',
          data: Buffer.from('MZfakeexe'),
        }),
      ).rejects.toMatchObject({ code: 'INVALID_MIME_TYPE', status: 415 });

      await expect(
        adapter.upload({
          fileName: 'xss.svg',
          mimeType: 'image/svg+xml',
          data: Buffer.from('<svg onload="alert(1)"/>'),
        }),
      ).rejects.toMatchObject({ code: 'INVALID_MIME_TYPE', status: 415 });

      // Extension mismatch.
      await expect(
        adapter.upload({
          fileName: 'photo.jpg',
          mimeType: 'image/png',
          data: PNG_BYTES,
        }),
      ).rejects.toMatchObject({ code: 'INVALID_MIME_TYPE', status: 415 });

      // Magic-byte spoofing: fake PNG containing text.
      await expect(
        adapter.upload({
          fileName: 'spoof.png',
          mimeType: 'image/png',
          data: TEXT_BYTES,
        }),
      ).rejects.toMatchObject({ code: 'INVALID_MIME_TYPE', status: 415 });

      // Empty file.
      await expect(
        adapter.upload({
          fileName: 'empty.txt',
          mimeType: 'text/plain',
          data: Buffer.alloc(0),
        }),
      ).rejects.toMatchObject({ code: 'INVALID_MIME_TYPE' });

      // Oversized file (> 1 MiB configured in beforeEach).
      await expect(
        adapter.upload({
          fileName: 'huge.txt',
          mimeType: 'text/plain',
          data: Buffer.alloc(1024 * 1024 + 10, 'a'),
        }),
      ).rejects.toMatchObject({ code: 'FILE_TOO_LARGE', status: 413 });
    });

    it('isolates sibling workspace names against prefix bypass attacks', async () => {
      const sibling = new LocalStorageAdapter();
      await sibling.connect({ workspaceId: `${workspaceId}-evil`, rootDir: tempRoot });
      await sibling.upload({
        fileName: 'sibling.txt',
        mimeType: 'text/plain',
        data: Buffer.from('sibling-data'),
      });

      const listPrimary = await adapter.listFiles();
      expect(listPrimary.entries).toEqual([]);
      await expect(adapter.download(`../${workspaceId}-evil/sibling.txt`)).rejects.toMatchObject({
        code: 'PATH_TRAVERSAL_BLOCKED',
      });
    });
  });

  describe('2. TelegramBotAdapter (Official Bot API, mocked fetch)', () => {
    it('enforces missing credentials and blocks non-official API hosts', async () => {
      const adapter = new TelegramBotAdapter({ fetchFn: jest.fn() as unknown as typeof fetch });

      await expect(
        adapter.connect({ workspaceId: 'ws-tg-1' }),
      ).rejects.toMatchObject({
        code: 'STORAGE_NOT_CONFIGURED',
        status: 400,
      });

      await expect(
        adapter.connect({
          workspaceId: 'ws-tg-1',
          botToken: FAKE_BOT_TOKEN,
          chatId: FAKE_CHAT_ID,
          apiBaseUrl: 'https://evil.example.com',
        }),
      ).rejects.toMatchObject({
        code: 'STORAGE_NOT_CONFIGURED',
        status: 400,
      });

      await expect(
        adapter.connect({
          workspaceId: 'ws-tg-1',
          botToken: FAKE_BOT_TOKEN,
          chatId: FAKE_CHAT_ID,
          apiBaseUrl: 'http://169.254.169.254',
        }),
      ).rejects.toMatchObject({
        code: 'STORAGE_NOT_CONFIGURED',
        status: 400,
      });

      await expect(
        adapter.connect({
          workspaceId: 'ws-tg-1',
          botToken: FAKE_BOT_TOKEN,
          chatId: FAKE_CHAT_ID,
          apiBaseUrl: 'https://api.telegram.org:8443',
        }),
      ).rejects.toMatchObject({
        code: 'STORAGE_NOT_CONFIGURED',
        status: 400,
      });

      // Unconfigured adapter fails explicitly on operations (zero simulated success).
      await expect(
        adapter.upload({ fileName: 'a.png', mimeType: 'image/png', data: PNG_BYTES }),
      ).rejects.toMatchObject({
        code: 'STORAGE_NOT_CONFIGURED',
        status: 501,
      });
    });

    it('connects via getMe + getChat, encrypts config with AES-256-GCM, and never leaks token', async () => {
      const calls: Array<{ url: string; method?: string }> = [];
      const mockFetch = jest.fn(async (input: string | URL | Request, init?: RequestInit) => {
        const url = String(input);
        calls.push({ url, method: init?.method });

        if (url === `${TELEGRAM_OFFICIAL_API_BASE}/bot${FAKE_BOT_TOKEN}/getMe`) {
          return jsonResponse({
            ok: true,
            result: { id: 123456789, is_bot: true, username: 'rexora_vault_bot' },
          });
        }
        if (url === `${TELEGRAM_OFFICIAL_API_BASE}/bot${FAKE_BOT_TOKEN}/getChat`) {
          return jsonResponse({
            ok: true,
            result: { id: -1001234567890, type: 'channel', title: 'Rexora Private Media' },
          });
        }
        if (url === `${TELEGRAM_OFFICIAL_API_BASE}/bot${FAKE_BOT_TOKEN}/sendDocument`) {
          return jsonResponse({
            ok: true,
            result: {
              message_id: 42,
              document: {
                file_id: 'BQACAgIAAxkBAAIB',
                file_unique_id: 'AgADunique42',
                file_name: 'clip.jpg',
                mime_type: 'image/jpeg',
                file_size: JPEG_BYTES.length,
              },
            },
          });
        }
        if (url === `${TELEGRAM_OFFICIAL_API_BASE}/bot${FAKE_BOT_TOKEN}/getFile`) {
          return jsonResponse({
            ok: true,
            result: {
              file_id: 'BQACAgIAAxkBAAIB',
              file_unique_id: 'AgADunique42',
              file_size: JPEG_BYTES.length,
              file_path: 'documents/file_42.jpg',
            },
          });
        }
        if (
          url ===
          `${TELEGRAM_OFFICIAL_API_BASE}/file/bot${FAKE_BOT_TOKEN}/documents/file_42.jpg`
        ) {
          return new Response(new Uint8Array(JPEG_BYTES), { status: 200 });
        }
        if (url === `${TELEGRAM_OFFICIAL_API_BASE}/bot${FAKE_BOT_TOKEN}/deleteMessage`) {
          return jsonResponse({ ok: true, result: true });
        }
        return jsonResponse({ ok: false, description: 'unexpected route' }, 404);
      });

      const index = new InMemoryTelegramIndex();
      const adapter = new TelegramBotAdapter({
        fetchFn: mockFetch as unknown as typeof fetch,
        fileIndex: index,
      });

      const status = await adapter.connect({
        workspaceId: 'ws-tg-2',
        botToken: FAKE_BOT_TOKEN,
        chatId: FAKE_CHAT_ID,
      });

      expect(status.status).toBe('connected');
      expect(status.metadata?.botUsername).toBe('rexora_vault_bot');
      expect(status.metadata?.apiMode).toBe('official_bot_api');
      expect(JSON.stringify(status)).not.toContain(FAKE_BOT_TOKEN);

      // Encrypted config note uses v1 AES-256-GCM envelope and hides plaintext token.
      const envelope = adapter.getEncryptedConfigNote();
      expect(envelope).toMatch(/^v1:[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/);
      expect(envelope).not.toContain(FAKE_BOT_TOKEN);

      // Honest capabilities & quota (no "unlimited storage" claim).
      const caps = adapter.getCapabilities();
      expect(caps.maxUploadBytes).toBe(TELEGRAM_BOT_MAX_UPLOAD_BYTES);
      expect(caps.maxDownloadBytes).toBe(TELEGRAM_BOT_MAX_DOWNLOAD_BYTES);
      expect(caps.supportsQuota).toBe(false);
      expect(caps.notes?.toLowerCase()).not.toContain('unlimited storage');

      const quota = await adapter.getQuota();
      expect(quota.supported).toBe(false);
      expect(quota.usedBytes).toBeNull();
      expect(quota.availableBytes).toBeNull();
      expect(quota.totalBytes).toBeNull();

      // Upload -> List -> Metadata -> Download -> Delete.
      const uploaded = await adapter.upload({
        fileName: 'clip.jpg',
        mimeType: 'image/jpeg',
        data: JPEG_BYTES,
      });
      expect(uploaded.fileRef).toBe('42:BQACAgIAAxkBAAIB');

      const listed = await adapter.listFiles();
      expect(listed.supported).toBe(true);
      expect(listed.entries).toHaveLength(1);

      const meta = await adapter.getFileMetadata(uploaded.fileRef);
      expect(meta.name).toBe('clip.jpg');
      expect(meta.sizeBytes).toBe(JPEG_BYTES.length);

      const downloaded = await adapter.download(uploaded.fileRef);
      expect(downloaded.data.equals(JPEG_BYTES)).toBe(true);
      downloaded.stream.destroy();

      const deleted = await adapter.delete(uploaded.fileRef);
      expect(deleted).toEqual({ deleted: true, fileRef: uploaded.fileRef });

      const afterDeleteList = await adapter.listFiles();
      expect(afterDeleteList.entries).toHaveLength(0);

      // Folders are unsupported natively on Telegram Bot API.
      await expect(adapter.createFolder('reels')).rejects.toMatchObject({
        code: 'UNSUPPORTED_OPERATION',
        status: 501,
      });

      expect(calls.length).toBeGreaterThanOrEqual(6);

      // Disconnect wipes encrypted config envelope.
      await adapter.disconnect();
      expect(adapter.getEncryptedConfigNote()).toBeNull();
    });

    it('rejects unsafe Telegram file_path values and enforces streaming 20 MB download cap even when file_size lies', async () => {
      const mockFetch = jest.fn(async (input: string | URL | Request) => {
        const url = String(input);
        if (url.endsWith('/getMe')) {
          return jsonResponse({ ok: true, result: { id: 1, is_bot: true, username: 'stream_bot' } });
        }
        if (url.endsWith('/getChat')) {
          return jsonResponse({ ok: true, result: { id: -1001, type: 'channel', title: 'Vault' } });
        }
        if (url.endsWith('/getFile')) {
          return jsonResponse({
            ok: true,
            result: {
              file_id: 'STREAM_FILE',
              file_unique_id: 'uniq-stream',
              file_size: 16,
              file_path: 'documents/file.bin',
            },
          });
        }
        if (url.includes('/file/bot')) {
          const oversize = new Uint8Array(TELEGRAM_BOT_MAX_DOWNLOAD_BYTES + 1024);
          return new Response(oversize, { status: 200 });
        }
        return jsonResponse({ ok: false, description: 'unexpected' }, 404);
      });

      const adapter = new TelegramBotAdapter({ fetchFn: mockFetch as unknown as typeof fetch });
      await adapter.connect({
        workspaceId: 'ws-tg-stream',
        botToken: FAKE_BOT_TOKEN,
        chatId: FAKE_CHAT_ID,
      });

      await expect(adapter.download('11:STREAM_FILE')).rejects.toMatchObject({
        code: 'FILE_TOO_LARGE',
        status: 413,
      });

      // Traversal in Telegram-returned file_path is blocked before issuing download fetch.
      mockFetch.mockImplementationOnce(async () =>
        jsonResponse({
          ok: true,
          result: {
            file_id: 'TRAV',
            file_unique_id: 'uniq-trav',
            file_size: 16,
            file_path: '../../etc/passwd',
          },
        }),
      );
      await expect(adapter.download('12:TRAV')).rejects.toMatchObject({
        code: 'PATH_TRAVERSAL_BLOCKED',
      });
    });

    it('honestly reports listFiles supported: false when no backing DB index is attached', async () => {
      const mockFetch = jest.fn(async (input: string | URL | Request) => {
        const url = String(input);
        if (url.endsWith('/getMe')) {
          return jsonResponse({ ok: true, result: { id: 1, is_bot: true, username: 'idx_bot' } });
        }
        return jsonResponse({ ok: true, result: { id: -1001, type: 'channel', title: 'Vault' } });
      });

      const adapter = new TelegramBotAdapter({ fetchFn: mockFetch as unknown as typeof fetch });
      await adapter.connect({
        workspaceId: 'ws-tg-noindex',
        botToken: FAKE_BOT_TOKEN,
        chatId: FAKE_CHAT_ID,
      });

      const list = await adapter.listFiles();
      expect(list.supported).toBe(false);
      expect(list.entries).toEqual([]);
      expect(adapter.getCapabilities().supportsListFiles).toBe(false);
    });

    it('redacts bot token from network/API errors and enforces 20 MB getFile download cap', async () => {
      const mockFetch = jest.fn(async (input: string | URL | Request) => {
        const url = String(input);
        if (url.endsWith('/getMe')) {
          return jsonResponse({ ok: true, result: { id: 1, is_bot: true, username: 'cap_bot' } });
        }
        if (url.endsWith('/getChat')) {
          return jsonResponse({ ok: true, result: { id: -1001, type: 'channel', title: 'Vault' } });
        }
        if (url.endsWith('/getFile')) {
          return jsonResponse({
            ok: true,
            result: {
              file_id: 'BIG_FILE',
              file_unique_id: 'uniq-big',
              file_size: TELEGRAM_BOT_MAX_DOWNLOAD_BYTES + 1,
              file_path: 'documents/big.mp4',
            },
          });
        }
        throw new Error(`Network failed calling https://api.telegram.org/bot${FAKE_BOT_TOKEN}/sendDocument`);
      });

      const adapter = new TelegramBotAdapter({ fetchFn: mockFetch as unknown as typeof fetch });
      await adapter.connect({
        workspaceId: 'ws-tg-err',
        botToken: FAKE_BOT_TOKEN,
        chatId: FAKE_CHAT_ID,
      });

      await expect(adapter.download('10:BIG_FILE')).rejects.toMatchObject({
        code: 'FILE_TOO_LARGE',
        status: 413,
      });

      let caught: StorageError | null = null;
      try {
        await adapter.upload({ fileName: 'note.txt', mimeType: 'text/plain', data: TEXT_BYTES });
      } catch (err) {
        caught = err as StorageError;
      }
      expect(caught).toBeInstanceOf(StorageError);
      expect(caught?.code).toBe('PROVIDER_API_ERROR');
      expect(caught?.message).not.toContain(FAKE_BOT_TOKEN);
      expect(caught?.message).toContain('[REDACTED]');
    });
  });

  describe('3. TeraboxAdapter (Honest HTTP 501 / Zero Scraping)', () => {
    it('returns pending_approval status, null quotas, and HTTP 501 citing official URLs on every active operation', async () => {
      const adapter = new TeraboxAdapter();
      expect(adapter.getConnectionStatus().status).toBe('pending_approval');

      const caps = adapter.getCapabilities();
      expect(caps.supportsConnect).toBe(false);
      expect(caps.supportsUpload).toBe(false);
      expect(caps.supportsQuota).toBe(false);
      expect(caps.maxUploadBytes).toBeNull();

      const quota = await adapter.getQuota();
      expect(quota.supported).toBe(false);
      expect(quota.usedBytes).toBeNull();
      expect(quota.availableBytes).toBeNull();
      expect(quota.totalBytes).toBeNull();

      const ops: Array<() => Promise<unknown>> = [
        () => adapter.connect({ workspaceId: 'ws-tb-1' }),
        () => adapter.verifyConnection(),
        () => adapter.listFiles(),
        () => adapter.getFileMetadata('any'),
        () => adapter.upload({ fileName: 'a.txt', mimeType: 'text/plain', data: TEXT_BYTES }),
        () => adapter.download('any'),
        () => adapter.delete('any'),
        () => adapter.createFolder('folder'),
      ];

      for (const op of ops) {
        let caught: StorageError | null = null;
        try {
          await op();
        } catch (err) {
          caught = err as StorageError;
        }
        expect(caught).toBeInstanceOf(StorageError);
        expect(caught?.status).toBe(501);
        expect(caught?.code).toBe('STORAGE_NOT_CONFIGURED');
        expect(caught?.message).toContain(TERABOX_INTEGRATIONS_URL);
        expect(caught?.message).toContain(TERABOX_TERMS_URL);
      }

      const disconnected = await adapter.disconnect();
      expect(disconnected.status).toBe('disconnected');
    });
  });

  describe('4. StorageHub & storageRoutes (workspace isolation, auth, RBAC, RFC 7807)', () => {
    let tempRoot: string;
    let app: express.Express;
    const wsA = '11111111-1111-4111-8111-111111111111';
    const wsB = '22222222-2222-4222-8222-222222222222';
    const ownerUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const viewerUserId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    let ownerToken: string;
    let viewerToken: string;
    let roleSpy: jest.SpyInstance;

    beforeEach(async () => {
      tempRoot = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'rexora-hub-routes-'));
      const hub = new StorageHub({
        adapterFactory: (providerId) => {
          if (providerId === 'local') return new LocalStorageAdapter({ defaultRootDir: tempRoot });
          if (providerId === 'telegram_bot') {
            return new TelegramBotAdapter({
              fetchFn: jest.fn(async (input: string | URL | Request) => {
                const url = String(input);
                if (url.endsWith('/getMe')) {
                  return jsonResponse({ ok: true, result: { id: 1, is_bot: true, username: 'hub_bot' } });
                }
                return jsonResponse({ ok: true, result: { id: -1001, type: 'channel', title: 'Hub Vault' } });
              }) as unknown as typeof fetch,
            });
          }
          return new TeraboxAdapter();
        },
      });

      app = express();
      app.use(express.json({ limit: '10mb' }));
      app.use('/api/v1/storage', createStorageRoutes(hub));
      app.use(errorHandler);

      ownerToken = jwt.sign(
        { sub: ownerUserId, email: 'owner@rexora.test', type: 'access', aud: 'authenticated' },
        env.SUPABASE_JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' },
      );
      viewerToken = jwt.sign(
        { sub: viewerUserId, email: 'viewer@rexora.test', type: 'access', aud: 'authenticated' },
        env.SUPABASE_JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' },
      );

      roleSpy = jest.spyOn(workspaceService, 'getMemberRole').mockImplementation(async (workspaceId, userId) => {
        if (userId === ownerUserId) {
          return {
            workspaceId,
            userId,
            role: 'owner',
            status: 'approved',
            joinedAt: new Date().toISOString(),
          };
        }
        if (userId === viewerUserId && workspaceId === wsA) {
          return {
            workspaceId,
            userId,
            role: 'viewer',
            status: 'approved',
            joinedAt: new Date().toISOString(),
          };
        }
        return null;
      });
    });

    afterEach(async () => {
      roleSpy.mockRestore();
      await fs.promises.rm(tempRoot, { recursive: true, force: true });
    });

    it('enforces auth, RBAC, TeraBox 501, cross-tenant IDOR isolation, and nosniff downloads', async () => {
      // Unauthenticated -> 401.
      const unauthRes = await request(app).get('/api/v1/storage/providers');
      expect(unauthRes.status).toBe(401);

      // Viewer can read catalog but cannot connect providers (403).
      const catalogRes = await request(app)
        .get('/api/v1/storage/providers')
        .set('Authorization', `Bearer ${viewerToken}`)
        .set('X-Workspace-ID', wsA);
      expect(catalogRes.status).toBe(200);
      expect(catalogRes.body.providers).toHaveLength(3);

      const viewerConnectRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${viewerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ providerId: 'local', config: {} });
      expect(viewerConnectRes.status).toBe(403);

      // TeraBox connect returns HTTP 501 RFC 7807 Problem Details.
      const teraboxRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ providerId: 'terabox' });
      expect(teraboxRes.status).toBe(501);
      expect(teraboxRes.body.code).toBe('STORAGE_NOT_CONFIGURED');

      // TeraBox rejects password/cookie keys via strict Zod schema (400).
      const teraboxPwdRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ providerId: 'terabox', config: { password: 'never-store-this' } });
      expect(teraboxPwdRes.status).toBe(400);

      // Owner cannot supply arbitrary host rootDir over HTTP (P1 security regression check).
      const rootDirOverrideRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ providerId: 'local', config: { rootDir: os.tmpdir() } });
      expect(rootDirOverrideRes.status).toBe(400);

      // Owner connects local storage in workspace A (uses operator-configured defaultRootDir).
      const connectRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ providerId: 'local', displayName: 'Primary Disk', setAsDefault: true, config: {} });
      expect(connectRes.status).toBe(201);
      const connectionId: string = connectRes.body.connection.connectionId;
      expect(connectRes.body.connection.isDefault).toBe(true);

      // Reconnect rejects arbitrary rootDir and mismatched provider keys (P1/P2 regression checks).
      const reconnectRootRes = await request(app)
        .post(`/api/v1/storage/connections/${connectionId}/reconnect`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ config: { rootDir: os.tmpdir() } });
      expect(reconnectRootRes.status).toBe(400);

      const reconnectMismatchRes = await request(app)
        .post(`/api/v1/storage/connections/${connectionId}/reconnect`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ config: { botToken: FAKE_BOT_TOKEN, chatId: FAKE_CHAT_ID } });
      expect(reconnectMismatchRes.status).toBe(400);

      // Upload PNG via HTTP JSON base64.
      const uploadRes = await request(app)
        .post(`/api/v1/storage/connections/${connectionId}/upload`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({
          fileName: 'logo.png',
          mimeType: 'image/png',
          contentBase64: PNG_BYTES.toString('base64'),
        });
      expect(uploadRes.status).toBe(201);
      const fileRef: string = uploadRes.body.file.fileRef;

      // Download sets attachment + nosniff + SHA-256 header.
      const downloadRes = await request(app)
        .get(`/api/v1/storage/connections/${connectionId}/download`)
        .query({ fileRef })
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA);
      expect(downloadRes.status).toBe(200);
      expect(downloadRes.headers['x-content-type-options']).toBe('nosniff');
      expect(downloadRes.headers['content-disposition']).toContain('attachment;');
      expect(downloadRes.headers['x-rexora-sha256']).toBe(uploadRes.body.file.sha256);

      // Cross-tenant isolation: workspace B cannot access workspace A's connectionId (404).
      const crossTenantRes = await request(app)
        .get(`/api/v1/storage/connections/${connectionId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsB);
      expect(crossTenantRes.status).toBe(404);

      // Telegram Bot API connection hides bot token in summary.
      const tgConnectRes = await request(app)
        .post('/api/v1/storage/connections')
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({
          providerId: 'telegram_bot',
          displayName: 'Channel Backup',
          config: { botToken: FAKE_BOT_TOKEN, chatId: FAKE_CHAT_ID },
        });
      expect(tgConnectRes.status).toBe(201);
      expect(JSON.stringify(tgConnectRes.body)).not.toContain(FAKE_BOT_TOKEN);
      expect(tgConnectRes.body.connection.quota.supported).toBe(false);
      expect(tgConnectRes.body.connection.quota.availableBytes).toBeNull();

      // Telegram reconnect rejects empty local-style config (P2 regression check).
      const tgConnectionId: string = tgConnectRes.body.connection.connectionId;
      const tgMismatchRes = await request(app)
        .post(`/api/v1/storage/connections/${tgConnectionId}/reconnect`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('X-Workspace-ID', wsA)
        .send({ config: {} });
      expect(tgMismatchRes.status).toBe(400);
    });
  });
});
