import { Router } from 'express';
import { z } from 'zod';
import {
  createInvitation,
  verifyInvitation,
  acceptInvitation,
  revokeInvitation,
} from '../controllers/invitationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';
import { uuidString } from '../utils/uuidSchema.js';

export const invitationRoutes = Router();

const createInvitationSchema = z.object({
  workspaceId: uuidString('Valid workspace UUID is required'),
  email: z.string().email('Valid invitee email address is required'),
  role: z.enum(['admin', 'editor', 'analyst', 'viewer']),
});

const acceptInvitationSchema = z.object({
  token: z.string().min(10, 'Invitation token is required'),
});

invitationRoutes.post(
  '/',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: createInvitationSchema }),
  createInvitation,
);

invitationRoutes.get('/verify', authRateLimiter, verifyInvitation);
invitationRoutes.post(
  '/accept',
  authMiddleware,
  validateRequest({ body: acceptInvitationSchema }),
  acceptInvitation,
);
invitationRoutes.delete('/:id', authMiddleware, requireRole(['owner', 'admin']), revokeInvitation);
