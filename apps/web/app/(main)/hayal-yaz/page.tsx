import { Metadata } from 'next';
import DreamForm from '../../../components/forms/DreamForm';
import GeometricPattern from '../../../components/islamic/GeometricPattern';

export const metadata: Metadata = {
  title: 'Yeni Hayal Yaz',
  description: 'Geleceğe bir mektup, bir hayal mühürleyin.',
};

export default function WriteDreamPage() {
  return (
    <div className="container mx-auto px-4 relative min-h-[80vh] flex items-center justify-center">
      <GeometricPattern
        className="absolute inset-0 w-full h-full pointer-events-none"
        opacity={0.03}
      />

      <div className="relative z-10 w-full">
        <DreamForm />
      </div>
    </div>
  );
}
