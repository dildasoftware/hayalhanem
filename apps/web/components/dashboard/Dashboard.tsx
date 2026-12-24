'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { DreamStatus } from '@hayalhanem/shared';
import { useLoad } from '../../hooks/useLoad';
import { getDashboardStats, getDreams } from '../../lib/api';
import { formatDate } from '../../lib/date';
import TodayIntentions from '../journal/TodayIntentions';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import DreamCard from './DreamCard';
import TodayCard from './TodayCard';

const PAGE_SIZE = 9;
const FILTERS: { status: DreamStatus; label: string }[] = [
  { status: 'active', label: 'Mühürlü' },
  { status: 'fulfilled', label: 'Gerçekleşen' },
];

export default function Dashboard() {
  const [status, setStatus] = useState<DreamStatus>('active');
  const [page, setPage] = useState(1);
  const stats = useLoad(async () => (await getDashboardStats()).data!);
  const dreams = useLoad(() => getDreams(page, PAGE_SIZE, status), `${status}-${page}`);

  const isNew = stats.data?.totalDreams === 0;

  return (
    <div className="container mx-auto px-4 space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-playfair font-bold text-surface mb-2">
            Hayallerim
          </h1>
          <p className="text-surface/70 text-lg">
            Zaman kapsülüne bıraktığın umut tohumları.
          </p>
        </div>
        <Link
          href="/hayal-yaz"
          className="px-6 py-3 bg-accent text-primary font-semibold rounded-full hover:bg-accent-400 transition-colors text-center"
        >
          Yeni hayal mühürle
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <TodayCard />
        <section
          aria-label="Özet"
          aria-busy={stats.loading}
          className="rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          {stats.error ? (
            <Notice tone="error" onRetry={stats.reload}>
              {stats.error}
            </Notice>
          ) : (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <dt className="text-surface/70">Mühürlü hayal</dt>
                <dd className="text-4xl font-playfair font-bold text-surface">
                  {stats.data?.activeDreams ?? '–'}
                </dd>
              </div>
              <div>
                <dt className="text-surface/70">Gerçekleşen</dt>
                <dd className="text-4xl font-playfair font-bold text-accent">
                  {stats.data?.fulfilledDreams ?? '–'}
                </dd>
              </div>
              <div className="col-span-2 border-t border-white/10 pt-4">
                <dt className="inline text-surface/70">Sıradaki hatırlatma: </dt>
                <dd className="inline text-surface">
                  {stats.data?.nextReminder ? formatDate(stats.data.nextReminder) : 'yok'}
                </dd>
              </div>
            </dl>
          )}
        </section>
      </div>

      <TodayIntentions />

      <section aria-labelledby="dreams-heading">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 id="dreams-heading" className="text-2xl font-playfair font-semibold">
            Kapsülün
          </h2>
          <div className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.status}
                aria-pressed={status === f.status}
                onClick={() => {
                  setStatus(f.status);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-full transition-colors ${
                  status === f.status
                    ? 'bg-accent text-primary font-semibold'
                    : 'bg-white/5 text-surface/80 hover:bg-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {dreams.error ? (
          <Notice tone="error" onRetry={dreams.reload}>
            {dreams.error}
          </Notice>
        ) : !dreams.data ? (
          <p className="text-surface/70 py-12 text-center">Hayallerin getiriliyor…</p>
        ) : dreams.data.total === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center">
            <p className="text-xl font-playfair mb-2">
              {isNew
                ? 'Henüz bir hayal mühürlemedin'
                : status === 'active'
                  ? 'Mühürlü hayalin yok'
                  : 'Henüz gerçekleşen hayalin yok'}
            </p>
            <p className="text-surface/70 mb-6">
              {status === 'active'
                ? 'Gelecekteki sana birkaç satır bırak.'
                : 'Bir hayalin gerçekleştiğinde burada parlayacak.'}
            </p>
            {status === 'active' && (
              <Link
                href="/hayal-yaz"
                className="text-accent underline underline-offset-4"
              >
                Hayal yazmaya başla
              </Link>
            )}
          </div>
        ) : (
          <>
            <ul
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy={dreams.loading}
            >
              {dreams.data.data?.map((dream) => (
                <li key={dream.id}>
                  <DreamCard dream={dream} />
                </li>
              ))}
            </ul>
            {dreams.data.totalPages > 1 && (
              <nav
                aria-label="Sayfalar"
                className="mt-8 flex items-center justify-center gap-4"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Önceki
                </Button>
                <span className="text-surface/70">
                  {page} / {dreams.data.totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page >= dreams.data.totalPages}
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
  );
}
