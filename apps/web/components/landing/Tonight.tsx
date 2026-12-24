'use client';

import { useEffect, useState } from 'react';
import {
  addDays,
  daysBetween,
  holyDayOn,
  nextHolyDay,
  toHijri,
} from '@hayalhanem/shared';
import { formatDate, todayIstanbul } from '../../lib/date';
import { phaseName, phaseOf } from '../../lib/moon';
import Moon from '../scene/Moon';

/** Bu gecenin ayı ve önümüzdeki iki haftanın evreleri. */
export default function Tonight() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIstanbul()), []);

  if (!today) return <section className="min-h-[34rem] bg-ay" aria-hidden="true" />;

  const hijri = toHijri(today);
  const next = nextHolyDay(today);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  return (
    <section className="bg-ay py-24 md:py-32">
      <div className="sayfa grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
        <div className="rounded-full bg-gece p-8 md:p-12">
          <Moon
            phase={phaseOf(today)}
            className="h-44 w-44 md:h-64 md:w-64"
            label={`Bu gece ay: ${phaseName(phaseOf(today))}`}
          />
        </div>
        <div>
          <h2 className="text-baslik">Bu gece {hijri.label}</h2>
          <p className="mt-4 max-w-lg text-xl">
            Hicri ay hilalle başlar, bu yüzden gökteki ay sana günü söyler. Hayallerin,
            niyetlerin ve günlüğün iki takvimle birlikte saklanır.
          </p>
          {next && (
            <p className="mt-4 max-w-lg text-xl">
              {next.date === today
                ? `Bugün ${next.name}.`
                : `${next.name} ${daysBetween(today, next.date)} gün sonra, ${formatDate(next.date)}.`}{' '}
              O güne özel bir niyet ekleyebilirsin.
            </p>
          )}
        </div>
      </div>

      <div className="sayfa mt-16">
        <ol
          className="flex justify-between gap-2 overflow-x-auto pb-2"
          aria-label="Önümüzdeki iki hafta"
        >
          {days.map((d) => {
            const h = toHijri(d);
            const holy = holyDayOn(d);
            return (
              <li
                key={d}
                className="flex min-w-[3.25rem] flex-col items-center gap-2 text-center"
              >
                <Moon phase={phaseOf(d)} className="h-10 w-10" />
                <span className="font-bold tabular-nums">{h.day}</span>
                {holy && (
                  <span className="max-w-[5.5rem] text-base leading-tight text-lal">
                    {holy.name}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
