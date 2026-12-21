import type { MetadataRoute } from 'next';

const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://rexora-app.netlify.app').replace(
  /\/$/,
  '',
);

// Only public pages belong here. /app/*, /login and /auth/* are private
// surfaces and are excluded by both robots.txt and per-route `robots` metadata.
const PUBLIC_PATHS: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/features', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/studio', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/workflows', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/channels', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/pricing', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/security', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PATHS.map((entry) => ({
    url: entry.path === '/' ? `${baseUrl}/` : `${baseUrl}${entry.path}`,
    lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
