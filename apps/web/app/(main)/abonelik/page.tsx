import type { Metadata } from 'next';
import Plans from '../../../components/subscription/Plans';

export const metadata: Metadata = {
  title: 'Planlar',
  description: 'Tohum ücretsiz. Çiçek ve Meşe planları yakında.',
};

export default function PlansPage({
  searchParams,
}: {
  searchParams: { odeme?: string };
}) {
  return <Plans paymentResult={searchParams.odeme} />;
}
