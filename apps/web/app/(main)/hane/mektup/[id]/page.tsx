import type { Metadata } from 'next';
import LetterDetail from '../../../../../components/household/LetterDetail';

export const metadata: Metadata = { title: 'Ortak mektup' };

export default function Page({ params }: { params: { id: string } }) {
  return <LetterDetail id={params.id} />;
}
