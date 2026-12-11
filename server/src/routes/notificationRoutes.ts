import { Router } from 'express';
import { notificationController } from '../controllers/notificationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';

const router = Router();

router.get(
  '/notifications',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => notificationController.list(req, res, next),
);

router.patch(
  '/notifications/:id/read',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => notificationController.markRead(req, res, next),
);

router.post(
  '/notifications/read-all',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => notificationController.markAllRead(req, res, next),
);

export default router;
