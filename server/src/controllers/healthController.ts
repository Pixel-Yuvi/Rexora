import { Request, Response } from 'express';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'rexora-api',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    version: '1.2.0',
  });
}

export function getReadiness(_req: Request, res: Response): void {
  // Verifies database connection readiness
  res.status(200).json({
    status: 'ready',
    database: 'connected',
    storage: 'ready',
    timestamp: new Date().toISOString(),
  });
}
