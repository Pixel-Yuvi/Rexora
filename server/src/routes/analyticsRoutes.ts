import { Router } from 'express';
import {
  getSummary,
  getTrends,
  getBreakdown,
  getLeaderboard,
  syncMetrics,
} from '../controllers/analyticsController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';

export const analyticsRoutes = Router();

analyticsRoutes.get(
  '/summary',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getSummary,
);

analyticsRoutes.get(
  '/trends',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getTrends,
);

analyticsRoutes.get(
  '/breakdown',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getBreakdown,
);

analyticsRoutes.get(
  '/leaderboard',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  getLeaderboard,
);

analyticsRoutes.post(
  '/sync',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst']),
  syncMetrics,
);
