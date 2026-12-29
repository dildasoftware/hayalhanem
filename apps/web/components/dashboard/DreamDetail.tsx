'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  TREE_STAGE_LABELS,
  treeStage,
  type DreamStep,
  type ReminderResponse,
} from '@hayalhanem/shared';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { deleteDream, fulfillDream, getDreamById } from '../../lib/api';
import { formatDate } from '../../lib/date';
import Button from '../ui/Button';
import { Textarea } from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import Envelope from './Envelope';
import { WAIT_PHASE } from '../../lib/moon';
import Moon from '../scene/Moon';
import World from '../world/World';
import DreamSharing from './DreamSharing';
import Steps from './Steps';

type Answer = Exclude<ReminderResponse, 'no_response'>;

const ANSWERS: { value: Answer; label: string; hint: string }[] = [
  { value: 'yes', label: 'Gerçekleşti', hint: 'Elhamdülillah' },
  { value: 'partial', label: 'Yoldayım', hint: 'Adım adım ilerliyor' },
  { value: 'no', label: 'Henüz değil', hint: 'Sabırla bekliyorum' },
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

const NO_STEPS: DreamStep[] = [];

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
  // Adımlar ekranda hemen değişir; sunucudan gelen liste ilk değerdir
  const [edited, setEdited] = useState<DreamStep[] | null>(null);
  const steps = edited ?? dream?.steps ?? NO_STEPS;
  const done = steps.filter((s) => s.done_at).length;
  const fulfilled = dream?.status === 'fulfilled';
  const trees = useMemo(() => [{ id, done, fulfilled }], [id, done, fulfilled]);
  const [answer, setAnswer] = useState<Answer | null>(
    FROM_EMAIL[suggested ?? ''] ?? null,
  );
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (error) {
    return (
      <div className="gece sayfa space-y-4 bg-gece pb-24 pt-32">
        <Notice tone="error" onRetry={reload}>
          {error}
        </Notice>
        <Link href="/dashboard" className="bag">
          Bahçene dön
        </Link>
      </div>
    );
  }
  if (!dream) {
    return (
      <p className="min-h-[70svh] bg-gece pt-40 text-center text-xl text-white">
        Mektubun getiriliyor…
      </p>
    );
  }

  const active = dream.status === 'active';
  const firstReminder = dream.remind_at?.[0];
  // İlk hatırlatma günü gelene kadar mektup mühürlü durur; sahibi isterse açabilir
  const sealed = active && !!firstReminder && new Date(firstReminder) > new Date();

  const submit = async () => {
    if (!answer) return;
    setSaving(true);
    setMessage(null);
    try {
      await fulfillDream(id, { response: answer, note: note.trim() || undefined });
      setMessage({
        tone: 'success',
        text:
          answer === 'yes'
            ? 'Maşallah, hayalin gerçekleşti! Ağacın çiçek açtı.'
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
    <article>
      <div className="gece relative bg-gece text-white md:grid">
        {/* Adımlar kayarken ağaç görünür kalır: telefonda üstte, geniş ekranda sağda */}
        <div className="sticky top-0 z-10 h-[44svh] md:z-0 md:h-svh md:self-start md:[grid-area:1/1]">
          <World
            view="fidan"
            trees={trees}
            focus={id}
            poster={`/dunya/agac-${treeStage(done, fulfilled)}.webp`}
          />
          <div className="ortu pointer-events-none absolute inset-y-0 left-0 hidden w-[64%] bg-gradient-to-r from-gece/90 via-gece/70 to-transparent md:block" />
        </div>
        <div className="sayfa relative pb-14 pt-6 md:min-h-svh md:pt-28 md:[grid-area:1/1]">
          <Link href="/dashboard" className="bag text-xl">
            Bahçene dön
          </Link>
          <h1 className="mt-4 max-w-[14ch] break-words text-baslik">{dream.title}</h1>
          <p className="mt-3 max-w-lg text-xl">
            <strong className="text-safran-acik">
              {TREE_STAGE_LABELS[treeStage(done, fulfilled)]}
            </strong>
            , {formatDate(dream.created_at)} günü mühürlendi.
            {dream.fulfilled_at && ` ${formatDate(dream.fulfilled_at)} günü gerçekleşti.`}
          </p>
          {dream.status !== 'abandoned' && (
            <Steps
              dreamId={id}
              steps={steps}
              onChange={setEdited}
              fulfilled={fulfilled}
            />
          )}
        </div>
      </div>

      <div className="gece bg-gece pb-20 pt-4 text-white">
        <div className="mx-auto max-w-3xl px-5">
          <Envelope
            key={dream.id}
            sealed={sealed}
            note={
              <>
                {firstReminder && `${formatDate(firstReminder)} günü sana dönecek. `}
                Beklemek istemezsen mührü kırıp şimdi okuyabilirsin.
              </>
            }
          >
            <p className="satirli whitespace-pre-wrap break-words text-xl md:text-2xl">
              {dream.content}
            </p>
          </Envelope>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-16 px-5 py-16">
        {message && <Notice tone={message.tone}>{message.text}</Notice>}

        {active && (
          <section aria-labelledby="answer-heading">
            <h2 id="answer-heading" className="text-ara">
              Bu hayal şu an nerede?
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {ANSWERS.map((a) => (
                <button
                  key={a.value}
                  aria-pressed={answer === a.value}
                  onClick={() => setAnswer(a.value)}
                  className="rounded-md border-2 border-murekkep/25 bg-kagit px-5 py-4 text-left transition-colors hover:border-murekkep aria-pressed:border-murekkep aria-pressed:bg-murekkep aria-pressed:text-white"
                >
                  <span className="block text-xl font-bold">{a.label}</span>
                  {a.hint}
                </button>
              ))}
            </div>
            {answer && (
              <div className="mt-6 space-y-5">
                <Textarea
                  label="Kendine bir not bırak (isteğe bağlı)"
                  value={note}
                  maxLength={2000}
                  onChange={(e) => setNote(e.target.value)}
                />
                <Button onClick={submit} loading={saving}>
                  Yanıtı kaydet
                </Button>
              </div>
            )}
          </section>
        )}

        {dream.status !== 'abandoned' && (
          <DreamSharing
            dreamId={id}
            householdId={dream.household_id}
            amens={dream.amens}
            onChange={reload}
          />
        )}

        {dream.reminders.length > 0 && (
          <section aria-labelledby="journey-heading">
            <h2 id="journey-heading" className="mb-5 text-ara">
              Yolculuğu
            </h2>
            <ol className="space-y-7">
              {dream.reminders.map((r) => (
                <li key={r.id} className="grid grid-cols-[3.5rem_1fr] gap-4">
                  <Moon
                    phase={WAIT_PHASE[r.month_number] ?? 0.5}
                    className={`h-12 w-12 ${r.responded_at || r.sent_at ? '' : 'opacity-50'}`}
                  />
                  <div>
                    <p className="text-xl font-bold">{formatDate(r.scheduled_at)}</p>
                    <p className="text-murekkep/80">
                      {r.response && r.responded_at
                        ? `${ANSWER_LABELS[r.response]} dedin, ${formatDate(r.responded_at)}`
                        : r.sent_at
                          ? 'Mektubun geldi, yanıtını bekliyor'
                          : active
                            ? `${r.month_number === 0 ? 'Bir hafta' : `${r.month_number}. ay`} mektubu zamanını bekliyor`
                            : 'Bu mektuba gerek kalmadı'}
                    </p>
                    {r.note && (
                      <p className="mt-2 whitespace-pre-wrap text-xl italic">{r.note}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {active && (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-lal underline decoration-lal/40 decoration-2 underline-offset-4 hover:decoration-lal"
          >
            Bu hayali bırak
          </button>
        )}
      </div>

      <Modal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Bu hayali bırak"
      >
        <p className="mb-6 text-xl">
          Hayalinin ağacı bahçenden kalkar ve mektubu gelmez. Bunu geri alamazsın.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
            Vazgeç
          </Button>
          <Button onClick={remove} loading={saving}>
            Hayali bırak
          </Button>
        </div>
      </Modal>
    </article>
  );
}
