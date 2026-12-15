import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authService, OAuthIdentityProvider } from '../services/authService.js';
import { workspaceService } from '../services/workspaceService.js';
import { allowedOrigins, env, isSupabaseConfigured } from '../config/env.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  extractBearerOrCookieToken,
  extractCookieValue,
} from '../middlewares/authMiddleware.js';
import { getSupabaseAdmin, getSupabaseAnon } from '../integrations/supabase.js';
import { BadRequestError, UnauthorizedError } from '../utils/problemDetails.js';

function computeTokenMaxAgeMs(token: string, fallbackSeconds = 3600): number {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  if (decoded?.exp) {
    const remainingMs = decoded.exp * 1000 - Date.now();
    if (remainingMs > 0) return remainingMs;
  }
  return fallbackSeconds * 1000;
}

function setAuthCookies(
  res: Response,
  accessToken?: string,
  refreshToken?: string,
  expiresInSeconds = 3600,
): void {
  if (!accessToken) return;
  const isSecure = env.NODE_ENV === 'production' || process.env.NETLIFY === 'true';
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    path: '/',
    maxAge: computeTokenMaxAgeMs(accessToken, expiresInSeconds),
  });
  if (refreshToken) {
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecure,
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
  }
}

function clearAuthCookies(res: Response): void {
  const isSecure = env.NODE_ENV === 'production' || process.env.NETLIFY === 'true';
  res.clearCookie(ACCESS_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    path: '/',
  });
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    path: '/',
  });
}

function stripRefreshTokenForCookieResponse<T extends { refreshToken?: string }>(
  payload: T,
): Omit<T, 'refreshToken'> {
  const { refreshToken: _omitted, ...safe } = payload;
  return safe;
}

/**
 * Returns the candidate origin only when it is on the allowlist, otherwise the safe fallback.
 * Used before redirecting, so a tampered OAuth state cannot bounce a user to another site.
 */
function resolveTrustedOrigin(candidate: string | undefined, fallback: string): string {
  if (typeof candidate !== 'string' || candidate.length === 0) return fallback;
  const trimmed = candidate.replace(/\/$/, '');
  return allowedOrigins.includes(trimmed) ? trimmed : fallback;
}

function resolvePublicOrigin(req: Request): string {
  if (env.PUBLIC_APP_URL) return env.PUBLIC_APP_URL.replace(/\/$/, '');
  if (process.env.URL) return process.env.URL.replace(/\/$/, '');

  const rawProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim();
  const proto =
    rawProto === 'http' || rawProto === 'https'
      ? rawProto
      : req.protocol === 'https'
        ? 'https'
        : 'http';
  const rawHost = ((req.headers['x-forwarded-host'] as string | undefined) || req.get('host') || '')
    .split(',')[0]
    ?.trim();

  if (rawHost && /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    const candidate = `${proto}://${rawHost}`;
    if (allowedOrigins.includes(candidate)) {
      return candidate;
    }
  }
  return allowedOrigins[0] || 'http://localhost:5173';
}

export async function getAuthProviders(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const status = await authService.getLiveProvidersStatus();
    res.status(200).json(status);
  } catch (err) {
    next(err);
  }
}

export async function signIn(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, rememberMe } = req.body;
    const result = await authService.signIn(email, password, rememberMe);
    if (result.twoFactorRequired) {
      res.status(200).json(
        stripRefreshTokenForCookieResponse({
          ...result,
          accessStatus: 'approved',
          membership: null,
        }),
      );
      return;
    }
    const access = await workspaceService.resolveUserAccess(result.user, result.accessToken);
    setAuthCookies(res, result.accessToken, result.refreshToken, result.expiresIn);
    res.status(200).json(stripRefreshTokenForCookieResponse({ ...result, ...access }));
  } catch (err) {
    next(err);
  }
}

export async function challengeTwoFactor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { pendingToken, token, rememberMe } = req.body;
    const result = await authService.challengeTwoFactor(pendingToken, token, rememberMe);
    const access = await workspaceService.resolveUserAccess(result.user, result.accessToken);
    setAuthCookies(res, result.accessToken, result.refreshToken, result.expiresIn);
    res.status(200).json(stripRefreshTokenForCookieResponse({ ...result, ...access }));
  } catch (err) {
    next(err);
  }
}

export async function signUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, fullName } = req.body;
    const result = await authService.signUp(email, password, fullName);
    if (result.requiresEmailConfirmation || !result.accessToken) {
      res.status(201).json(
        stripRefreshTokenForCookieResponse({
          ...result,
          accessStatus: 'pending_approval',
          membership: null,
        }),
      );
      return;
    }
    const access = await workspaceService.resolveUserAccess(result.user, result.accessToken);
    setAuthCookies(res, result.accessToken, result.refreshToken, result.expiresIn);
    res.status(201).json(stripRefreshTokenForCookieResponse({ ...result, ...access }));
  } catch (err) {
    next(err);
  }
}

export async function refreshAuthSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const refreshToken =
      (typeof req.body?.refreshToken === 'string' && req.body.refreshToken.trim()) ||
      extractCookieValue(req.headers.cookie, REFRESH_COOKIE_NAME);
    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token is missing');
    }
    const result = await authService.refreshSession(refreshToken);
    const access = await workspaceService.resolveUserAccess(result.user, result.accessToken);
    setAuthCookies(res, result.accessToken, result.refreshToken, result.expiresIn);
    res.status(200).json(stripRefreshTokenForCookieResponse({ ...result, ...access }));
  } catch (err) {
    clearAuthCookies(res);
    next(err);
  }
}

export async function signOut(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractBearerOrCookieToken(req);
    if (token && isSupabaseConfigured()) {
      try {
        await getSupabaseAdmin().auth.admin.signOut(token);
      } catch {
        // Non-fatal: still clear HTTP-only session cookies
      }
    }
    clearAuthCookies(res);
    res.status(200).json({ message: 'Signed out successfully' });
  } catch (err) {
    next(err);
  }
}

export async function sendMagicLink(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email } = req.body;
    const origin = resolvePublicOrigin(req);
    const result = await authService.sendMagicLink(email, `${origin}/auth/callback`);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function requestPasswordReset(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email } = req.body;
    const origin = resolvePublicOrigin(req);
    const result = await authService.requestPasswordReset(
      email,
      `${origin}/auth/callback?type=recovery`,
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updatePassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { password } = req.body;
    const result = await authService.updatePassword(req.user.id, password);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function startOAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const provider = req.params.provider as OAuthIdentityProvider;
  const appOrigin = resolvePublicOrigin(req);
  const formatJson = req.query.format === 'json';

  try {
    if (provider !== 'google' && provider !== 'github') {
      throw new BadRequestError(
        `Unsupported OAuth login provider '${provider}'. Allowed: google, github.`,
      );
    }

    const intent = req.query.intent === 'authorize' ? 'authorize' : 'login';
    const { authorizationUrl, mode } = await authService.buildOAuthAuthorizationUrl({
      provider,
      appOrigin,
      intent,
    });

    if (formatJson) {
      res.status(200).json({ authorizationUrl, mode, provider });
      return;
    }

    res.redirect(302, authorizationUrl);
  } catch (err) {
    if (!formatJson && err instanceof Error) {
      res.redirect(302, `${appOrigin}/login?oauth_error=${encodeURIComponent(err.message)}`);
      return;
    }
    next(err);
  }
}

export async function oauthCallback(req: Request, res: Response): Promise<void> {
  const provider = req.params.provider as OAuthIdentityProvider;
  const appOrigin = resolvePublicOrigin(req);

  try {
    if (provider !== 'google' && provider !== 'github') {
      throw new BadRequestError(`Unsupported OAuth provider '${provider}'.`);
    }

    const oauthErr = (req.query.error_description as string) || (req.query.error as string);
    if (oauthErr) {
      res.redirect(302, `${appOrigin}/login?oauth_error=${encodeURIComponent(oauthErr)}`);
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    if (!code || !state) {
      throw new BadRequestError('Missing authorization code or state parameter.');
    }

    const result = await authService.handleOAuthCallback({ provider, code, state });
    const targetOrigin = resolveTrustedOrigin(result.appOrigin, appOrigin);
    res.redirect(
      302,
      `${targetOrigin}/auth/callback?auth_code=${encodeURIComponent(result.authCode)}&provider=${result.provider}&intent=${result.intent}`,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OAuth login failed';
    res.redirect(302, `${appOrigin}/login?oauth_error=${encodeURIComponent(message)}`);
  }
}

export async function exchangeOAuthCode(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { authCode } = req.body;
    const result = await authService.exchangeOAuthCode(authCode);
    if (result.twoFactorRequired) {
      res.status(200).json(
        stripRefreshTokenForCookieResponse({
          ...result,
          accessStatus: 'approved',
          membership: null,
        }),
      );
      return;
    }
    const access = await workspaceService.resolveUserAccess(result.user, result.accessToken);
    setAuthCookies(res, result.accessToken, result.refreshToken, result.expiresIn);
    res.status(200).json(stripRefreshTokenForCookieResponse({ ...result, ...access }));
  } catch (err) {
    next(err);
  }
}

export async function verifySupabaseSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { accessToken, refreshToken } = req.body;
    const user = await authService.resolveExternalBearerToken(accessToken);
    if (await authService.hasEnabledTwoFactor(user.id)) {
      const twoFactorToken = authService.issueTwoFactorChallengeToken(user, false, {
        accessToken,
        refreshToken,
        expiresIn: 3600,
      });
      res.status(200).json({
        accessToken: '',
        expiresIn: 0,
        user,
        twoFactorRequired: true,
        twoFactorToken,
        message: 'Two-factor authentication code required to continue.',
        accessStatus: 'approved',
        membership: null,
      });
      return;
    }
    const access = await workspaceService.resolveUserAccess(user, accessToken);
    setAuthCookies(res, accessToken, refreshToken, 3600);
    res.status(200).json({
      accessToken,
      expiresIn: 3600,
      user,
      ...access,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAuthSession(req: Request, res: Response): Promise<void> {
  const token = extractBearerOrCookieToken(req);
  const refreshToken = extractCookieValue(req.headers.cookie, REFRESH_COOKIE_NAME);

  const unauthenticatedPayload = {
    authenticated: false,
    user: null,
    accessStatus: 'approved',
    membership: null,
  };

  if (token) {
    try {
      let resolvedUser: Awaited<ReturnType<typeof authService.getUserById>> = null;
      let resolvedEmail = '';
      let sub = '';

      try {
        const decoded = jwt.verify(token, env.SUPABASE_JWT_SECRET, { algorithms: ['HS256'] }) as {
          sub?: string;
          email?: string;
          user_metadata?: {
            full_name?: string;
            name?: string;
            avatar_url?: string;
            picture?: string;
          };
          app_metadata?: { provider?: string };
        };
        if (decoded?.sub) {
          sub = decoded.sub;
          resolvedEmail = (decoded.email || '').toLowerCase();
          resolvedUser = (await authService.getUserById(decoded.sub, token)) || {
            id: decoded.sub,
            email: resolvedEmail,
            fullName:
              decoded.user_metadata?.full_name ||
              decoded.user_metadata?.name ||
              resolvedEmail.split('@')[0] ||
              'Rexora User',
            avatarUrl: decoded.user_metadata?.avatar_url || decoded.user_metadata?.picture,
            provider:
              decoded.app_metadata?.provider === 'google' ||
              decoded.app_metadata?.provider === 'github'
                ? decoded.app_metadata.provider
                : 'email',
          };
        }
      } catch {
        if (isSupabaseConfigured()) {
          const supabase = getSupabaseAnon();
          const { data } = await supabase.auth.getUser(token);
          if (data?.user) {
            sub = data.user.id;
            resolvedEmail = (data.user.email || '').toLowerCase();
            resolvedUser = (await authService.getUserById(sub, token)) || {
              id: sub,
              email: resolvedEmail,
              fullName:
                (data.user.user_metadata?.full_name as string | undefined) ||
                resolvedEmail.split('@')[0] ||
                'Rexora User',
              avatarUrl: data.user.user_metadata?.avatar_url as string | undefined,
              provider: 'email',
            };
          }
        }
      }

      if (resolvedUser && sub) {
        const access = await workspaceService.resolveUserAccess(resolvedUser, token);
        res.status(200).json({ authenticated: true, user: resolvedUser, ...access });
        return;
      }
    } catch {
      // fall through to refresh attempt
    }
  }

  if (refreshToken) {
    try {
      const refreshed = await authService.refreshSession(refreshToken);
      const access = await workspaceService.resolveUserAccess(
        refreshed.user,
        refreshed.accessToken,
      );
      setAuthCookies(res, refreshed.accessToken, refreshed.refreshToken, refreshed.expiresIn);
      res.status(200).json({ authenticated: true, user: refreshed.user, ...access });
      return;
    } catch {
      clearAuthCookies(res);
    }
  }

  res.status(200).json(unauthenticatedPayload);
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError('User session expired or unauthenticated');
    }
    const storedUser = await authService.getUserById(req.user.id, req.accessToken);
    const user = storedUser || req.user;
    const access = await workspaceService.resolveUserAccess(user, req.accessToken);
    res.status(200).json({ user, ...access });
  } catch (err) {
    next(err);
  }
}

export async function updateMyProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const updated = await authService.updateProfile(req.user.id, req.body, req.accessToken);
    res.status(200).json({ user: updated });
  } catch (err) {
    next(err);
  }
}

export async function setupTwoFactor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const result = await authService.setupTwoFactor(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyTwoFactor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { token } = req.body;
    const result = await authService.verifyTwoFactor(req.user.id, token);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function disableTwoFactor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { token } = req.body;
    const result = await authService.disableTwoFactor(req.user.id, token);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function requestAccountDeletion(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { reason } = req.body;
    const result = await authService.requestAccountDeletion(req.user.id, reason);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function cancelAccountDeletion(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const result = await authService.cancelAccountDeletion(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
