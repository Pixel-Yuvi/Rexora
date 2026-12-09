import rateLimit, { type Store } from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Shared RateLimitStoreAdapter abstraction (Phase B8).
 * In single-instance or serverless isolate mode without external Redis/Upstash configured,
 * express-rate-limit uses per-isolate MemoryStore. Pass a Redis/Upstash Store factory
 * once REDIS_URL / UPSTASH_REDIS_REST_URL is provisioned in Phase C.
 */
export interface RateLimitStoreFactory {
  createStore(prefix: string): Store | undefined;
}

class MemoryFallbackStoreFactory implements RateLimitStoreFactory {
  createStore(_prefix: string): Store | undefined {
    return undefined; // Uses express-rate-limit default per-isolate MemoryStore
  }
}

let activeStoreFactory: RateLimitStoreFactory = new MemoryFallbackStoreFactory();

export function setRateLimitStoreFactory(factory: RateLimitStoreFactory): void {
  activeStoreFactory = factory;
}

export const standardRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  store: activeStoreFactory.createStore('rl:std:'),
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
  store: activeStoreFactory.createStore('rl:ai:'),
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
  store: activeStoreFactory.createStore('rl:auth:'),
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
