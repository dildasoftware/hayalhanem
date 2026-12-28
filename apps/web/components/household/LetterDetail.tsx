'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { deleteLetter, deletePage, getLetter, savePage } from '../../lib/api';
import { formatDate } from '../../lib/date';
import { useDraft } from '../../lib/draft';
import { joinNames } from '../../lib/names';
import Envelope from '../dashboard/Envelope';
import Button from '../ui/Button';
import { Textarea } from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import World from '../world/World';

export default function LetterDetail({ id }: { id: string }) {
  const router = useRouter();
  const {
    data: letter,
    error,
    reload,
  } = useLoad(async () => (await getLetter(id)).data!, id);
  const [draft, setSaved] = useDraft(`mektup-${id}`);
  const [touched, setTouched] = useState(false);
  /** null: yazılan bırakılır, kayıtlı sayfa görünür */
  const setDraft = (text: string | null) => {
    setTouched(text !== null);
    setSaved(text ?? '');
  };
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<'page' | 'letter' | null>(null);
  const [message, setMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const mine = letter?.pages.find((p) => p.is_mine);
  const text = touched || draft ? draft : (mine?.content ?? '');

  const run = async (work: () => Promise<unknown>, done: string | null) => {
    setSaving(true);
    setMessage(null);
    try {
      await work();
      if (!done) return router.push('/hane');
      setDraft(null);
      await reload();
      setMessage({ tone: 'success', text: done });
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err) });
    } finally {
      setSaving(false);
      setConfirm(null);
    }
  };

  return (
    <article className="relative grid bg-gece">
      <div className="sticky top-0 h-svh self-start [grid-area:1/1]">
        <World view="mektup" />
      </div>
      <div className="relative mx-auto w-full min-w-0 max-w-3xl px-4 pb-[24svh] pt-28 [grid-area:1/1]">
        <div className="gece bg-gece/80 px-5 py-8 text-white md:px-10">
          <Link href="/hane" className="bag text-xl">
            Hanene dön
          </Link>
          {error ? (
            <div className="mt-6">
              <Notice tone="error" onRetry={reload}>
                {error}
              </Notice>
            </div>
          ) : !letter ? (
            <p className="mt-6 text-xl">Mektup getiriliyor…</p>
          ) : (
            <>
              <h1 className="mt-4 break-words text-baslik">{letter.title}</h1>
              <p className="mt-3 text-xl">
                {letter.writers.length > 0
                  ? `${joinNames(letter.writers)} yazdı.`
                  : letter.is_open
                    ? 'Bu mektuba kimse yazmadı.'
                    : 'İlk sayfayı sen yaz.'}
              </p>
              {letter.pages.length > 0 || !letter.is_open ? (
                <Envelope
                  key={String(letter.is_open)}
                  sealed
                  locked={!letter.is_open}
                  note={
                    letter.is_open
                      ? 'Günü geldi. Mührü birlikte kırın.'
                      : `${formatDate(letter.opens_on)} günü hepinize birden açılacak.`
                  }
                >
                  <div className="space-y-12">
                    {letter.pages.map((p, i) => (
                      <section key={i}>
                        <p className="satirli whitespace-pre-wrap break-words text-xl md:text-2xl">
                          {p.content}
                        </p>
                        <p className="mt-3 text-right font-display text-2xl">{p.name}</p>
                      </section>
                    ))}
                  </div>
                </Envelope>
              ) : null}
            </>
          )}
        </div>

        {letter && (!letter.is_open || mine || letter.can_delete || message) && (
          <div className="space-y-6 bg-kagit px-5 py-8 md:px-10">
            {message && <Notice tone={message.tone}>{message.text}</Notice>}
            {!letter.is_open && (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(() => savePage(id, text.trim()), 'Sayfan zarfa kondu.');
                }}
              >
                <h2 className="text-ara">
                  {mine ? 'Senin sayfan' : 'Kendi sayfanı yaz'}
                </h2>
                <Textarea
                  label="Sayfan"
                  hint={`${formatDate(letter.opens_on)} gününe kadar yalnızca sen görürsün, dilediğince değiştirebilirsin.`}
                  value={text}
                  rows={8}
                  maxLength={5000}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <Button
                  type="submit"
                  loading={saving}
                  disabled={!text.trim() || text.trim() === mine?.content}
                >
                  {mine ? 'Değişikliği kaydet' : 'Zarfa koy'}
                </Button>
              </form>
            )}
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-lal">
              {mine && (
                <button
                  onClick={() => setConfirm('page')}
                  className="underline underline-offset-4"
                >
                  Sayfamı sil
                </button>
              )}
              {letter.can_delete && (
                <button
                  onClick={() => setConfirm('letter')}
                  className="underline underline-offset-4"
                >
                  Mektubu kaldır
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'page' ? 'Sayfanı sil' : 'Mektubu kaldır'}
      >
        <p className="mb-6 text-xl">
          {confirm === 'page'
            ? 'Yazdığın sayfa mektuptan tamamen silinir. Bunu geri alamazsın.'
            : 'Mektup ve varsa senin sayfan silinir. Bunu geri alamazsın.'}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirm(null)}>
            Vazgeç
          </Button>
          <Button
            loading={saving}
            onClick={() =>
              confirm === 'page'
                ? run(() => deletePage(id), 'Sayfan silindi.')
                : run(() => deleteLetter(id), null)
            }
          >
            {confirm === 'page' ? 'Sayfamı sil' : 'Mektubu kaldır'}
          </Button>
        </div>
      </Modal>
    </article>
  );
}
