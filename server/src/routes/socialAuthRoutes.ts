import { Router } from 'express';
import { socialAuthController } from '../controllers/socialAuthController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireCapability, requireRole } from '../middlewares/rbacGuard.js';

const router = Router();

// OAuth Initiation: Requires workspace admin or owner
router.get(
  '/auth/social/:platform/connect',
  authMiddleware,
  requireRole(['owner', 'admin']),
  requireCapability('manage_channels'),
  (req, res, next) => socialAuthController.connect(req, res, next),
);

// OAuth Callback: Validates signed HMAC state
router.get('/auth/social/:platform/callback', (req, res, next) =>
  socialAuthController.callback(req, res, next),
);

// Public/authenticated platform capability & readiness discovery (no secrets exposed)
router.get('/social/platforms', (req, res, next) =>
  socialAuthController.listPlatforms(req, res, next),
);

// Account Management Routes: Workspace authenticated
router.get(
  '/social/accounts',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  (req, res, next) => socialAuthController.listAccounts(req, res, next),
);

router.delete(
  '/social/accounts/:id',
  authMiddleware,
  requireRole(['owner', 'admin']),
  requireCapability('manage_channels'),
  (req, res, next) => socialAuthController.disconnect(req, res, next),
);

router.post(
  '/social/accounts/:id/refresh',
  authMiddleware,
  requireRole(['owner', 'admin']),
  requireCapability('manage_channels'),
  (req, res, next) => socialAuthController.refresh(req, res, next),
);

export default router;
