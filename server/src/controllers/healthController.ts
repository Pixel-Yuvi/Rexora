import { Request, Response } from 'express';
import { env, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../integrations/supabase.js';
import { logger } from '../utils/logger.js';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'rexora-api',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    version: '1.3.0',
  });
}

export async function getReadiness(req: Request, res: Response): Promise<void> {
  if (!isSupabaseConfigured()) {
    if (env.NODE_ENV === 'production' || process.env.NETLIFY === 'true') {
      res.status(503).json({
        status: 'degraded',
        mode: 'unconfigured',
        database: 'error',
        detail: 'Supabase PostgreSQL configuration is required in production.',
        timestamp: new Date().toISOString(),
      });
      return;
    }
    res.status(200).json({
      status: 'ready',
      mode: 'in-memory-sandbox',
      database: 'connected',
      storage: 'ready',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('workspaces')
      .select('id', { count: 'exact', head: true });
    if (error) {
      logger.error('Readiness database check returned an error', {
        error: error.message,
        code: error.code,
        correlationId: req.correlationId,
      });
      res.status(503).json({
        status: 'degraded',
        mode: 'supabase',
        database: 'error',
        detail: 'Database connectivity check failed.',
        correlationId: req.correlationId,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      status: 'ready',
      mode: 'supabase',
      database: 'connected',
      storage: 'ready',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    logger.error('Readiness check threw unexpected exception', {
      error: err instanceof Error ? err.message : String(err),
      correlationId: req.correlationId,
    });
    res.status(503).json({
      status: 'degraded',
      mode: 'supabase',
      database: 'error',
      detail: 'Database connectivity check failed.',
      correlationId: req.correlationId,
      timestamp: new Date().toISOString(),
    });
  }
}
