'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, useReducedMotion } from 'framer-motion';
import {
  addDays,
  daysBetween,
  holyDayOn,
  nextHolyDay,
  toHijri,
} from '@hayalhanem/shared';
import { useRamadanSeason } from '../../hooks/useRamadan';
import { formatDate, todayIstanbul } from '../../lib/date';
import { phaseName, phaseOf } from '../../lib/moon';
import Moon from '../scene/Moon';

/** Bu gecenin ayı. Önümüzdeki iki haftadan bir gün seçilince ay o geceye kadar döner. */
export default function Tonight() {
  const [today, setToday] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);
  const shown = useRef(0);
  const reduced = useReducedMotion();
  const season = useRamadanSeason();
  useEffect(() => {
    const t = todayIstanbul();
    setToday(t);
    setDay(t);
    setPhase((shown.current = phaseOf(t)));
  }, []);

  useEffect(() => {
    if (!day) return;
    const turn = animate(shown.current, phaseOf(day), {
      duration: reduced ? 0 : 0.9,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (p) => setPhase((shown.current = p)),
    });
    return () => turn.stop();
  }, [day, reduced]);

  if (!today || !day)
    return <section className="min-h-[34rem] bg-[#070d24]" aria-hidden="true" />;

  const next = nextHolyDay(today);
  const holy = holyDayOn(day);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  return (
    <section className="gece bg-[#070d24] py-24 text-white md:py-32">
      <div className="sayfa grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
        <Moon phase={phase} className="h-56 w-56 md:h-96 md:w-96" />
        <div>
          <div aria-live="polite">
            <h2 className="text-baslik">
              {day === today ? 'Bu gece' : formatDate(day)}
              <br />
              {toHijri(day).label}
            </h2>
            <p className="mt-3 text-2xl text-safran-acik">
              {phaseName(phaseOf(day))}
              {holy && `, ${holy.name}`}
            </p>
          </div>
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
          {season && season.ramadan.stage !== 'after' && (
            <p className="mt-4 max-w-lg text-xl">
              {season.ramadan.stage === 'before'
                ? `Ramazan’a ${daysBetween(today, season.ramadan.start)} gün var.`
                : `Ramazan’ın ${season.ramadan.day}. günü.`}{' '}
              <Link href="/ramazan" className="bag">
                Bayram sabahındaki sana bir mektup bırak
              </Link>
            </p>
          )}
        </div>
      </div>

      <ol
        className="sayfa mt-14 flex justify-between gap-1 overflow-x-auto pb-2"
        aria-label="Önümüzdeki iki hafta"
      >
        {days.map((d) => (
          <li key={d}>
            <button
              onClick={() => setDay(d)}
              aria-pressed={d === day}
              aria-label={`${formatDate(d)}, ${toHijri(d).label}${holyDayOn(d) ? `, ${holyDayOn(d)!.name}` : ''}`}
              className="group flex min-w-[3.5rem] flex-col items-center gap-2 rounded-md px-2 py-3 transition-colors hover:bg-white/10 aria-pressed:bg-white/15"
            >
              <Moon
                phase={phaseOf(d)}
                className="h-10 w-10 transition-transform group-hover:scale-110"
              />
              <span
                className={`font-bold tabular-nums ${holyDayOn(d) ? 'text-safran-acik' : ''}`}
              >
                {toHijri(d).day}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
