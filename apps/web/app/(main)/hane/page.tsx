import type { Metadata } from 'next';
import HouseholdPage from '../../../components/household/HouseholdPage';

export const metadata: Metadata = {
  title: 'Hanem',
  description:
    'Hane halkınla ortak bahçeniz, âminleriniz ve birlikte yazdığınız mektuplar.',
};

export default function Page() {
  return <HouseholdPage />;
}
