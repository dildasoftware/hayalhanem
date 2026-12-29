'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toHijri, type JournalEntry } from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import {
  createJournalEntry,
  deleteJournalEntry,
  getIntentions,
  getJournal,
  updateJournalEntry,
} from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import { phaseName, phaseOf } from '../../lib/moon';
import Moon from '../scene/Moon';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import World from '../world/World';
import EntryForm from './EntryForm';
import IntentionManager from './IntentionManager';

const PAGE_SIZE = 10;

export default function Journal() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIstanbul()), []);
  const [page, setPage] = useState(1);
  const intentions = useLoad(async () => (await getIntentions()).data ?? []);
  const entries = useLoad(() => getJournal(page, PAGE_SIZE), String(page));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<JournalEntry | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const refresh = async () => {
    await Promise.all([intentions.reload(), entries.reload()]);
  };
  const add = async (content: string, intentionId?: string) => {
    await createJournalEntry({ content, intention_id: intentionId });
    if (page !== 1) setPage(1);
    await refresh();
  };
  const remove = async () => {
    setActionError(null);
    try {
      await deleteJournalEntry(toDelete!.id);
      await refresh();
    } catch (err) {
      setActionError(errorMessage(err));
    }
    setToDelete(null);
  };

  const waiting = intentions.data?.filter((i) => i.due_today && !i.done_today) ?? [];

  return (
    <>
      <section className="gece relative overflow-hidden bg-gece text-white">
        <World view="gok" />
        <div className="perde pointer-events-none absolute inset-0" />
        <header className="sayfa relative flex min-h-[62svh] flex-col pb-14 pt-28 md:min-h-[60svh] md:justify-end">
          {today && (
            <div className="flex items-center gap-5 md:gap-8">
              <Moon
                phase={phaseOf(today)}
                className="h-20 w-20 shrink-0 drop-shadow-[0_0_28px_rgba(255,226,160,0.45)] md:h-32 md:w-32"
              />
              <div>
                <h1 className="text-baslik">{toHijri(today).label}</h1>
                <p className="mt-1 text-xl">
                  {formatDate(today)}. Bu gece ay:{' '}
                  {phaseName(phaseOf(today)).toLocaleLowerCase('tr')}.
                </p>
              </div>
            </div>
          )}
        </header>
      </section>
      <div className="sayfa pb-24 pt-14 md:pt-20">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-20">
          <div className="min-w-0 space-y-14">
            {waiting.map((i) => (
              <section key={i.id} className="bg-kagit p-6 md:p-9">
                <h2 className="mb-4 break-words text-ara">{i.title}</h2>
                <EntryForm
                  label={i.note ?? 'Bugün bu niyetin için ne yazmak istersin?'}
                  draftKey={`niyet-${i.id}`}
                  onSave={(content) => add(content, i.id)}
                />
              </section>
            ))}

            <section aria-labelledby="free-heading" className="bg-kagit p-6 md:p-10">
              <h2 id="free-heading" className="mb-4 text-ara">
                Bugün içinden geçenler
              </h2>
              <EntryForm
                label="Serbestçe yaz"
                draftKey="gunluk"
                onSave={(content) => add(content)}
              />
              <p className="mt-5 text-xl">
                Nereden başlayacağını bilmiyorsan{' '}
                <Link href="/nasilsin" className="bag">
                  nasıl olduğunu seç
                </Link>
                , sana bir soru soralım.
              </p>
            </section>

            <section aria-labelledby="past-heading">
              <h2 id="past-heading" className="mb-4 text-ara">
                Sayfalarım
              </h2>
              {actionError && <Notice tone="error">{actionError}</Notice>}
              {entries.error ? (
                <Notice tone="error" onRetry={entries.reload}>
                  {entries.error}
                </Notice>
              ) : !entries.data ? (
                <p className="text-murekkep/80">Sayfaların getiriliyor…</p>
              ) : entries.data.total === 0 ? (
                <p className="text-murekkep/80">
                  Henüz yazı yok. İlk sayfan yukarıda seni bekliyor.
                </p>
              ) : (
                <ol className="space-y-12">
                  {entries.data.data?.map((entry) => (
                    <li
                      key={entry.id}
                      className="grid gap-x-6 gap-y-3 sm:grid-cols-[3rem_1fr]"
                    >
                      <Moon phase={phaseOf(entry.entry_date)} className="h-12 w-12" />
                      <div className="min-w-0">
                        <p className="text-murekkep/80">
                          {formatDate(entry.entry_date)},{' '}
                          {toHijri(entry.entry_date).label}
                        </p>
                        {entry.lantern && (
                          <p className="text-xl font-bold">Ramazan kandili</p>
                        )}
                        {entry.intention && (
                          <p className="break-words text-xl font-bold">
                            {entry.intention.title}
                          </p>
                        )}
                        {editingId === entry.id ? (
                          <div className="mt-3">
                            <EntryForm
                              label="Yazını düzenle"
                              initial={entry.content}
                              submitLabel="Kaydet"
                              onCancel={() => setEditingId(null)}
                              onSave={async (content) => {
                                await updateJournalEntry(entry.id, content);
                                setEditingId(null);
                                await entries.reload();
                              }}
                            />
                          </div>
                        ) : (
                          <>
                            <p className="mt-2 whitespace-pre-wrap break-words text-xl leading-relaxed">
                              {entry.content}
                            </p>
                            <div className="mt-2 flex gap-5 text-murekkep/80">
                              <button
                                className="hover:text-lal"
                                onClick={() => setEditingId(entry.id)}
                              >
                                Düzenle
                              </button>
                              <button
                                className="hover:text-lal"
                                onClick={() => setToDelete(entry)}
                              >
                                Sil
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {entries.data && entries.data.totalPages > 1 && (
                <nav aria-label="Sayfalar" className="mt-8 flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Daha yeni
                  </Button>
                  <span className="text-murekkep/80">
                    {page} / {entries.data.totalPages}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={page >= entries.data.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Daha eski
                  </Button>
                </nav>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-14">
            {intentions.error ? (
              <Notice tone="error" onRetry={intentions.reload}>
                {intentions.error}
              </Notice>
            ) : (
              intentions.data && (
                <IntentionManager
                  intentions={intentions.data}
                  onChange={intentions.reload}
                />
              )
            )}
          </aside>
        </div>

        <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Yazıyı sil">
          <p className="mb-6 text-murekkep/80">
            Bu günlük yazısı kalıcı olarak silinecek.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setToDelete(null)}>
              Vazgeç
            </Button>
            <Button variant="secondary" onClick={remove}>
              Yazıyı sil
            </Button>
          </div>
        </Modal>
      </div>
    </>
  );
}
