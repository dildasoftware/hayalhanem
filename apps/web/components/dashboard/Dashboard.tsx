'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  daysBetween,
  holyDayOn,
  nextHolyDay,
  toHijri,
  type Dream,
  type DreamStatus,
} from '@hayalhanem/shared';
import { useLoad } from '../../hooks/useLoad';
import { getDreams } from '../../lib/api';
import { todayIstanbul } from '../../lib/date';
import TodayIntentions from '../journal/TodayIntentions';
import MoodInvite from '../mood/MoodInvite';
import RamadanInvite from '../ramadan/RamadanInvite';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import DreamRow from './DreamRow';
import FirstSteps from './FirstSteps';
import DreamGarden from './DreamGarden';
import DreamSky from './DreamSky';

/** Sahnenin gereksiz yere yeniden kurulmaması için sabit boş liste */
const NONE: Dream[] = [];
const PAGE_SIZE = 8;
const FILTERS: { status: DreamStatus; label: string }[] = [
  { status: 'active', label: 'Büyüyen' },
  { status: 'fulfilled', label: 'Gerçekleşen' },
];

/** Bahçe hayalin ne kadar büyüdüğünü, gök ne zaman döneceğini gösterir */
const PLACES = [
  { value: 'bahce', label: 'Bahçen' },
  { value: 'gok', label: 'Göğün' },
] as const;

export default function Dashboard() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIstanbul()), []);
  const [place, setPlace] = useState<'bahce' | 'gok'>('bahce');
  const [status, setStatus] = useState<DreamStatus>('active');
  const [page, setPage] = useState(1);
  const sky = useLoad(async () => {
    const [active, fulfilled] = await Promise.all([
      getDreams(1, 40, 'active'),
      getDreams(1, 9, 'fulfilled'),
    ]);
    return { active, fulfilled };
  });
  const list = useLoad(() => getDreams(page, PAGE_SIZE, status), `${status}-${page}`);

  const count = sky.data?.active.total ?? 0;
  const planted = count + (sky.data?.fulfilled.total ?? 0);
  const holy = today ? nextHolyDay(today) : null;

  return (
    <>
      <section className="gece relative h-[92svh] min-h-[620px] overflow-hidden bg-gece text-white md:h-[84svh]">
        {today && place === 'bahce' && (
          <DreamGarden
            active={sky.data?.active.data ?? NONE}
            fulfilled={sky.data?.fulfilled.data ?? NONE}
          />
        )}
        {today && place === 'gok' && (
          <DreamSky
            today={today}
            active={sky.data?.active.data ?? NONE}
            fulfilled={sky.data?.fulfilled.data ?? NONE}
          />
        )}
        <div className="sayfa pointer-events-none relative pt-28">
          <h1 className="max-w-[14ch] text-baslik">
            {!sky.data
              ? 'Bahçen açılıyor'
              : planted === 0
                ? 'Bahçen ilk filizini bekliyor'
                : place === 'bahce'
                  ? `Bahçende ${planted} hayal büyüyor`
                  : `Göğünde ${count} hayal parlıyor`}
          </h1>
          {today && (
            <p className="mt-3 text-xl">
              {toHijri(today).label}
              {holyDayOn(today)
                ? `. Bugün ${holyDayOn(today)!.name}.`
                : holy && `. ${holy.name} ${daysBetween(today, holy.date)} gün sonra.`}
            </p>
          )}
          <Link
            href="/hayal-yaz"
            className="pointer-events-auto mt-5 inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold transition-colors hover:bg-lal-koyu"
          >
            Yeni hayal bırak
          </Link>
          <div className="pointer-events-auto mt-6 flex gap-6 text-xl">
            {PLACES.map((p) => (
              <button
                key={p.value}
                aria-pressed={place === p.value}
                onClick={() => setPlace(p.value)}
                className="border-b-4 border-transparent pb-1 transition-colors aria-pressed:border-safran aria-pressed:font-bold"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="sayfa space-y-20 py-16 md:py-24">
        {sky.error && (
          <Notice tone="error" onRetry={sky.reload}>
            {sky.error}
          </Notice>
        )}

        {sky.data && planted === 0 && <FirstSteps />}
        <MoodInvite />
        <RamadanInvite />
        <TodayIntentions />

        <section aria-labelledby="dreams-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="dreams-heading" className="text-baslik">
              Hayal defterin
            </h2>
            <div className="flex gap-6 text-xl">
              {FILTERS.map((f) => (
                <button
                  key={f.status}
                  aria-pressed={status === f.status}
                  onClick={() => {
                    setStatus(f.status);
                    setPage(1);
                  }}
                  className="border-b-4 border-transparent pb-1 aria-pressed:border-lal aria-pressed:font-bold"
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {list.error ? (
            <Notice tone="error" onRetry={list.reload}>
              {list.error}
            </Notice>
          ) : !list.data || !today ? (
            <p className="py-8 text-xl">Defterin açılıyor…</p>
          ) : list.data.total === 0 ? (
            <p className="max-w-lg py-8 text-xl">
              {status === 'active' ? (
                <>
                  Defterin boş.{' '}
                  <Link href="/hayal-yaz" className="bag">
                    Gelecekteki sana ilk mektubunu yaz
                  </Link>
                </>
              ) : (
                'Bir hayaline “gerçekleşti” dediğinde burada görünecek, ağacı da çiçek açacak.'
              )}
            </p>
          ) : (
            <>
              <ul aria-busy={list.loading}>
                {list.data.data?.map((dream) => (
                  <li key={dream.id}>
                    <DreamRow dream={dream} today={today} />
                  </li>
                ))}
              </ul>
              {list.data.totalPages > 1 && (
                <nav aria-label="Sayfalar" className="mt-6 flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Önceki
                  </Button>
                  <span>
                    {page} / {list.data.totalPages}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={page >= list.data.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Sonraki
                  </Button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
