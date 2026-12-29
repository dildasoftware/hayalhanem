'use client';

import Link from 'next/link';
import { daysBetween, lanternQuestion, prepWeekOn } from '@hayalhanem/shared';
import { useRamadanSeason } from '../../hooks/useRamadan';

/** Panelde Ramazan defterine açılan kapı; mevsimi değilse görünmez. */
export default function RamadanInvite() {
  const season = useRamadanSeason();
  if (!season) return null;
  const { today, ramadan } = season;
  const week = prepWeekOn(ramadan, today);
  const [title, text, action] =
    ramadan.stage === 'before'
      ? [
          `Ramazan’a ${daysBetween(today, ramadan.start)} gün var`,
          `Bu haftanın hazırlığı: ${week!.title}. Gönlün için bir, bedenin için bir adım.`,
          'Ramazan’a hazırlan',
        ]
      : ramadan.stage === 'during'
        ? [
            `Ramazan’ın ${ramadan.day}. günü`,
            lanternQuestion(ramadan.day!),
            'Bu akşamın kandilini bırak',
          ]
        : [
            'Ramazan defterin hazır',
            'Akşamların ve bayram mektubun seni bekliyor.',
            'Defterini aç',
          ];

  return (
    <section
      aria-labelledby="ramadan-heading"
      className="gece bg-gece px-6 py-8 text-white md:px-10"
    >
      <h2 id="ramadan-heading" className="text-ara">
        {title}
      </h2>
      <p className="mt-2 text-xl">{text}</p>
      <Link href="/ramazan" className="bag mt-4 inline-block text-xl font-bold">
        {action}
      </Link>
    </section>
  );
}
