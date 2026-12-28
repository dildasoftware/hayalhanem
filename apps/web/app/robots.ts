import type { MetadataRoute } from 'next';
import { siteUrl } from '../lib/siteUrl';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/dashboard',
        '/hayal/',
        '/hane',
        '/gunluk',
        '/ayarlar',
        '/davet/',
        '/dogrula',
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
