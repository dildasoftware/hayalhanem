import type { Metadata } from 'next';
import OpenGift from '../../../../components/gifts/OpenGift';

const title = 'Sana mühürlü bir mektup var';
const description = 'Zarfı görmek için dokun.';
const image = '/og-mektup.jpg';

/** WhatsApp önizlemesinde görünür. Adlar ve gün yazılmaz: önizlemeyi başkası da görebilir. */
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: 'HayalHanem',
    title,
    description,
    images: [{ url: image, width: 1200, height: 630, alt: 'Mühürlü bir zarf' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
  // Bağlantı mektubu okuma hakkı verir: aranmasın, tıklanan dış sitelere sızmasın
  robots: { index: false },
  referrer: 'no-referrer',
};

export default function Page({ params }: { params: { code: string } }) {
  return <OpenGift code={params.code} />;
}
