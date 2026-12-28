import type { Metadata } from 'next';
import JoinHousehold from '../../../../components/household/JoinHousehold';

export const metadata: Metadata = {
  title: 'Haneye davetlisin',
  // Bağlantı katılma hakkı verir: aranmasın, tıklanan dış sitelere sızmasın
  robots: { index: false },
  referrer: 'no-referrer',
};

export default function Page({ params }: { params: { code: string } }) {
  return <JoinHousehold code={params.code} />;
}
