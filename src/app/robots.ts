import type { MetadataRoute } from 'next';

const BASE = process.env.NEXTAUTH_URL ?? 'https://codecraftr.dev';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow:     ['/', '/docs', '/pricing', '/login', '/signup'],
        disallow:  ['/dashboard', '/preview', '/api/'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
