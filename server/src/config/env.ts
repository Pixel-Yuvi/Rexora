import dotenv from 'dotenv';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z
    .string()
    .default(
      'http://localhost:5173,http://localhost:4173,http://localhost:3000,https://rexora-app.netlify.app',
    ),
  PUBLIC_APP_URL: z.string().url().optional(),

  // Supabase Configuration
  SUPABASE_URL: z.string().url().default('https://mock-supabase.rexora.io'),
  SUPABASE_ANON_KEY: z.string().default('mock-anon-key-development'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default('mock-service-role-key-development'),
  SUPABASE_JWT_SECRET: z.string().min(32).optional(),

  // OAuth Providers (Google / GitHub User Auth & Google Authorization)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  OAUTH_STATE_SECRET: z.string().optional(),
  ADMIN_OWNER_EMAIL: z.string().email().optional(),

  // Encryption Key (for OAuth tokens)
  TOKEN_ENCRYPTION_KEY: z
    .string()
    .default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'),

  // Optional Local Our Free Model (OFM) AI Gateway (dev opt-in only)
  OFM_BASE_URL: z.string().url().optional(),
  OFM_API_KEY: z.string().optional(),
  // Optional Explicit Opt-In Beichen Provider (never used automatically)
  BEICHEN_BASE_URL: z.string().url().optional(),
  BEICHEN_API_KEY: z.string().optional(),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(15),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  throw new Error('Environment configuration validation failed');
}

const KNOWN_WEAK_JWT_SECRET = 'rexora-super-secret-jwt-development-token-32chars';

if (parsed.data.SUPABASE_JWT_SECRET === KNOWN_WEAK_JWT_SECRET) {
  throw new Error(
    'SECURITY VIOLATION: SUPABASE_JWT_SECRET is set to a known-compromised sample value. Configure a unique secret with >= 32 characters.',
  );
}

// SEC-E-003: never fall back to a hardcoded, publicly known JWT secret. In
// production the secret must be configured explicitly; elsewhere an ephemeral
// per-process secret keeps local/test signing and verification consistent
// without shipping a forgeable default.
let resolvedJwtSecret = parsed.data.SUPABASE_JWT_SECRET;
if (!resolvedJwtSecret) {
  if (parsed.data.NODE_ENV === 'production') {
    throw new Error(
      'SECURITY VIOLATION: SUPABASE_JWT_SECRET must be explicitly configured with >= 32 characters in production.',
    );
  }
  resolvedJwtSecret = randomBytes(32).toString('hex');
  console.warn(
    'SUPABASE_JWT_SECRET not configured: using an ephemeral per-process secret (tokens will not survive restarts). Set SUPABASE_JWT_SECRET in server/.env for stable sessions.',
  );
}

export const env = { ...parsed.data, SUPABASE_JWT_SECRET: resolvedJwtSecret };

// Enforce production security invariants (SEC-08)
if (env.NODE_ENV === 'production') {
  // SUPABASE_JWT_SECRET presence/length/weak-value checks run above for every environment.
  if (
    !process.env.TOKEN_ENCRYPTION_KEY ||
    process.env.TOKEN_ENCRYPTION_KEY.startsWith('0123456789abcdef')
  ) {
    throw new Error(
      'SECURITY VIOLATION: TOKEN_ENCRYPTION_KEY must be a unique 32-byte hex secret in production.',
    );
  }
}

export function isSupabaseConfigured(): boolean {
  return (
    !env.SUPABASE_URL.includes('mock-supabase') &&
    env.SUPABASE_ANON_KEY !== 'mock-anon-key-development'
  );
}

export function isPersistentStoreRequired(): boolean {
  return (
    isSupabaseConfigured() ||
    env.NODE_ENV === 'production' ||
    process.env.NETLIFY === 'true' ||
    process.env.VERCEL === '1'
  );
}

const dynamicPlatformOrigins = [
  process.env.URL,
  process.env.DEPLOY_PRIME_URL,
  process.env.APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
  env.PUBLIC_APP_URL,
].filter((origin): origin is string => Boolean(origin));

export const allowedOrigins = Array.from(
  new Set([
    ...env.CORS_ORIGIN.split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    ...dynamicPlatformOrigins,
  ]),
);
