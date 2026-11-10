import { Router } from 'express';
import { z } from 'zod';
import { listWorkspaces, getWorkspace, createWorkspace, listMembers } from '../controllers/workspaceController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';

export const workspaceRoutes = Router();

const createWorkspaceSchema = z.object({
  name: z.string().min(2, 'Workspace name must be at least 2 characters'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must be URL-safe alphanumeric lowercase with dashes'),
});

workspaceRoutes.get('/', authMiddleware, listWorkspaces);
workspaceRoutes.post('/', authMiddleware, validateRequest({ body: createWorkspaceSchema }), createWorkspace);
workspaceRoutes.get('/:id', authMiddleware, requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']), getWorkspace);
workspaceRoutes.get('/:id/members', authMiddleware, requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']), listMembers);
