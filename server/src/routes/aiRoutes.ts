import { Router } from 'express';
import { z } from 'zod';
import {
  generateAiAssist,
  generateCreativeAssist,
  generateFreeAgentReply,
} from '../controllers/aiAssistantController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { freeAiRateLimiter } from '../middlewares/rateLimiter.js';
import { requireCapability, requireRole } from '../middlewares/rbacGuard.js';
import { validateRequest } from '../middlewares/validateRequest.js';

export const aiRoutes = Router();

const aiAssistSchema = z.object({
  mode: z
    .enum(['adapt_platforms', 'generate_hooks', 'tighten_copy', 'suggest_tags'])
    .default('adapt_platforms'),
  topicOrDraft: z
    .string()
    .trim()
    .min(5, 'Provide at least 5 characters for AI assistance')
    .max(10000),
  targetPlatforms: z
    .array(z.enum(['youtube', 'instagram', 'facebook']))
    .min(1)
    .max(3)
    .refine(
      (arr) => new Set(arr).size === arr.length,
      'Duplicate target platforms are not permitted',
    ),
  tone: z.enum(['executive', 'punchy', 'educational', 'launch']).optional(),
});

const freeAgentSchema = z.object({
  prompt: z.string().trim().min(2, 'Prompt must be at least 2 characters').max(1000),
  tone: z.enum(['executive', 'punchy', 'educational', 'launch']).optional(),
  contextCaption: z.string().trim().max(2000).optional(),
});

aiRoutes.post(
  '/assist',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  requireCapability('use_ai_studio'),
  validateRequest({ body: aiAssistSchema }),
  generateAiAssist,
);

// Keyless, no-login free inference lane protected by strict rate limit + schema bounds
aiRoutes.post(
  '/free-agent',
  freeAiRateLimiter,
  validateRequest({ body: freeAgentSchema }),
  generateFreeAgentReply,
);

const creativeAssistSchema = z.object({
  task: z.enum([
    'voiceover_script',
    'transcript_polish',
    'chapter_markers',
    'podcast_summary',
    'cleanup_suggestions',
    'translate_transcript',
  ]),
  sourceText: z.string().trim().min(3, 'Provide at least 3 characters of text').max(12000),
  targetLanguage: z.string().trim().max(40).optional(),
  durationSeconds: z.coerce.number().min(5).max(3600).optional(),
  provider: z.enum(['free', 'beichen']).default('free'),
  model: z.enum(['deepseek-v4.1-flash', 'deepseek-v4-pro']).optional(),
});

aiRoutes.post(
  '/creative-assist',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor']),
  requireCapability('use_ai_studio'),
  validateRequest({ body: creativeAssistSchema }),
  generateCreativeAssist,
);
