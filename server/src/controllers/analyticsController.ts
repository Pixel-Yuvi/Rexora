import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analyticsService.js';

export async function getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const summary = await analyticsService.getSummary(workspaceId);
    res.status(200).json({ data: summary });
  } catch (err) {
    next(err);
  }
}

export async function getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 7;
    const trends = await analyticsService.getTrends(workspaceId, days);
    res.status(200).json({ data: trends });
  } catch (err) {
    next(err);
  }
}

export async function getBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const breakdown = await analyticsService.getPlatformBreakdown(workspaceId);
    res.status(200).json({ data: breakdown });
  } catch (err) {
    next(err);
  }
}
