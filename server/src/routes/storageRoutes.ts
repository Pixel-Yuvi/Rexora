import { Router, Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireCapability, requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';
import { uuidString } from '../utils/uuidSchema.js';
import { BadRequestError, ValidationError } from '../utils/problemDetails.js';
import { storageHub, StorageHub } from '../services/storage/storageHub.js';
import { StorageError } from '../services/storage/types.js';

const connectionIdParamsSchema = z.object({
  connectionId: uuidString('connectionId must be a valid UUID'),
});

const localConfigSchema = z
  .object({
    // rootDir is intentionally excluded over HTTP so callers cannot escape REXORA_LOCAL_STORAGE_DIR.
    maxFileSizeBytes: z.number().int().positive().max(100 * 1024 * 1024).optional(),
  })
  .strict();

const telegramConfigSchema = z
  .object({
    botToken: z.string().trim().min(20).max(160),
    chatId: z.string().trim().min(5).max(40),
    apiBaseUrl: z.string().url().optional(),
  })
  .strict();

const teraboxConfigSchema = z.object({}).strict();

const connectSchema = z.discriminatedUnion('providerId', [
  z
    .object({
      providerId: z.literal('local'),
      displayName: z.string().trim().min(1).max(100).optional(),
      setAsDefault: z.boolean().optional(),
      config: localConfigSchema.default({}),
    })
    .strict(),
  z
    .object({
      providerId: z.literal('telegram_bot'),
      displayName: z.string().trim().min(1).max(100).optional(),
      setAsDefault: z.boolean().optional(),
      config: telegramConfigSchema,
    })
    .strict(),
  z
    .object({
      providerId: z.literal('terabox'),
      displayName: z.string().trim().min(1).max(100).optional(),
      setAsDefault: z.boolean().optional(),
      config: teraboxConfigSchema.default({}),
    })
    .strict(),
]);

const reconnectSchema = z
  .object({
    config: z.record(z.string(), z.unknown()).default({}),
  })
  .strict();

function parseConfigForProvider(
  providerId: 'local' | 'telegram_bot' | 'terabox',
  rawConfig: Record<string, unknown>,
) {
  const schema =
    providerId === 'local'
      ? localConfigSchema
      : providerId === 'telegram_bot'
        ? telegramConfigSchema
        : teraboxConfigSchema;
  try {
    return schema.parse(rawConfig);
  } catch (err) {
    if (err instanceof ZodError) {
      throw new ValidationError(
        `Reconnect configuration does not match provider '${providerId}' schema.`,
        err.issues.map((issue) => ({
          field: `config${issue.path.length ? `.${issue.path.join('.')}` : ''}`,
          message: issue.message,
        })),
      );
    }
    throw err;
  }
}

const listFilesQuerySchema = z.object({
  prefix: z.string().max(300).optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
});

const fileRefQuerySchema = z.object({
  fileRef: z.string().trim().min(1, 'fileRef is required').max(512),
});

const createFolderBodySchema = z
  .object({
    path: z.string().trim().min(1, 'Folder path is required').max(300),
  })
  .strict();

const uploadBodySchema = z
  .object({
    fileName: z.string().trim().min(1, 'fileName is required').max(180),
    mimeType: z.string().trim().min(3, 'mimeType is required').max(120),
    folderPath: z.string().trim().max(300).optional(),
    contentBase64: z.string().min(1, 'contentBase64 is required'),
  })
  .strict();

const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

function decodeStrictBase64(input: string): Buffer {
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned || cleaned.length % 4 !== 0 || !BASE64_PATTERN.test(cleaned)) {
    throw new BadRequestError('contentBase64 must be valid standard base64 data.');
  }
  const decoded = Buffer.from(cleaned, 'base64');
  if (decoded.length === 0) {
    throw new BadRequestError('Decoded upload payload cannot be empty.');
  }
  return decoded;
}

function safeDownloadFileName(rawName: string): string {
  const cleaned = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.+/g, '.').slice(0, 180);
  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return 'download.bin';
  }
  return cleaned;
}

function asyncRoute(
  fn: (req: Request, res: Response) => Promise<void>,
): (req: Request, res: Response, next: NextFunction) => void {
  return (req, res, next) => {
    fn(req, res).catch(next);
  };
}

/**
 * Factory creating the workspace-scoped Storage Hub Express router.
 * Reuses Rexora's authMiddleware, requireRole, requireCapability, and Zod validation.
 *
 * NOTE: Express's global JSON body limit in createApp.ts is 10mb, so base64 JSON uploads
 * on POST /connections/:connectionId/upload are bounded to ~7 MB decoded binary until a
 * dedicated multipart/streaming upload endpoint is wired.
 */
export function createStorageRoutes(hub: StorageHub): Router {
  const router = Router();

  const readerRoles = ['owner', 'admin', 'editor', 'analyst', 'viewer'] as const;
  const mediaRoles = ['owner', 'admin', 'editor'] as const;
  const adminRoles = ['owner', 'admin'] as const;

  router.get(
    '/providers',
    authMiddleware,
    requireRole([...readerRoles]),
    (_req, res) => {
      res.status(200).json({ providers: hub.getProviderCatalog() });
    },
  );

  router.get(
    '/connections',
    authMiddleware,
    requireRole([...readerRoles]),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const connections = await hub.listDevices(workspaceId);
      res.status(200).json({ connections });
    }),
  );

  router.post(
    '/connections',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ body: connectSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const body = req.body as z.infer<typeof connectSchema>;
      const connection = await hub.connectDevice({
        workspaceId,
        providerId: body.providerId,
        displayName: body.displayName,
        setAsDefault: body.setAsDefault,
        config: body.config,
      });
      res.status(201).json({ connection });
    }),
  );

  router.get(
    '/connections/:connectionId',
    authMiddleware,
    requireRole([...readerRoles]),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const connection = await hub.getDevice(workspaceId, req.params.connectionId);
      res.status(200).json({ connection });
    }),
  );

  router.post(
    '/connections/:connectionId/verify',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const verification = await hub.verifyDevice(workspaceId, req.params.connectionId);
      res.status(200).json({ verification });
    }),
  );

  router.post(
    '/connections/:connectionId/default',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const connection = await hub.setDefaultDevice(workspaceId, req.params.connectionId);
      res.status(200).json({ connection });
    }),
  );

  router.post(
    '/connections/:connectionId/reconnect',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ params: connectionIdParamsSchema, body: reconnectSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const body = req.body as z.infer<typeof reconnectSchema>;
      const existing = await hub.getDevice(workspaceId, req.params.connectionId);
      const validatedConfig = parseConfigForProvider(existing.providerId, body.config);
      const connection = await hub.reconnectDevice(
        workspaceId,
        req.params.connectionId,
        validatedConfig,
      );
      res.status(200).json({ connection });
    }),
  );

  router.post(
    '/connections/:connectionId/disconnect',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const connection = await hub.disconnectDevice(workspaceId, req.params.connectionId);
      res.status(200).json({ connection });
    }),
  );

  router.delete(
    '/connections/:connectionId',
    authMiddleware,
    requireRole([...adminRoles]),
    requireCapability('admin_control'),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      await hub.removeDevice(workspaceId, req.params.connectionId);
      res.status(204).send();
    }),
  );

  router.get(
    '/connections/:connectionId/quota',
    authMiddleware,
    requireRole([...readerRoles]),
    validateRequest({ params: connectionIdParamsSchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const quota = await hub.getQuota(workspaceId, req.params.connectionId);
      res.status(200).json({ quota });
    }),
  );

  router.get(
    '/connections/:connectionId/files',
    authMiddleware,
    requireRole([...readerRoles]),
    validateRequest({ params: connectionIdParamsSchema, query: listFilesQuerySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const query = req.query as unknown as z.infer<typeof listFilesQuerySchema>;
      const result = await hub.listFiles(workspaceId, req.params.connectionId, {
        prefix: query.prefix,
        limit: query.limit,
      });
      res.status(200).json(result);
    }),
  );

  router.get(
    '/connections/:connectionId/files/metadata',
    authMiddleware,
    requireRole([...readerRoles]),
    validateRequest({ params: connectionIdParamsSchema, query: fileRefQuerySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const query = req.query as unknown as z.infer<typeof fileRefQuerySchema>;
      const file = await hub.getFileMetadata(workspaceId, req.params.connectionId, query.fileRef);
      res.status(200).json({ file });
    }),
  );

  router.post(
    '/connections/:connectionId/folders',
    authMiddleware,
    requireRole([...mediaRoles]),
    requireCapability('manage_media'),
    validateRequest({ params: connectionIdParamsSchema, body: createFolderBodySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const body = req.body as z.infer<typeof createFolderBodySchema>;
      const folder = await hub.createFolder(workspaceId, req.params.connectionId, body.path);
      res.status(201).json({ folder });
    }),
  );

  router.post(
    '/connections/:connectionId/upload',
    authMiddleware,
    requireRole([...mediaRoles]),
    requireCapability('manage_media'),
    validateRequest({ params: connectionIdParamsSchema, body: uploadBodySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const body = req.body as z.infer<typeof uploadBodySchema>;
      const data = decodeStrictBase64(body.contentBase64);
      const uploaded = await hub.upload(workspaceId, req.params.connectionId, {
        fileName: body.fileName,
        mimeType: body.mimeType,
        folderPath: body.folderPath,
        data,
      });
      res.status(201).json({ file: uploaded });
    }),
  );

  router.get(
    '/connections/:connectionId/download',
    authMiddleware,
    requireRole([...readerRoles]),
    validateRequest({ params: connectionIdParamsSchema, query: fileRefQuerySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const query = req.query as unknown as z.infer<typeof fileRefQuerySchema>;
      const result = await hub.download(workspaceId, req.params.connectionId, query.fileRef);
      const safeName = safeDownloadFileName(result.fileName);

      // Serve strictly as attachment with nosniff to prevent browser content sniffing / XSS.
      res.setHeader('Content-Type', result.mimeType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Rexora-SHA256', result.sha256);
      res.setHeader('Content-Length', String(result.sizeBytes));
      res.status(200).send(result.data);
    }),
  );

  router.delete(
    '/connections/:connectionId/files',
    authMiddleware,
    requireRole([...mediaRoles]),
    requireCapability('manage_media'),
    validateRequest({ params: connectionIdParamsSchema, query: fileRefQuerySchema }),
    asyncRoute(async (req, res) => {
      const workspaceId = getWorkspaceId(req);
      const query = req.query as unknown as z.infer<typeof fileRefQuerySchema>;
      const result = await hub.deleteFile(workspaceId, req.params.connectionId, query.fileRef);
      res.status(200).json(result);
    }),
  );

  // Convert unexpected StorageError subclasses cleanly through centralized RFC 7807 handler.
  router.use((err: Error, _req: Request, _res: Response, next: NextFunction) => {
    if (err instanceof StorageError) {
      return next(err);
    }
    return next(err);
  });

  return router;
}

export const storageRoutes = createStorageRoutes(storageHub);
