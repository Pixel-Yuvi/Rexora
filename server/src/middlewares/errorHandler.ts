import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/problemDetails.js';
import { SocialIntegrationError } from '../integrations/core/integrationErrors.js';
import { logger } from '../utils/logger.js';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const instance = req.originalUrl || req.url;

  if (err instanceof HttpError) {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(err.status).json(err.toProblemDetails(instance));
    return;
  }

  if (err instanceof SocialIntegrationError) {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(err.statusCode).json({
      type: `https://api.rexora.io/errors/${err.statusCode}`,
      title: err.statusCode === 501 ? 'Not Implemented' : 'Social Integration Error',
      status: err.statusCode,
      detail: err.message,
      instance,
      code: err.code,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // SyntaxError from body-parser (invalid JSON)
  if ('type' in err && (err as { type: string }).type === 'entity.parse.failed') {
    res.setHeader('Content-Type', 'application/problem+json');
    res.status(400).json({
      type: 'https://api.rexora.io/errors/invalid-json',
      title: 'Bad Request',
      status: 400,
      detail: 'Request body contains malformed JSON syntax.',
      instance,
      code: 'INVALID_JSON',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Unhandled / Internal Server Error
  logger.error('Unhandled internal exception', {
    error: err.message,
    stack: err.stack,
    instance,
    correlationId: req.correlationId,
  });

  res.setHeader('Content-Type', 'application/problem+json');
  res.status(500).json({
    type: 'https://api.rexora.io/errors/internal-server-error',
    title: 'Internal Server Error',
    status: 500,
    detail: 'An unexpected internal server error occurred. Please contact support.',
    instance,
    code: 'INTERNAL_SERVER_ERROR',
    timestamp: new Date().toISOString(),
  });
}
