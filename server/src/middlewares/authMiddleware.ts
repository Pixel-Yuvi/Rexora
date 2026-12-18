import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../utils/problemDetails.js';
import { allowedOrigins, env, isSupabaseConfigured } from '../config/env.js';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { getSupabaseAnon } from '../integrations/supabase.js';
import {
  getAuthSessionRevocationRepository,
  getTwoFactorRepository,
} from '../database/persistentRepositories.js';

async function enforceExternalTokenMfa(userId: string, token: string): Promise<boolean> {
  const twoFactor = await getTwoFactorRepository().getActiveByUserId(userId);
  if (twoFactor?.status !== 'enabled') {
    return true;
  }
  const marker = `mfa-ok:${createHash('sha256').update(token).digest('hex')}`;
  return getAuthSessionRevocationRepository().isTokenRevoked(marker);
}

import { AuthUser } from '../types/auth.js';

export const ACCESS_COOKIE_NAME = 'rexora_sb_access_token';
export const REFRESH_COOKIE_NAME = 'rexora_sb_refresh_token';

interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  jti?: string;
  type?: string;
  purpose?: string;
  sessionEpoch?: number;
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
  iat?: number;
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

export const CSRF_COOKIE_NAME = 'rexora_csrf_token';
export const CSRF_HEADER_NAME = 'x-csrf-token';

const CSRF_SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function hasBearerToken(req: Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.substring(7).trim();
  return Boolean(token) && token !== 'demo-token-active-session';
}

function timingSafeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  return aBuf.length === bBuf.length && timingSafeEqual(aBuf, bBuf);
}

export function issueCsrfToken(req: Request, res: Response): string {
  const existing = extractCookieValue(req.headers.cookie, CSRF_COOKIE_NAME);
  if (existing) return existing;
  const token = randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production' || process.env.NETLIFY === 'true',
    path: '/',
  });
  return token;
}

function ensureCsrfCookie(req: Request, res: Response): void {
  if (!extractCookieValue(req.headers.cookie, CSRF_COOKIE_NAME)) {
    issueCsrfToken(req, res);
  }
}

function originOf(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return undefined;
  try {
    return new URL(raw).origin;
  } catch {
    return undefined;
  }
}

function isTrustedOrigin(origin: string | undefined, req: Request): boolean {
  if (!origin || origin === 'null') return false;
  if (allowedOrigins.includes(origin)) return true;
  const forwardedHost = req.headers['x-forwarded-host'];
  const host =
    (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.get('host');
  if (!host) return false;
  const forwardedProto = req.headers['x-forwarded-proto'];
  const protoRaw = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto;
  const proto = protoRaw?.split(',')[0]?.trim() || req.protocol || 'http';
  return origin === `${proto}://${host}`;
}

/**
 * CSRF validation for cookie-authenticated requests (SEC-E-003).
 * Bearer-token requests are exempt (not ambient credentials). Cookie-authenticated
 * state-changing requests must present a matching double-submit token
 * (X-CSRF-Token header vs rexora_csrf_token cookie) or carry a trusted
 * Origin/Referer (browsers always send Origin on POST). Requests with no
 * Origin/Referer/fetch metadata (non-browser clients) pass the fetch-site
 * fallback only when not explicitly cross-site.
 */
export function validateCsrfToken(req: Request): boolean {
  if (CSRF_SAFE_METHODS.has(req.method.toUpperCase())) return true;
  if (hasBearerToken(req)) return true;

  const headerToken = req.headers[CSRF_HEADER_NAME];
  const headerValue = Array.isArray(headerToken) ? headerToken[0] : headerToken;
  const cookieToken = extractCookieValue(req.headers.cookie, CSRF_COOKIE_NAME);
  if (headerValue && cookieToken && timingSafeEqualString(headerValue, cookieToken)) {
    return true;
  }

  const origin = originOf(req.headers.origin);
  if (origin) return isTrustedOrigin(origin, req);

  const referer = originOf(req.headers.referer);
  if (referer) return isTrustedOrigin(referer, req);

  return req.headers['sec-fetch-site'] !== 'cross-site';
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (!validateCsrfToken(req)) {
    return next(
      new ForbiddenError(
        'CSRF validation failed: missing or invalid CSRF token for cookie-authenticated request.',
      ),
    );
  }
  if (CSRF_SAFE_METHODS.has(req.method.toUpperCase())) {
    ensureCsrfCookie(req, res);
  }
  return next();
}

function tokenRevocationKey(token: string): string {
  return `revoked:${createHash('sha256').update(token).digest('hex')}`;
}

export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const revocationRepo = getAuthSessionRevocationRepository();

  try {
    const decoded = jwt.verify(token, env.SUPABASE_JWT_SECRET, {
      algorithms: ['HS256'],
    }) as SupabaseJwtPayload;

    if (!decoded || !decoded.sub) {
      throw new UnauthorizedError('Token payload is invalid or missing subject identifier');
    }

    if (decoded.type === 'refresh' || decoded.purpose === '2fa_challenge') {
      throw new UnauthorizedError('Token type is not valid for API authentication');
    }
    if (decoded.type !== undefined && decoded.type !== 'access') {
      throw new UnauthorizedError('Token type is not valid for API authentication');
    }

    if (decoded.aud !== undefined) {
      const auds = Array.isArray(decoded.aud) ? decoded.aud : [decoded.aud];
      if (!auds.includes('authenticated')) {
        throw new UnauthorizedError('Token audience is invalid');
      }
    } else if (isSupabaseConfigured()) {
      throw new UnauthorizedError('Token audience claim is missing');
    }

    if (typeof decoded.iss === 'string' && decoded.iss.length > 0) {
      const isAppIssuer = decoded.iss === 'rexora-api';
      if (isSupabaseConfigured() && !isAppIssuer && !decoded.iss.startsWith(env.SUPABASE_URL)) {
        throw new UnauthorizedError('Token issuer is invalid');
      }
      if (isSupabaseConfigured() && !isAppIssuer && decoded.iss.startsWith(env.SUPABASE_URL)) {
        const mfaOk = await enforceExternalTokenMfa(decoded.sub, token);
        if (!mfaOk) {
          throw new UnauthorizedError(
            'Two-factor authentication verification is required for this session.',
          );
        }
      }
    } else if (isSupabaseConfigured()) {
      throw new UnauthorizedError('Token issuer claim is missing');
    }

    if (decoded.jti && (await revocationRepo.isTokenRevoked(decoded.jti))) {
      throw new UnauthorizedError('Session token has been revoked. Please sign in again.');
    }
    if (await revocationRepo.isTokenRevoked(tokenRevocationKey(token))) {
      throw new UnauthorizedError('Session token has been revoked. Please sign in again.');
    }
    if (typeof decoded.sessionEpoch === 'number') {
      const currentEpoch = await revocationRepo.getSessionEpoch(decoded.sub);
      if (decoded.sessionEpoch < currentEpoch) {
        throw new UnauthorizedError('Session invalidated by security update. Please sign in again.');
      }
    } else if (typeof decoded.iat === 'number') {
      const epochRecord = await revocationRepo.getSessionEpochRecord(decoded.sub);
      if (epochRecord.epoch > 1 && decoded.iat * 1000 < epochRecord.updatedAtMs) {
        throw new UnauthorizedError('Session invalidated by security update. Please sign in again.');
      }
    }

    const providerRaw = decoded.app_metadata?.provider;
    const provider = providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';

    return {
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
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      throw err;
    }

    // Fallback to live Supabase GoTrue verification ONLY for asymmetric external tokens
    // (never for expired tokens or invalid HS256 signatures).
    const isAsymmetricAlg =
      err instanceof jwt.JsonWebTokenError && err.message === 'invalid algorithm';
    if (isSupabaseConfigured() && isAsymmetricAlg) {
      if (await revocationRepo.isTokenRevoked(tokenRevocationKey(token))) {
        throw new UnauthorizedError('Session token has been revoked. Please sign in again.');
      }
      try {
        const supabase = getSupabaseAnon();
        const { data, error } = await supabase.auth.getUser(token);
        if (!error && data?.user) {
          const unverified = jwt.decode(token) as { iat?: number } | null;
          if (typeof unverified?.iat === 'number') {
            const epochRecord = await revocationRepo.getSessionEpochRecord(data.user.id);
            if (epochRecord.epoch > 1 && unverified.iat * 1000 < epochRecord.updatedAtMs) {
              throw new UnauthorizedError(
                'Session invalidated by security update. Please sign in again.',
              );
            }
          }
          const mfaOk = await enforceExternalTokenMfa(data.user.id, token);
          if (!mfaOk) {
            throw new UnauthorizedError(
              'Two-factor authentication verification is required for this session.',
            );
          }
          const providerRaw = data.user.app_metadata?.provider;
          const provider =
            providerRaw === 'google' || providerRaw === 'github' ? providerRaw : 'email';
          return {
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
        }
      } catch (fallbackErr) {
        if (fallbackErr instanceof UnauthorizedError) {
          throw fallbackErr;
        }
      }
    }

    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Authentication token has expired. Please refresh your session.');
    }
    if (err instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedError('Authentication token signature is invalid or tampered.');
    }
    throw new UnauthorizedError('Failed to verify authentication credentials');
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractBearerOrCookieToken(req);

  if (!token) {
    return next(
      new UnauthorizedError('Missing or malformed Authorization header with Bearer token'),
    );
  }

  if (!hasBearerToken(req) && !validateCsrfToken(req)) {
    return next(
      new ForbiddenError(
        'CSRF validation failed: missing or invalid CSRF token for cookie-authenticated request.',
      ),
    );
  }

  try {
    req.user = await verifyAccessToken(token);
    req.accessToken = token;
    ensureCsrfCookie(req, res);
    return next();
  } catch (err) {
    return next(err);
  }
}
