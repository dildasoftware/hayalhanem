import { useEffect, useState } from 'react';
import { seasonOf, type Season } from '../lib/seasons';

/**
 * Ziyaretçinin şu anki mevsimi ve İstanbul saati.
 * Sayfa sunucuda önceden üretildiği için değer ancak tarayıcıda bilinir; o ana kadar null döner.
 */
export function useNow(): { season: Season; hour: number } | null {
  const [now, setNow] = useState<{ season: Season; hour: number } | null>(null);
  useEffect(() => {
    const date = new Date();
    const hour = Number(
      date.toLocaleString('en-GB', {
        timeZone: 'Europe/Istanbul',
        hour: '2-digit',
        hour12: false,
      }),
    );
    setNow({ season: seasonOf(date.getMonth()), hour });
  }, []);
  return now;
}
