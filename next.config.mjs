import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const WORKSPACE_SHORTCUTS = [
  ['overview', 'overview'],
  ['analytics', 'analytics'],
  ['accounts', 'accounts'],
  ['content', 'studio'],
  ['posts', 'posts'],
  ['calendar', 'calendar'],
  ['media', 'media'],
  ['approvals', 'approvals'],
  ['team', 'team'],
  ['chat', 'chat'],
  ['notifications', 'notifications'],
  ['reports', 'reports'],
  ['activity', 'activity'],
  ['settings', 'settings'],
  ['admin', 'admin'],
  ['creative-studio', 'creative-studio'],
];

const isDev = process.env.NODE_ENV === 'development';

// Next.js dev mode (webpack HMR / react-refresh) evaluates modules via eval();
// production builds do not, so 'unsafe-eval' is only allowed in development.
// Model-download hosts are allowed for on-device browser ASR/TTS (Whisper/Kokoro).
function buildContentSecurityPolicy() {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    "'wasm-unsafe-eval'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    'blob:',
  ].join(' ');
  const connectSrc = [
    "'self'",
    'data:',
    'blob:',
    'https://*.supabase.co',
    'wss://*.supabase.co',
    'https://*.googleapis.com',
    'https://graph.facebook.com',
    'https://huggingface.co',
    'https://*.hf.co',
    'https://cdn.jsdelivr.net',
    'https://cdnjs.cloudflare.com',
  ].join(' ');
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:",
    "media-src 'self' data: https: blob:",
    `connect-src ${connectSrc}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ') + ';';
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: [
    'serverless-http',
    'express',
    '@supabase/supabase-js',
    'bcryptjs',
    'jsonwebtoken',
  ],
  outputFileTracingRoot: path.resolve(__dirname),
  outputFileTracingIncludes: {
    '/api/[[...slug]]': ['./server/dist/**/*', './server/node_modules/**/*'],
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=(), payment=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: buildContentSecurityPolicy(),
          },
        ],
      },
    ];
  },
  env: {
    // No project reference or key is baked into the build. Empty values keep the
    // app in the labelled demo workspace; real values come from the environment.
    NEXT_PUBLIC_SUPABASE_URL:
      process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL || process.env.VITE_API_BASE_URL || '',
    NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE || process.env.VITE_API_MODE || 'demo',
  },
  async redirects() {
    return WORKSPACE_SHORTCUTS.map(([src, dest]) => ({
      source: `/${src}`,
      destination: `/app/summit-agency/${dest}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
