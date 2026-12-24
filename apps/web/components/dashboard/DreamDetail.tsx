'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DREAM_CATEGORY_LABELS, type ReminderResponse } from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { deleteDream, fulfillDream, getDreamById } from '../../lib/api';
import { CATEGORY_ICONS } from '../../lib/constants';
import { formatDate } from '../../lib/date';
import ConfettiCelebration from '../animations/ConfettiCelebration';
import Button from '../ui/Button';
import { Textarea } from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

type Answer = Exclude<ReminderResponse, 'no_response'>;

const ANSWERS: { value: Answer; label: string; hint: string }[] = [
  { value: 'yes', label: '✨ Gerçekleşti', hint: 'Elhamdülillah' },
  { value: 'partial', label: '🌱 Yoldayım', hint: 'Adım adım ilerliyor' },
  { value: 'no', label: '⏳ Henüz değil', hint: 'Sabırla bekliyorum' },
];
const ANSWER_LABELS: Record<ReminderResponse, string> = {
  yes: 'Gerçekleşti',
  partial: 'Yoldayım',
  no: 'Henüz değil',
  no_response: 'Yanıtsız',
};
/** Hatırlatma e-postasındaki ?status= bağlantıları */
const FROM_EMAIL: Record<string, Answer> = {
  fulfilled: 'yes',
  ongoing: 'partial',
  waiting: 'no',
};

export default function DreamDetail({
  id,
  suggested,
}: {
  id: string;
  suggested?: string;
}) {
  const router = useRouter();
  const {
    data: dream,
    error,
    reload,
  } = useLoad(async () => (await getDreamById(id)).data!, id);
  const [opened, setOpened] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(
    FROM_EMAIL[suggested ?? ''] ?? null,
  );
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (error) {
    return (
      <div className="container mx-auto px-4 max-w-3xl space-y-4">
        <Notice tone="error" onRetry={reload}>
          {error}
        </Notice>
        <Link href="/dashboard" className="text-accent underline">
          Hayallerime dön
        </Link>
      </div>
    );
  }
  if (!dream)
    return <p className="text-center text-surface/70 py-24">Kapsülün açılıyor…</p>;

  const active = dream.status === 'active';
  const firstReminder = dream.remind_at?.[0];
  // İlk hatırlatma günü gelene kadar yazı mühürlü durur; sahibi isterse açabilir
  const sealed =
    active && !opened && !!firstReminder && new Date(firstReminder) > new Date();

  const submit = async () => {
    if (!answer) return;
    setSaving(true);
    setMessage(null);
    try {
      await fulfillDream(id, { response: answer, note: note.trim() || undefined });
      setCelebrate(answer === 'yes');
      setMessage({
        tone: 'success',
        text:
          answer === 'yes'
            ? 'Maşallah, hayalin gerçekleşti!'
            : 'Yanıtın yolculuğuna eklendi.',
      });
      setAnswer(null);
      setNote('');
      await reload();
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await deleteDream(id);
      router.push('/dashboard');
    } catch (err) {
      setConfirmDelete(false);
      setMessage({ tone: 'error', text: errorMessage(err) });
      setSaving(false);
    }
  };

  return (
    <article className="container mx-auto px-4 max-w-3xl space-y-10">
      <ConfettiCelebration isActive={celebrate} />

      <header>
        <Link href="/dashboard" className="text-surface/70 hover:text-accent">
          ← Hayallerim
        </Link>
        <h1 className="mt-4 text-4xl font-playfair font-bold break-words">
          {dream.title}
        </h1>
        <p className="mt-3 text-surface/70">
          {CATEGORY_ICONS[dream.category]} {DREAM_CATEGORY_LABELS[dream.category]} ·{' '}
          {formatDate(dream.created_at)} günü mühürlendi
          {dream.fulfilled_at && (
            <span className="text-accent">
              {' '}
              · {formatDate(dream.fulfilled_at)} günü gerçekleşti
            </span>
          )}
        </p>
      </header>

      {sealed ? (
        <section className="rounded-2xl border border-accent/30 bg-accent/5 p-10 text-center">
          <p className="text-5xl mb-4" aria-hidden="true">
            📜
          </p>
          <h2 className="text-2xl font-playfair mb-2">Bu hayal mühürlü</h2>
          <p className="text-surface/70 mb-6">
            {formatDate(firstReminder)} günü sana geri dönecek. Beklemek de duanın bir
            parçası.
          </p>
          <button
            onClick={() => setOpened(true)}
            className="text-accent underline underline-offset-4 hover:no-underline"
          >
            Yine de şimdi oku
          </button>
        </section>
      ) : (
        <section className="rounded-2xl bg-surface text-primary p-8 md:p-10 shadow-2xl">
          <h2 className="sr-only">Yazdıkların</h2>
          <p className="whitespace-pre-wrap break-words text-xl leading-relaxed">
            {dream.content}
          </p>
        </section>
      )}

      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      {active && (
        <section aria-labelledby="answer-heading" className="space-y-5">
          <h2 id="answer-heading" className="text-2xl font-playfair font-semibold">
            Hayalin şu an ne durumda?
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {ANSWERS.map((a) => (
              <button
                key={a.value}
                aria-pressed={answer === a.value}
                onClick={() => setAnswer(a.value)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  answer === a.value
                    ? 'border-accent bg-accent/15'
                    : 'border-white/10 bg-white/5 hover:border-accent/40'
                }`}
              >
                <span className="block text-lg">{a.label}</span>
                <span className="text-surface/70">{a.hint}</span>
              </button>
            ))}
          </div>
          {answer && (
            <>
              <Textarea
                label="Kendine bir not bırak (isteğe bağlı)"
                value={note}
                maxLength={2000}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button variant="gold" onClick={submit} loading={saving}>
                Kaydet
              </Button>
            </>
          )}
        </section>
      )}

      {dream.reminders.length > 0 && (
        <section aria-labelledby="journey-heading">
          <h2 id="journey-heading" className="text-2xl font-playfair font-semibold mb-5">
            Yolculuğun
          </h2>
          <ol className="border-l border-accent/30 pl-6 space-y-6">
            {dream.reminders.map((r) => (
              <li key={r.id}>
                <p className="text-surface">
                  <strong className="text-accent">{r.month_number}. ay</strong> ·{' '}
                  {formatDate(r.scheduled_at)}
                </p>
                <p className="text-surface/70">
                  {r.response && r.responded_at
                    ? `${ANSWER_LABELS[r.response]} (${formatDate(r.responded_at)})`
                    : r.sent_at
                      ? 'Hatırlatıldı, yanıtını bekliyor'
                      : active
                        ? 'Zamanını bekliyor'
                        : 'Gerek kalmadı'}
                </p>
                {r.note && <p className="mt-2 whitespace-pre-wrap italic">“{r.note}”</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {active && (
        <button
          onClick={() => setConfirmDelete(true)}
          className="text-surface/60 hover:text-red-300"
        >
          Bu hayali bırak
        </button>
      )}

      <Modal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Bu hayali bırak"
      >
        <p className="text-surface/80 mb-6">
          Hayalin listenden kalkar ve hatırlatma gelmez. Bunu geri alamazsın.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
            Vazgeç
          </Button>
          <Button variant="secondary" onClick={remove} loading={saving}>
            Hayali bırak
          </Button>
        </div>
      </Modal>
    </article>
  );
}
