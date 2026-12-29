import type { Metadata } from 'next';
import Plans from '../../../components/subscription/Plans';

export const metadata: Metadata = {
  title: 'Planlar',
  description: 'HayalHanem şu an sınırsız ve ücretsiz.',
};

export default function PlansPage({
  searchParams,
}: {
  searchParams: { odeme?: string };
}) {
  return <Plans paymentResult={searchParams.odeme} />;
}
