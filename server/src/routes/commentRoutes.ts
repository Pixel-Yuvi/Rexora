import { Router } from 'express';
import { commentController } from '../controllers/commentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';

const router = Router();

router.get(
  '/posts/:postId/comments',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => commentController.list(req, res, next),
);

router.post(
  '/posts/:postId/comments',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  (req, res, next) => commentController.create(req, res, next),
);

router.delete(
  '/posts/:postId/comments/:commentId',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  (req, res, next) => commentController.delete(req, res, next),
);

export default router;
