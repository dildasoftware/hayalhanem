import type { Metadata } from 'next';
import Breathing from '../../../components/mood/Breathing';

export const metadata: Metadata = {
  title: 'Göl kenarında iki dakika',
  description: 'Gölün başında, suyun sesiyle iki dakika yavaş nefes. Hesap gerekmez.',
};

export default function Page() {
  return <Breathing />;
}
