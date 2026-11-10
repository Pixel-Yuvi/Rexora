import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { env } from '../config/env.js';
import { AuthUser } from '../types/auth.js';

interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
  app_metadata?: {
    role?: string;
  };
  role?: string;
  exp?: number;
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or malformed Authorization header with Bearer token');
  }

  const token = authHeader.substring(7).trim();

  if (!token) {
    throw new UnauthorizedError('Bearer token is empty');
  }

  try {
    // Verify JWT with Supabase JWT Secret
    const decoded = jwt.verify(token, env.SUPABASE_JWT_SECRET) as SupabaseJwtPayload;

    if (!decoded || !decoded.sub) {
      throw new UnauthorizedError('Token payload is invalid or missing subject identifier');
    }

    const user: AuthUser = {
      id: decoded.sub,
      email: decoded.email || 'user@rexora.io',
      fullName: decoded.user_metadata?.full_name || decoded.email?.split('@')[0] || 'Rexora User',
      avatarUrl: decoded.user_metadata?.avatar_url,
    };

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Authentication token has expired. Please refresh your session.');
    }
    if (err instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedError('Authentication token signature is invalid or tampered.');
    }
    throw new UnauthorizedError('Failed to verify authentication credentials');
  }
}
