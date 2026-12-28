import type { MetadataRoute } from 'next';
import { siteUrl } from '../lib/siteUrl';

const PAGES = [
  '',
  '/mektup',
  '/nasil-calisir',
  '/ilham',
  '/abonelik',
  '/sss',
  '/iletisim',
  '/kayit',
  '/giris',
  '/gizlilik',
  '/kvkk',
  '/sartlar',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: siteUrl + path }));
}
