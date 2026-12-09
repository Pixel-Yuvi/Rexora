import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { workspaceRoutes } from './workspaceRoutes.js';
import { postRoutes } from './postRoutes.js';
import { analyticsRoutes } from './analyticsRoutes.js';
import { mediaRoutes } from './mediaRoutes.js';
import { invitationRoutes } from './invitationRoutes.js';
import socialAuthRoutes from './socialAuthRoutes.js';
import commentRoutes from './commentRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import chatRoutes from './chatRoutes.js';
import { aiRoutes } from './aiRoutes.js';
import { mcpRoutes } from './mcpRoutes.js';

export const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/workspaces', workspaceRoutes);
v1Router.use('/posts', postRoutes);
v1Router.use('/analytics', analyticsRoutes);
v1Router.use('/media', mediaRoutes);
v1Router.use('/invitations', invitationRoutes);
v1Router.use('/ai', aiRoutes);
v1Router.use('/mcp', mcpRoutes);
v1Router.use('/', socialAuthRoutes);
v1Router.use('/', commentRoutes);
v1Router.use('/', notificationRoutes);
v1Router.use('/', chatRoutes);
