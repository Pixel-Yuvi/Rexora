import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { env, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAnon } from '../integrations/supabase.js';

export const ACCESS_COOKIE_NAME = 'rexora_sb_access_token';
export const REFRESH_COOKIE_NAME = 'rexora_sb_refresh_token';

interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  aud?: string | string[];
  iss?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    avatar_url?: string;
    picture?: string;
  };
  app_metadata?: {
    role?: string;
    provider?: string;
  };
  role?: string;
  exp?: number;
}

export function extractCookieValue(
  cookieHeader: string | undefined,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return undefined;
}

export function extractBearerOrCookieToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token && token !== 'demo-token-active-session') return token;
  }
  const cookieToken = extractCookieValue(req.headers.cookie, ACCESS_COOKIE_NAME);
  if (cookieToken && cookieToken !== 'demo-token-active-session') {
    return cookieToken;
  }
  return undefined;
}

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractBearerOrCookieToken(req);

  if (!token) {
    return next(
      new UnauthorizedError('Missing or malformed Authorization header with Bearer token'),
    );
  }

  try {
    const decoded = jwt.verify(token, env.SUPABASE_JWT_SECRET, {
      algorithms: ['HS256'],
    }) as SupabaseJwtPayload;

    if (!decoded || !decoded.sub) {
      return next(new UnauthorizedError('Token payload is invalid or missing subject identifier'));
    }

    // Verify audience & issuer when present (strict for real Supabase tokens).
    // Legacy sandbox tokens signed without these claims are still accepted.
    if (decoded.aud !== undefined) {
      const auds = Array.isArray(decoded.aud) ? decoded.aud : [decoded.aud];
      if (!auds.includes('authenticated')) {
        return next(new UnauthorizedError('Token audience is invalid'));
      }
    }
    if (typeof decoded.iss === 'string' && decoded.iss.length > 0) {
      if (isSupabaseConfigured() && !decoded.iss.startsWith(env.SUPABASE_URL)) {
        return next(new UnauthorizedError('Token issuer is invalid'));
      }
    }

    const providerRaw = decoded.app_metadata?.provider;
    const provider = providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';

    req.user = {
      id: decoded.sub,
      email: (decoded.email || '').toLowerCase(),
      fullName:
        decoded.user_metadata?.full_name ||
        decoded.user_metadata?.name ||
        decoded.email?.split('@')[0] ||
        'Rexora User',
      avatarUrl: decoded.user_metadata?.avatar_url || decoded.user_metadata?.picture,
      provider,
    };
    req.accessToken = token;
    return next();
  } catch (err) {
    // Fallback to live Supabase GoTrue verification (asymmetric JWKS / ES256 / external session)
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAnon();
        const { data, error } = await supabase.auth.getUser(token);
        if (!error && data?.user) {
          const providerRaw = data.user.app_metadata?.provider;
          const provider =
            providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';
          req.user = {
            id: data.user.id,
            email: (data.user.email || '').toLowerCase(),
            fullName:
              (data.user.user_metadata?.full_name as string | undefined) ||
              (data.user.user_metadata?.name as string | undefined) ||
              data.user.email?.split('@')[0] ||
              'Rexora User',
            avatarUrl:
              (data.user.user_metadata?.avatar_url as string | undefined) ||
              (data.user.user_metadata?.picture as string | undefined),
            provider,
          };
          req.accessToken = token;
          return next();
        }
      } catch {
        // Fall through to standard JWT error handling
      }
    }

    if (err instanceof jwt.TokenExpiredError) {
      return next(
        new UnauthorizedError('Authentication token has expired. Please refresh your session.'),
      );
    }
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new UnauthorizedError('Authentication token signature is invalid or tampered.'));
    }
    return next(new UnauthorizedError('Failed to verify authentication credentials'));
  }
}
