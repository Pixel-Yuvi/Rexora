import { Router } from 'express';
import { z } from 'zod';
import {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  approvePost,
  rejectPost,
  publishNow,
  getCapabilityMatrix,
  bulkImportPosts,
  getAutoSlots,
} from '../controllers/postController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireCapability, requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';

export const postRoutes = Router();

const platformVariationSchema = z.object({
  title: z.string().max(150).optional(),
  content: z.string().max(63206).optional(),
  tags: z.array(z.string()).optional(),
  firstComment: z.string().max(2200).optional(),
});

const platformEnum = z.enum([
  'youtube',
  'instagram',
  'facebook',
  'tiktok',
  'x',
  'linkedin',
  'twitch',
]);

const createPostSchema = z.object({
  title: z.string().min(3, 'Post title must be at least 3 characters').optional(),
  content: z.string().min(5, 'Content must be at least 5 characters'),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SCHEDULED', 'CANCELLED']).optional(),
  scheduledAt: z.string().datetime().optional(),
  targetPlatforms: z.array(platformEnum).min(1, 'Select at least one platform'),
  platformOverrides: z
    .object({
      youtube: platformVariationSchema.optional(),
      instagram: platformVariationSchema.optional(),
      facebook: platformVariationSchema.optional(),
      tiktok: platformVariationSchema.optional(),
      x: platformVariationSchema.optional(),
      linkedin: platformVariationSchema.optional(),
      twitch: platformVariationSchema.optional(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
  mediaIds: z.array(z.string()).optional(),
});

const bulkImportSchema = z.object({
  csv: z.string().min(10, 'CSV content is required'),
});

const autoSlotSchema = z.object({
  targetPlatforms: z.array(platformEnum).min(1, 'Select at least one platform'),
  count: z.coerce.number().int().min(1).max(20).default(3),
  timezone: z.string().min(2).max(64).default('Asia/Kolkata'),
  startAfter: z.string().datetime().optional(),
});

const updatePostSchema = createPostSchema.partial();

const rejectPostSchema = z.object({
  reason: z.string().min(3, 'Rejection reason must be at least 3 characters'),
});

postRoutes.get('/capability-matrix', getCapabilityMatrix);

postRoutes.post(
  '/bulk-import',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  validateRequest({ body: bulkImportSchema }),
  bulkImportPosts,
);

postRoutes.post(
  '/auto-slot',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst']),
  validateRequest({ body: autoSlotSchema }),
  getAutoSlots,
);

postRoutes.get(
  '/',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  listPosts,
);
postRoutes.get(
  '/:id',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getPost,
);

postRoutes.post(
  '/',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  validateRequest({ body: createPostSchema }),
  createPost,
);

postRoutes.patch(
  '/:id',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  validateRequest({ body: updatePostSchema }),
  updatePost,
);

postRoutes.delete('/:id', authMiddleware, requireRole(['owner', 'admin']), deletePost);

postRoutes.post('/:id/approve', authMiddleware, requireRole(['owner', 'admin']), approvePost);

postRoutes.post(
  '/:id/reject',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: rejectPostSchema }),
  rejectPost,
);

postRoutes.post(
  '/:id/publish-now',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  requireCapability('publish_posts'),
  publishNow,
);
