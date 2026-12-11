import { Router } from 'express';
import { z } from 'zod';
import {
  listCreativeProjects,
  saveCreativeProject,
  deleteCreativeProject,
} from '../controllers/creativeProjectController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireCapability, requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { uuidString } from '../utils/uuidSchema.js';

export const creativeRoutes = Router();

const saveCreativeProjectSchema = z.object({
  id: uuidString().optional(),
  title: z.string().trim().min(1, 'Project title is required').max(140),
  mode: z.enum(['clipper', 'voice', 'motion']),
  projectState: z
    .record(z.string(), z.unknown())
    .default({})
    .refine((val) => JSON.stringify(val).length <= 65536, 'projectState exceeds 64 KB size limit'),
  lastExportMediaId: uuidString().optional(),
});

creativeRoutes.get(
  '/projects',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  listCreativeProjects,
);

creativeRoutes.post(
  '/projects',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  requireCapability('manage_media'),
  validateRequest({ body: saveCreativeProjectSchema }),
  saveCreativeProject,
);

creativeRoutes.delete(
  '/projects/:id',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  requireCapability('manage_media'),
  deleteCreativeProject,
);
