import type { Metadata } from 'next';
import GiftsPage from '../../../components/gifts/GiftsPage';

export const metadata: Metadata = {
  title: 'Sevdiğine mühürlü mektup',
  description:
    'Annene, dostuna, çocuğuna bir mektup yaz ve mühürle. Bağlantıyı gönder, seçtiğin gün hesap açmadan okusun.',
};

export default function Page() {
  return <GiftsPage />;
}
