import type { Metadata } from 'next';
import InspirationCorner from '../../../components/islamic/InspirationCorner';

export const metadata: Metadata = {
  title: 'İlham köşesi',
  description: 'Her gün yeni bir ayet, hadis veya dua.',
};

export default function InspirationPage() {
  return <InspirationCorner />;
}
