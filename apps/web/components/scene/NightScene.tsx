'use client';

import { useNow } from '../../hooks/useNow';
import Clouds from './Clouds';
import Landscape from './Landscape';
import Stars from './Stars';
import Weather from './Weather';

/** Hazır gece sahnesi: yıldızlar, bulutlar, içinde bulunulan mevsimin tepeleri ve havası. */
export default function NightScene({ height }: { height: string }) {
  const now = useNow();
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-gradient-to-b from-gece to-[#2F4FBE]"
    >
      <Stars />
      <Clouds />
      <Landscape season={now?.season} className={height} />
      {now && <Weather season={now.season} />}
    </div>
  );
}
