import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { workspaceRoutes } from './workspaceRoutes.js';
import { postRoutes } from './postRoutes.js';
import { analyticsRoutes } from './analyticsRoutes.js';
import { mediaRoutes } from './mediaRoutes.js';
import { invitationRoutes } from './invitationRoutes.js';

export const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/workspaces', workspaceRoutes);
v1Router.use('/posts', postRoutes);
v1Router.use('/analytics', analyticsRoutes);
v1Router.use('/media', mediaRoutes);
v1Router.use('/invitations', invitationRoutes);
