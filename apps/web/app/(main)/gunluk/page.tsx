import type { Metadata } from 'next';
import Journal from '../../../components/journal/Journal';

export const metadata: Metadata = {
  title: 'Manevi günlüğüm',
  description: 'Tekrarlayan niyetlerin ve günlük yazıların.',
};

export default function JournalPage() {
  return <Journal />;
}
