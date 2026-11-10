import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';

const router = Router();

router.get(
  '/chat/channels',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => chatController.listChannels(req, res, next)
);

router.post(
  '/chat/channels',
  authMiddleware,
  requireRole(['owner', 'admin']),
  (req, res, next) => chatController.createChannel(req, res, next)
);

router.get(
  '/chat/channels/:channelId/messages',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => chatController.listMessages(req, res, next)
);

router.post(
  '/chat/channels/:channelId/messages',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  (req, res, next) => chatController.sendMessage(req, res, next)
);

export default router;
