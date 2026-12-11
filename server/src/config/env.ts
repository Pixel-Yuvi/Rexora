import dotenv from 'dotenv';
import { z } from 'zod';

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
  SUPABASE_JWT_SECRET: z.string().default('rexora-super-secret-jwt-development-token-32chars'),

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

export const env = parsed.data;

// Enforce production security invariants (SEC-08)
if (env.NODE_ENV === 'production') {
  if (
    !process.env.SUPABASE_JWT_SECRET ||
    process.env.SUPABASE_JWT_SECRET === 'rexora-super-secret-jwt-development-token-32chars' ||
    process.env.SUPABASE_JWT_SECRET.length < 32
  ) {
    throw new Error(
      'SECURITY VIOLATION: SUPABASE_JWT_SECRET must be explicitly configured with >= 32 characters in production.',
    );
  }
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
  return isSupabaseConfigured() || env.NODE_ENV === 'production' || process.env.NETLIFY === 'true';
}

const dynamicNetlifyOrigins = [
  process.env.URL,
  process.env.DEPLOY_PRIME_URL,
  env.PUBLIC_APP_URL,
].filter((origin): origin is string => Boolean(origin));

export const allowedOrigins = Array.from(
  new Set([
    ...env.CORS_ORIGIN.split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    ...dynamicNetlifyOrigins,
  ]),
);
