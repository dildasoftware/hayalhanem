'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLoad } from '../../hooks/useLoad';
import { createJournalEntry, getIntentions } from '../../lib/api';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import EntryForm from './EntryForm';
import Tesbih from './Tesbih';

/** Panelde bugün sırası gelen niyetler; yerinde yazılabilir. */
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
      <h2 id="today-heading" className="text-baslik">
        Bugünkü niyetin
      </h2>

      {due.length === 0 ? (
        <p className="mt-4 max-w-xl text-xl">
          {data.length === 0 ? (
            <>
              Her sabah, her Cuma ya da her kandilde kendine hatırlatmak istediğin bir şey
              var mı?{' '}
              <Link href="/gunluk" className="bag">
                İlk niyetini ekle
              </Link>
            </>
          ) : (
            <>
              Bugün sırası gelen bir niyetin yok.{' '}
              <Link href="/gunluk" className="bag">
                Yine de günlüğüne yaz
              </Link>
            </>
          )}
        </p>
      ) : (
        <ul className="mt-4">
          {due.map((i) => (
            <li key={i.id} className="border-b-2 border-murekkep/15 py-5">
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
                <p className="min-w-0 flex-1 basis-64 break-words text-2xl">{i.title}</p>
                <Tesbih streak={i.streak} />
                {i.done_today ? (
                  <p className="w-28 font-bold text-cini">Bugün yazdın</p>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={`w-28 ${openId === i.id ? 'invisible' : ''}`}
                    onClick={() => setOpenId(i.id)}
                  >
                    Yaz
                  </Button>
                )}
              </div>
              {openId === i.id && !i.done_today && (
                <div className="mt-5 max-w-2xl">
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
