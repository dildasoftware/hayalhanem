import type { Metadata } from 'next';
import DreamForm from '../../../components/forms/DreamForm';
import Stars from '../../../components/scene/Stars';

export const metadata: Metadata = {
  title: 'Hayal yaz',
  description: 'Gelecekteki sana bir mektup yaz ve mühürle.',
};

export default function WriteDreamPage() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-gece to-[#2F4FBE] px-3 pb-40 pt-28 md:px-8">
      <Stars />
      <DreamForm />
    </div>
  );
}
