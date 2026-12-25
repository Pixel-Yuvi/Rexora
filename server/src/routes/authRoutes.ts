import { Router } from 'express';
import { z } from 'zod';
import {
  cancelAccountDeletion,
  challengeTwoFactor,
  disableTwoFactor,
  exchangeOAuthCode,
  getAuthProviders,
  getAuthSession,
  getMe,
  oauthCallback,
  refreshAuthSession,
  requestAccountDeletion,
  requestPasswordReset,
  sendMagicLink,
  setupTwoFactor,
  signIn,
  signOut,
  signUp,
  startOAuth,
  updateMyProfile,
  updatePassword,
  verifySupabaseSession,
  verifyTwoFactor,
} from '../controllers/authController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  authRateLimiter,
  standardRateLimiter,
} from '../middlewares/rateLimiter.js';

export const authRoutes = Router();

const signInSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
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

const safeAvatarUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => {
      if (value.startsWith('/') && !value.startsWith('//')) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Avatar URL must use https://, http://, or a safe relative path.' },
  );

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  avatarUrl: safeAvatarUrlSchema.optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  preferredTheme: z.enum(['dark', 'luxury', 'amoled', 'light', 'system']).optional(),
  uiPreferences: z.record(z.string(), z.unknown()).optional(),
});

const oauthExchangeSchema = z.object({
  authCode: z.string().min(10, 'Authorization exchange code is required'),
});

const supabaseSessionSchema = z.object({
  accessToken: z.string().min(10, 'Supabase access token is required'),
  refreshToken: z.string().optional(),
});

const twoFactorChallengeSchema = z.object({
  pendingToken: z.string().min(20, 'Signed 2FA challenge token is required'),
  token: z.string().trim().min(5, 'TOTP or recovery code must be at least 5 characters').max(32),
  rememberMe: z.boolean().optional(),
});

const twoFactorVerifySchema = z.object({
  token: z.string().trim().min(6, 'TOTP code must be at least 6 characters'),
});

const twoFactorDisableSchema = z.object({
  token: z.string().trim().min(6).optional(),
});

const accountDeletionSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

authRoutes.get('/providers', getAuthProviders);
authRoutes.get('/session', getAuthSession);
authRoutes.post('/sign-in', authRateLimiter, validateRequest({ body: signInSchema }), signIn);
authRoutes.post(
  '/2fa/challenge',
  authRateLimiter,
  validateRequest({ body: twoFactorChallengeSchema }),
  challengeTwoFactor,
);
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
authRoutes.post(
  '/2fa/setup',
  authMiddleware,
  standardRateLimiter,
  setupTwoFactor,
);
authRoutes.post(
  '/2fa/verify',
  authMiddleware,
  authRateLimiter,
  validateRequest({ body: twoFactorVerifySchema }),
  verifyTwoFactor,
);
authRoutes.post(
  '/2fa/disable',
  authMiddleware,
  authRateLimiter,
  validateRequest({ body: twoFactorDisableSchema }),
  disableTwoFactor,
);
authRoutes.post(
  '/account/delete',
  authMiddleware,
  standardRateLimiter,
  validateRequest({ body: accountDeletionSchema }),
  requestAccountDeletion,
);
authRoutes.post(
  '/account/delete/cancel',
  authMiddleware,
  standardRateLimiter,
  cancelAccountDeletion,
);
