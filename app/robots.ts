import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.APP_URL || 'https://ayinmehr.ir';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/products', '/studio-3d', '/order', '/track'],
        disallow: ['/admin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
