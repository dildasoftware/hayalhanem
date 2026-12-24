'use client';

import { useState } from 'react';
import type { Inspiration } from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { getDailyInspiration, getRandomInspiration } from '../../lib/api';
import CiniBand from '../scene/CiniBand';
import Notice from '../ui/Notice';
import AyetCard from './AyetCard';

export default function InspirationCorner() {
  const daily = useLoad(
    async () => (await getDailyInspiration()).data?.inspiration ?? null,
  );
  const [random, setRandom] = useState<Inspiration | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shown = random ?? daily.data;

  const another = async () => {
    setLoading(true);
    setError(null);
    try {
      setRandom((await getRandomInspiration()).data ?? null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[92svh] flex-col bg-cini text-white">
      <div className="sayfa flex w-full flex-grow flex-col justify-center pb-20 pt-32">
        <h1 className="mb-10 text-ara">{random ? 'Bir söz daha' : 'Bugünün sözü'}</h1>
        {daily.error ? (
          <Notice tone="error" onRetry={daily.reload}>
            <span className="text-white">{daily.error}</span>
          </Notice>
        ) : shown ? (
          <AyetCard inspiration={shown} />
        ) : (
          <p className="text-2xl">
            {daily.loading ? 'Söz getiriliyor…' : 'Henüz söz eklenmemiş.'}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-6 text-xl font-bold">
            {error}
          </p>
        )}
        <div className="mt-12 flex flex-wrap items-center gap-6 text-xl">
          <button
            onClick={another}
            disabled={loading}
            className="rounded-md bg-white px-6 py-3 font-bold text-cini transition-colors hover:bg-safran-acik"
          >
            Başka bir söz göster
          </button>
          {random && (
            <button
              onClick={() => setRandom(null)}
              className="underline underline-offset-8"
            >
              Bugünün sözüne dön
            </button>
          )}
        </div>
      </div>
      <CiniBand />
    </div>
  );
}
