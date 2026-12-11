import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { analyticsService } from '../services/analyticsService.js';
import { analyticsAggregator } from '../services/analyticsAggregator.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

const daysQuerySchema = z.coerce.number().int().min(1).max(90).default(7);
const limitQuerySchema = z.coerce.number().int().min(1).max(50).default(5);

export async function getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const summary = await analyticsService.getSummary(workspaceId, req.accessToken);
    res.status(200).json({ data: summary });
  } catch (err) {
    next(err);
  }
}

export async function getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const days = daysQuerySchema.parse(req.query.days);
    const trends = await analyticsService.getTrends(workspaceId, days, req.accessToken);
    res.status(200).json({ data: trends });
  } catch (err) {
    next(err);
  }
}

export async function getBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const breakdown = await analyticsService.getPlatformBreakdown(workspaceId, req.accessToken);
    res.status(200).json({ data: breakdown });
  } catch (err) {
    next(err);
  }
}

export async function getLeaderboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const limit = limitQuerySchema.parse(req.query.limit);
    const leaderboard = await analyticsAggregator.getTopPerformingPosts(
      workspaceId,
      limit,
      req.accessToken,
    );
    res.status(200).json({ data: leaderboard });
  } catch (err) {
    next(err);
  }
}

export async function syncMetrics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const result = await analyticsAggregator.syncWorkspaceMetrics(workspaceId);
    res.status(200).json({ data: result, message: 'Analytics metrics synced successfully' });
  } catch (err) {
    next(err);
  }
}
