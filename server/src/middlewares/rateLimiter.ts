import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

// shortcut: per-isolate MemoryStore (express-rate-limit default). Multi-instance
// deployments need a shared Redis/Upstash store passed via `store:` below — see B-14.

export const standardRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(429).json({
      type: 'https://api.rexora.io/errors/too-many-requests',
      title: 'Too Many Requests',
      status: 429,
      detail: 'Rate limit quota exceeded. Please slow down your requests.',
      instance: req.originalUrl || req.url,
      code: 'RATE_LIMIT_EXCEEDED',
      timestamp: new Date().toISOString(),
    });
  },
});

export const freeAiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(429).json({
      type: 'https://api.rexora.io/errors/too-many-requests',
      title: 'Too Many Requests',
      status: 429,
      detail: 'Free AI drafting quota exceeded for this minute. Please retry shortly.',
      instance: req.originalUrl || req.url,
      code: 'FREE_AI_RATE_LIMIT_EXCEEDED',
      timestamp: new Date().toISOString(),
    });
  },
});

export const authRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(429).json({
      type: 'https://api.rexora.io/errors/too-many-requests',
      title: 'Too Many Requests',
      status: 429,
      detail: 'Too many authentication attempts. Please try again after 60 seconds.',
      instance: req.originalUrl || req.url,
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      timestamp: new Date().toISOString(),
    });
  },
});
