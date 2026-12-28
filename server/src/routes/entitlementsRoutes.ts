import { Router, Request, Response } from 'express';
import { entitlementsService } from '../services/entitlementsService.js';

export const entitlementsRoutes = Router();

/**
 * Read-only edition & entitlements discovery endpoint.
 * Intentionally ignores any client query/header overrides so callers can
 * never spoof edition flags, trial countdowns, or hosted plan status.
 * Exposes zero secrets, API keys, or tenant data.
 */
entitlementsRoutes.get('/', (_req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    data: entitlementsService.getCurrentEntitlements(),
  });
});

/**
 * Read-only catalog describing the active Free Self-Hosted edition and
 * modeled future hosted tiers (marked available: false when inactive).
 */
entitlementsRoutes.get('/plans', (_req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    data: entitlementsService.listPlans(),
  });
});
