import type { Metadata, Viewport } from 'next';
import '@fontsource/rakkas/400.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/400-italic.css';
import '@fontsource/alegreya-sans/700.css';
import '@fontsource/amiri/arabic-400.css';
import './globals.css';
import { AppSetup } from '../components/pwa/InstallApp';
import { siteUrl } from '../lib/siteUrl';
import { isDemoMode } from '../lib/supabase';

/** SEO and social sharing metadata for HayalHanem */
export const metadata: Metadata = {
  title: {
    default: 'HayalHanem: hayalini göğe bırak',
    template: '%s, HayalHanem',
  },
  description:
    'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla. Ayetler ve hadislerle ilham al.',
  keywords: [
    'hayal',
    'dilek',
    'zaman kapsülü',
    'İslami',
    'dua',
    'hedef',
    'hatırlatma',
    'kişisel gelişim',
  ],
  authors: [{ name: 'HayalHanem' }],
  creator: 'HayalHanem',
  publisher: 'HayalHanem',
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: '/',
    siteName: 'HayalHanem',
    title: 'HayalHanem: hayalini göğe bırak',
    description:
      'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'HayalHanem',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HayalHanem: hayalini göğe bırak',
    description:
      'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla.',
    images: ['/og-image.jpg'],
  },
  // Deneme sürümü arama sonuçlarına girmesin
  robots: {
    index: !isDemoMode,
    follow: !isDemoMode,
    googleBot: {
      index: !isDemoMode,
      follow: !isDemoMode,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

/** Viewport settings for PWA and mobile */
export const viewport: Viewport = {
  themeColor: '#0D1546',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

/**
 * Root layout for the HayalHanem application.
 * Yazı tipleri paketten gelir; ziyaretçinin IP'si Google Fonts'a gitmez.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>
        <AppSetup />
        {children}
        {isDemoMode && (
          <p className="sticky bottom-0 z-40 bg-safran px-4 py-2 text-center text-lg leading-snug text-murekkep">
            Deneme sürümü: yazdıkların yalnızca bu tarayıcıda kalır, mektuplar geri
            dönmez.
          </p>
        )}
      </body>
    </html>
  );
}
