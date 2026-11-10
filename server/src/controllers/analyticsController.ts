import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analyticsService.js';
import { analyticsAggregator } from '../services/analyticsAggregator.js';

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

export async function getLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 5;
    const leaderboard = await analyticsAggregator.getTopPerformingPosts(workspaceId, limit);
    res.status(200).json({ data: leaderboard });
  } catch (err) {
    next(err);
  }
}

export async function syncMetrics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
    const result = await analyticsAggregator.syncWorkspaceMetrics(workspaceId);
    res.status(200).json({ data: result, message: 'Analytics metrics synced successfully' });
  } catch (err) {
    next(err);
  }
}
