import { Router } from 'express';
import { z } from 'zod';
import { signIn, signUp, getMe } from '../controllers/authController.js';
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

authRoutes.post('/sign-in', authRateLimiter, validateRequest({ body: signInSchema }), signIn);
authRoutes.post('/sign-up', authRateLimiter, validateRequest({ body: signUpSchema }), signUp);
authRoutes.get('/me', authMiddleware, getMe);
