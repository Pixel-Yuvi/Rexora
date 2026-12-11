import { Router } from 'express';
import { z } from 'zod';
import {
  listWorkspaces,
  getWorkspace,
  createWorkspace,
  updateWorkspace,
  listMembers,
  updateMemberRole,
  removeMember,
  getWorkspaceSettings,
  updateWorkspaceSettings,
  listWorkspaceActivity,
  getAdminOverview,
  approveAccessRequest,
  rejectAccessRequest,
  updateMemberPermissions,
  updateAdminPolicy,
} from '../controllers/workspaceController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';

export const workspaceRoutes = Router();

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, 'Workspace name must be at least 2 characters').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Slug must be URL-safe alphanumeric lowercase with dashes'),
  timezone: z.string().trim().min(2).max(64).optional(),
});

const updateWorkspaceSchema = createWorkspaceSchema.partial();

const updateMemberRoleSchema = z.object({
  role: z.enum(['owner', 'admin', 'editor', 'analyst', 'viewer']),
});

const updateSettingsSchema = z.object({
  requireApproval: z.boolean().optional(),
  defaultTimezone: z.string().min(2).max(64).optional(),
  brandVoice: z.string().max(300).optional(),
});

workspaceRoutes.get('/', authMiddleware, listWorkspaces);
workspaceRoutes.post(
  '/',
  authMiddleware,
  validateRequest({ body: createWorkspaceSchema }),
  createWorkspace,
);
workspaceRoutes.get(
  '/:id',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getWorkspace,
);
workspaceRoutes.patch(
  '/:id',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: updateWorkspaceSchema }),
  updateWorkspace,
);
workspaceRoutes.get(
  '/:id/members',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  listMembers,
);
workspaceRoutes.patch(
  '/:id/members/:memberId',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: updateMemberRoleSchema }),
  updateMemberRole,
);
workspaceRoutes.delete(
  '/:id/members/:memberId',
  authMiddleware,
  requireRole(['owner', 'admin']),
  removeMember,
);
workspaceRoutes.get(
  '/:id/settings',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getWorkspaceSettings,
);
workspaceRoutes.patch(
  '/:id/settings',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: updateSettingsSchema }),
  updateWorkspaceSettings,
);
const permissionsSchema = z
  .object({
    publish_posts: z.boolean().optional(),
    manage_channels: z.boolean().optional(),
    use_ai_studio: z.boolean().optional(),
    use_creative_studio: z.boolean().optional(),
    approve_content: z.boolean().optional(),
    manage_media: z.boolean().optional(),
    view_analytics: z.boolean().optional(),
    run_scheduler: z.boolean().optional(),
    admin_control: z.boolean().optional(),
  })
  .optional();

const approveAccessSchema = z.object({
  requestId: z.string().optional(),
  userId: z.string().optional(),
  email: z.string().email().optional(),
  role: z.enum(['admin', 'editor', 'analyst', 'viewer']).default('editor'),
  permissions: permissionsSchema,
});

const rejectAccessSchema = z.object({
  requestId: z.string().optional(),
  userId: z.string().optional(),
  reason: z.string().max(300).optional(),
});

const updatePermissionsSchema = z.object({
  role: z.enum(['admin', 'editor', 'analyst', 'viewer']).optional(),
  permissions: permissionsSchema,
});

const updateAdminPolicySchema = z.object({
  requireMemberApproval: z.boolean().optional(),
  approvedEmailAllowlist: z.array(z.string().min(2).max(120)).optional(),
});

workspaceRoutes.get(
  '/:id/activity',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  listWorkspaceActivity,
);
workspaceRoutes.get(
  '/:id/admin/overview',
  authMiddleware,
  requireRole(['owner', 'admin']),
  getAdminOverview,
);
workspaceRoutes.post(
  '/:id/admin/approve',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: approveAccessSchema }),
  approveAccessRequest,
);
workspaceRoutes.post(
  '/:id/admin/reject',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: rejectAccessSchema }),
  rejectAccessRequest,
);
workspaceRoutes.patch(
  '/:id/admin/members/:memberId/permissions',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: updatePermissionsSchema }),
  updateMemberPermissions,
);
workspaceRoutes.put(
  '/:id/admin/policy',
  authMiddleware,
  requireRole(['owner', 'admin']),
  validateRequest({ body: updateAdminPolicySchema }),
  updateAdminPolicy,
);
