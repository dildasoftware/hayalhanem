const fs = require('fs');
const path = require('path');
const { parseEnv } = require('util');

// Ayarlar tek yerde, kökteki .env dosyasında durur. Arayüze yalnızca tarayıcıya zaten
// giden NEXT_PUBLIC_ değerleri alınır; gizli anahtarlar buraya hiç gelmez.
const rootEnv = path.join(__dirname, '../../.env');
if (parseEnv && fs.existsSync(rootEnv)) {
  const values = parseEnv(fs.readFileSync(rootEnv, 'utf8'));
  for (const [key, value] of Object.entries(values))
    if (key.startsWith('NEXT_PUBLIC_')) process.env[key] ||= value;
}

// Vercel'deki Supabase bağlantısı açık anahtarı bu adla kendisi yazar
if (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||=
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@hayalhanem/shared'],
  experimental: {
    // API (apps/api) sitenin içinde, /api altında da çalışır: pages/api/[...path].ts
    externalDir: true,
    outputFileTracingRoot: path.join(__dirname, '../..'),
    outputFileTracingIncludes: {
      // Çalışırken diskten okunanlar; derleyici kendisi göremez
      '/api/*': [
        '../api/src/services/mail/templates/*.html',
        '../../node_modules/iyzipay/lib/**/*',
      ],
    },
  },
  images: {
    domains: [
      'localhost',
      'hayalhanem.com',
      'lh3.googleusercontent.com',
      'avatars.githubusercontent.com',
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        // 3B dünyanın dokuları ve ağaçları
        source: '/dunya/:dosya*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=2592000',
          },
        ],
      },
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
