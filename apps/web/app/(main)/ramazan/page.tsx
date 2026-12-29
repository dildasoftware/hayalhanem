import type { Metadata } from 'next';
import RamadanPage from '../../../components/ramadan/RamadanPage';

export const metadata: Metadata = {
  title: 'Ramazan’a hazırlık ve Ramazan defteri',
  description:
    'Altı haftada gönlünü ve bedenini Ramazan’a hazırla. Ramazan’ın her akşamı bir cümle yaz, göle bir kandil bırak. Bayram sabahı mektubun açılsın.',
};

export default function Page() {
  return <RamadanPage />;
}
