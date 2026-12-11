import { Router } from 'express';
import { z } from 'zod';
import {
  exchangeOAuthCode,
  getAuthProviders,
  getAuthSession,
  getMe,
  oauthCallback,
  refreshAuthSession,
  requestPasswordReset,
  sendMagicLink,
  signIn,
  signOut,
  signUp,
  startOAuth,
  updateMyProfile,
  updatePassword,
  verifySupabaseSession,
} from '../controllers/authController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';

export const authRoutes = Router();

const signInSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signUpSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
});

const magicLinkSchema = z.object({
  email: z.string().email('Valid email / Gmail address is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10).optional(),
});

const passwordResetSchema = z.object({
  email: z.string().email('Valid email address is required'),
});

const passwordUpdateSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  avatarUrl: z.string().trim().url().max(500).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  preferredTheme: z.enum(['dark', 'light', 'system']).optional(),
  uiPreferences: z.record(z.string(), z.unknown()).optional(),
});

const oauthExchangeSchema = z.object({
  authCode: z.string().min(10, 'Authorization exchange code is required'),
});

const supabaseSessionSchema = z.object({
  accessToken: z.string().min(10, 'Supabase access token is required'),
  refreshToken: z.string().optional(),
});

authRoutes.get('/providers', getAuthProviders);
authRoutes.get('/session', getAuthSession);
authRoutes.post('/sign-in', authRateLimiter, validateRequest({ body: signInSchema }), signIn);
authRoutes.post('/sign-up', authRateLimiter, validateRequest({ body: signUpSchema }), signUp);
authRoutes.post(
  '/refresh',
  authRateLimiter,
  validateRequest({ body: refreshSchema }),
  refreshAuthSession,
);
authRoutes.post('/sign-out', signOut);
authRoutes.post(
  '/magic-link',
  authRateLimiter,
  validateRequest({ body: magicLinkSchema }),
  sendMagicLink,
);
authRoutes.post(
  '/password-reset',
  authRateLimiter,
  validateRequest({ body: passwordResetSchema }),
  requestPasswordReset,
);
authRoutes.post(
  '/password-update',
  authMiddleware,
  validateRequest({ body: passwordUpdateSchema }),
  updatePassword,
);
authRoutes.get('/oauth/:provider', startOAuth);
authRoutes.get('/oauth/:provider/callback', oauthCallback);
authRoutes.post(
  '/oauth/exchange',
  authRateLimiter,
  validateRequest({ body: oauthExchangeSchema }),
  exchangeOAuthCode,
);
authRoutes.post(
  '/supabase/session',
  authRateLimiter,
  validateRequest({ body: supabaseSessionSchema }),
  verifySupabaseSession,
);
authRoutes.get('/me', authMiddleware, getMe);
authRoutes.get('/profile', authMiddleware, getMe);
authRoutes.patch(
  '/profile',
  authMiddleware,
  validateRequest({ body: updateProfileSchema }),
  updateMyProfile,
);
