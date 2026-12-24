'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLoad } from '../../hooks/useLoad';
import { createJournalEntry, getIntentions } from '../../lib/api';
import Notice from '../ui/Notice';
import EntryForm from './EntryForm';

/** Dashboard'da bugün sırası gelen niyetler; yerinde yazılabilir. */
export default function TodayIntentions() {
  const { data, error, reload } = useLoad(async () => (await getIntentions()).data ?? []);
  const [openId, setOpenId] = useState<string | null>(null);

  if (error) {
    return (
      <Notice tone="error" onRetry={reload}>
        {error}
      </Notice>
    );
  }
  if (!data) return null;

  const due = data.filter((i) => i.due_today);

  return (
    <section aria-labelledby="today-heading">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 id="today-heading" className="text-2xl font-playfair font-semibold">
          Bugünün niyetleri
        </h2>
        <Link href="/gunluk" className="text-accent hover:underline underline-offset-4">
          Günlüğüm
        </Link>
      </div>

      {due.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-6 text-surface/80">
          {data.length === 0 ? (
            <>
              Her gün, her Cuma ya da her kandilde kendine hatırlatmak istediğin bir niyet
              var mı?{' '}
              <Link href="/gunluk" className="text-accent underline underline-offset-4">
                İlk niyetini ekle
              </Link>
            </>
          ) : (
            'Bugün sırası gelen bir niyetin yok.'
          )}
        </p>
      ) : (
        <ul className="space-y-3">
          {due.map((i) => (
            <li key={i.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg break-words">{i.title}</p>
                  {i.streak > 1 && (
                    <p className="text-surface/70">{i.streak} kez üst üste</p>
                  )}
                </div>
                {i.done_today ? (
                  <span className="text-emerald-300">✓ Bugün yazdın</span>
                ) : (
                  openId !== i.id && (
                    <button
                      onClick={() => setOpenId(i.id)}
                      className="rounded-full border border-accent/50 px-4 py-2 text-accent hover:bg-accent/10"
                    >
                      Yaz
                    </button>
                  )
                )}
              </div>
              {openId === i.id && !i.done_today && (
                <div className="mt-4">
                  <EntryForm
                    label={i.note ?? 'Bugün bu niyetin için ne yazmak istersin?'}
                    onCancel={() => setOpenId(null)}
                    onSave={async (content) => {
                      await createJournalEntry({ content, intention_id: i.id });
                      setOpenId(null);
                      await reload();
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
