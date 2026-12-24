import type { Metadata } from 'next';
import Dashboard from '../../../components/dashboard/Dashboard';

export const metadata: Metadata = {
  title: 'Hayallerim',
  description: 'Hayallerini, niyetlerini ve hatırlatmalarını takip et.',
};

export default function DashboardPage() {
  return <Dashboard />;
}
