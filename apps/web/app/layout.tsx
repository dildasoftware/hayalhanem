import type { Metadata, Viewport } from 'next';
import './globals.css';

/** SEO and social sharing metadata for HayalHanem */
export const metadata: Metadata = {
  title: {
    default: 'HayalHanem — Hayallerini Gökyüzüne Bırak',
    template: '%s | HayalHanem',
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'https://hayalhanem.com'
  ),
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: '/',
    siteName: 'HayalHanem',
    title: 'HayalHanem — Hayallerini Gökyüzüne Bırak',
    description:
      'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'HayalHanem — İslami Hayal Zaman Kapsülü',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HayalHanem — Hayallerini Gökyüzüne Bırak',
    description:
      'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

/** Viewport settings for PWA and mobile */
export const viewport: Viewport = {
  themeColor: '#0d1b3e',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

/**
 * Root layout for the HayalHanem application.
 * Sets up HTML lang, dark theme, fonts, and global providers.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark" suppressHydrationWarning>
      <body
        className="min-h-screen bg-primary text-surface font-crimson antialiased scrollbar-thin"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
