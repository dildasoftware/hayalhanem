import { useEffect, useState } from 'react';
import { isRamadanSeason, ramadanOn, type Ramadan } from '@hayalhanem/shared';
import { todayIstanbul } from '../lib/date';

/** Ramazan yaklaşırken, içinde ve bayramdan hemen sonra dolu; öteki zamanlarda null */
export function useRamadanSeason(): { today: string; ramadan: Ramadan } | null {
  const [season, setSeason] = useState<{ today: string; ramadan: Ramadan } | null>(null);
  useEffect(() => {
    const today = todayIstanbul();
    const ramadan = ramadanOn(today);
    if (ramadan && isRamadanSeason(ramadan, today)) setSeason({ today, ramadan });
  }, []);
  return season;
}
