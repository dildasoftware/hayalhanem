import type { Metadata } from 'next';
import Settings from '../../../components/forms/Settings';

export const metadata: Metadata = { title: 'Ayarlar' };

export default function SettingsPage() {
  return <Settings />;
}
