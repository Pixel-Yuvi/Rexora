import { Router } from 'express';
import { z } from 'zod';
import { createUploadUrl, confirmUpload, listMedia } from '../controllers/mediaController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';

export const mediaRoutes = Router();

const uploadUrlSchema = z.object({
  fileName: z.string().min(1, 'File name is required'),
  mimeType: z.string().min(1, 'MIME type is required'),
  fileSizeBytes: z.number().positive('File size must be positive'),
  folderId: z.string().optional(),
});

const confirmUploadSchema = z.object({
  storagePath: z.string().min(1, 'Storage path is required'),
  fileName: z.string().min(1, 'File name is required'),
  mimeType: z.string().min(1, 'MIME type is required'),
  fileSizeBytes: z.number().positive('File size must be positive'),
  folderId: z.string().optional(),
});

mediaRoutes.get('/', authMiddleware, requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']), listMedia);

mediaRoutes.post(
  '/upload-url',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  validateRequest({ body: uploadUrlSchema }),
  createUploadUrl
);

mediaRoutes.post(
  '/confirm',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  validateRequest({ body: confirmUploadSchema }),
  confirmUpload
);
