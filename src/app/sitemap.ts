import type { MetadataRoute } from 'next';

const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://rexora-app.netlify.app').replace(
  /\/$/,
  '',
);

// Only public entry points belong here. /app/*, /login and /auth/* are private
// surfaces and are excluded by both robots.txt and per-route `robots` metadata.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
