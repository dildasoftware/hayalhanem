'use client';

import { useState } from 'react';
import type { Inspiration } from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { getDailyInspiration, getRandomInspiration } from '../../lib/api';
import TodayCard from '../dashboard/TodayCard';
import Button from '../ui/Button';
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
    <div className="container mx-auto px-4 max-w-4xl space-y-8">
      <header>
        <h1 className="text-4xl font-playfair font-bold mb-2">İlham köşesi</h1>
        <p className="text-surface/70 text-lg">
          {random ? 'Sana bir söz daha' : 'Günün ilhamı'}
        </p>
      </header>

      {daily.error ? (
        <Notice tone="error" onRetry={daily.reload}>
          {daily.error}
        </Notice>
      ) : shown ? (
        <AyetCard
          inspiration={{
            id: shown.id,
            text: shown.text,
            arabic_text: shown.arabic_text ?? undefined,
            source: shown.source,
          }}
        />
      ) : (
        <p className="text-surface/70 py-16 text-center">
          {daily.loading ? 'Günün sözü getiriliyor…' : 'Henüz ilham sözü eklenmemiş.'}
        </p>
      )}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={another} loading={loading}>
          Başka bir söz
        </Button>
        {random && (
          <Button variant="ghost" onClick={() => setRandom(null)}>
            Günün ilhamına dön
          </Button>
        )}
      </div>
      <TodayCard />
    </div>
  );
}
