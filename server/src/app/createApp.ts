import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { allowedOrigins, env } from '../config/env.js';
import { requestLogger } from '../middlewares/requestLogger.js';
import { errorHandler } from '../middlewares/errorHandler.js';
import { standardRateLimiter } from '../middlewares/rateLimiter.js';
import { healthRoutes } from '../routes/healthRoutes.js';
import { v1Router } from '../routes/v1Router.js';
import { NotFoundError } from '../utils/problemDetails.js';

export function createApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  // 1. Enterprise Security Headers (aligned with next.config.mjs & netlify.toml).
  // This server answers with JSON only, so the strictest policy is safe in every environment.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'none'"],
          baseUri: ["'none'"],
          formAction: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      xFrameOptions: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: { maxAge: 31536000, includeSubDomains: true, preload: true },
    }),
  );

  // 2. CORS Whitelisting
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);
        if (
          (env.NODE_ENV !== 'production' && allowedOrigins.includes('*')) ||
          allowedOrigins.includes(origin)
        ) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked for unauthorized origin: ${origin}`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Workspace-ID',
        'X-Correlation-ID',
        'X-CSRF-Token',
      ],
    }),
  );

  // 3. Body Parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: false, limit: '10mb' }));

  // 4. Request Logging & Correlation ID
  app.use(requestLogger);

  // 5. System Health & Readiness (unthrottled, unauthenticated for probes)
  app.use(healthRoutes);
  app.use('/api', healthRoutes);

  // 6. API v1 Routing with Standard Rate Limiting
  app.use('/api/v1', standardRateLimiter, v1Router);

  // 7. 404 Handler for Unmatched Routes
  app.use((req, _res, next) => {
    next(new NotFoundError(`Endpoint not found: ${req.method} ${req.originalUrl || req.url}`));
  });

  // 8. Centralized RFC 7807 Error Handler
  app.use(errorHandler);

  return app;
}
