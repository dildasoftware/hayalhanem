import type { Metadata } from 'next';
import DreamForm from '../../../components/forms/DreamForm';
import World from '../../../components/world/World';

export const metadata: Metadata = {
  title: 'Hayal yaz',
  description: 'Gelecekteki sana bir mektup yaz ve mühürle.',
};

export default function WriteDreamPage() {
  return (
    <div className="relative grid bg-gece">
      {/* Mektup kayarken göl yerinde durur */}
      <div className="sticky top-0 h-svh self-start [grid-area:1/1]">
        <World view="mektup" />
      </div>
      <div className="relative min-w-0 px-3 pb-[30svh] [grid-area:1/1] pt-28 md:px-8">
        <DreamForm />
      </div>
    </div>
  );
}
