'use client';

import { useEffect, useState } from 'react';
import { daysBetween, holyDayOn, nextHolyDay, toHijri } from '@hayalhanem/shared';
import { formatDate, todayIstanbul } from '../../lib/date';

/** Bugünün miladi ve hicri tarihi ile sıradaki dini gün. */
export default function TodayCard({ className = '' }: { className?: string }) {
  // Statik üretilen sayfada derleme gününün tarihi kalmasın diye tarayıcıda hesaplanır
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIstanbul()), []);

  if (!today) return <div className={`min-h-[7.5rem] ${className}`} aria-hidden="true" />;

  const current = holyDayOn(today);
  const next = nextHolyDay(today);
  const days = next ? daysBetween(today, next.date) : 0;

  return (
    <section
      aria-label="Bugün"
      className={`rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/15 to-transparent p-6 ${className}`}
    >
      <p className="text-3xl font-playfair font-semibold text-accent">
        {toHijri(today).label}
      </p>
      <p className="text-surface/70 mt-1">{formatDate(today)}</p>
      {current ? (
        <p className="mt-4 text-lg text-surface">
          {current.isNight ? `Bu akşam ${current.name}` : `Bugün ${current.name}`} 🌙
        </p>
      ) : (
        next && (
          <p className="mt-4 text-lg text-surface">
            {next.name}: <strong className="text-accent">{days} gün</strong> kaldı
            <span className="text-surface/60"> ({formatDate(next.date)})</span>
          </p>
        )
      )}
    </section>
  );
}
