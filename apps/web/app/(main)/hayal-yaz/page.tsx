import type { Metadata } from 'next';
import DreamForm from '../../../components/forms/DreamForm';
import NightScene from '../../../components/scene/NightScene';

export const metadata: Metadata = {
  title: 'Hayal yaz',
  description: 'Gelecekteki sana bir mektup yaz ve mühürle.',
};

export default function WriteDreamPage() {
  return (
    <div className="relative overflow-hidden bg-gece px-3 pb-80 pt-28 md:px-8">
      <NightScene height="h-64" />
      <DreamForm />
    </div>
  );
}
