import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:3000'),

  // Supabase Configuration
  SUPABASE_URL: z.string().url().default('https://mock-supabase.rexora.io'),
  SUPABASE_ANON_KEY: z.string().default('mock-anon-key-development'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default('mock-service-role-key-development'),
  SUPABASE_JWT_SECRET: z.string().default('rexora-super-secret-jwt-development-token-32chars'),

  // Encryption Key (for OAuth tokens)
  TOKEN_ENCRYPTION_KEY: z.string().default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'),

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
    throw new Error('SECURITY VIOLATION: SUPABASE_JWT_SECRET must be explicitly configured with >= 32 characters in production.');
  }
  if (
    !process.env.TOKEN_ENCRYPTION_KEY ||
    process.env.TOKEN_ENCRYPTION_KEY.startsWith('0123456789abcdef')
  ) {
    throw new Error('SECURITY VIOLATION: TOKEN_ENCRYPTION_KEY must be a unique 32-byte hex secret in production.');
  }
}

export const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
