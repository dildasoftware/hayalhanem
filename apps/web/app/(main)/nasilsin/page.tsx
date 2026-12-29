import type { Metadata } from 'next';
import MoodPage from '../../../components/mood/MoodPage';

export const metadata: Metadata = {
  title: 'Bugün nasılsın?',
  description: 'Hâline göre bir ayet ya da dua, ardından içini dökeceğin bir soru.',
};

export default function Page() {
  return <MoodPage />;
}
