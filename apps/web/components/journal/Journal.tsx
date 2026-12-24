'use client';

import { useState } from 'react';
import { toHijri, type JournalEntry } from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import {
  createJournalEntry,
  deleteJournalEntry,
  getIntentions,
  getJournal,
  updateJournalEntry,
} from '../../lib/api';
import { formatDate } from '../../lib/date';
import TodayCard from '../dashboard/TodayCard';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import EntryForm from './EntryForm';
import IntentionManager from './IntentionManager';

const PAGE_SIZE = 10;

export default function Journal() {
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
    <div className="container mx-auto px-4">
      <header className="mb-10">
        <h1 className="text-4xl font-playfair font-bold mb-2">Manevi günlüğüm</h1>
        <p className="text-surface/70 text-lg">
          Bugünü yaz, yarın dönüp bakacağın bir iz bırak.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-10 min-w-0">
          {waiting.map((i) => (
            <section
              key={i.id}
              className="rounded-2xl border border-accent/30 bg-accent/5 p-6"
            >
              <h2 className="text-xl font-playfair font-semibold mb-4 break-words">
                {i.title}
              </h2>
              <EntryForm
                label={i.note ?? 'Bugün bu niyetin için ne yazmak istersin?'}
                onSave={(content) => add(content, i.id)}
              />
            </section>
          ))}

          <section aria-labelledby="free-heading">
            <h2 id="free-heading" className="text-2xl font-playfair font-semibold mb-4">
              Bugün içinden geçenler
            </h2>
            <EntryForm label="Serbestçe yaz" onSave={(content) => add(content)} />
          </section>

          <section aria-labelledby="past-heading">
            <h2 id="past-heading" className="text-2xl font-playfair font-semibold mb-5">
              Sayfalarım
            </h2>
            {actionError && <Notice tone="error">{actionError}</Notice>}
            {entries.error ? (
              <Notice tone="error" onRetry={entries.reload}>
                {entries.error}
              </Notice>
            ) : !entries.data ? (
              <p className="text-surface/70">Sayfaların getiriliyor…</p>
            ) : entries.data.total === 0 ? (
              <p className="text-surface/70">
                Henüz yazı yok. İlk sayfan yukarıda seni bekliyor.
              </p>
            ) : (
              <ol className="space-y-8">
                {entries.data.data?.map((entry) => (
                  <li key={entry.id} className="border-l-2 border-accent/40 pl-5">
                    <p className="text-surface/70">
                      {formatDate(entry.entry_date)} · {toHijri(entry.entry_date).label}
                    </p>
                    {entry.intention && (
                      <p className="text-accent break-words">{entry.intention.title}</p>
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
                        <p className="mt-2 whitespace-pre-wrap break-words text-lg leading-relaxed">
                          {entry.content}
                        </p>
                        <div className="mt-2 flex gap-5 text-surface/60">
                          <button
                            className="hover:text-accent"
                            onClick={() => setEditingId(entry.id)}
                          >
                            Düzenle
                          </button>
                          <button
                            className="hover:text-red-300"
                            onClick={() => setToDelete(entry)}
                          >
                            Sil
                          </button>
                        </div>
                      </>
                    )}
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
                <span className="text-surface/70">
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

        <aside className="space-y-10 min-w-0">
          <TodayCard />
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
        <p className="mb-6 text-surface/80">Bu günlük yazısı kalıcı olarak silinecek.</p>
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
  );
}
