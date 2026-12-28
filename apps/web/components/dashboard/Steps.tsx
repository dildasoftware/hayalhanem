'use client';

import { useState } from 'react';
import {
  MAX_STEPS,
  TREE_STAGE_LABELS,
  treeStage,
  type DreamStep,
} from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { addStep, deleteStep, setStepDone } from '../../lib/api';
import Notice from '../ui/Notice';

/**
 * Hayale giden adımlar. Tamamlanan her adım yandaki ağacı büyütür; değişiklik önce ekranda
 * görünür, kaydedilemezse geri alınır.
 */
export default function Steps({
  dreamId,
  steps,
  onChange,
  fulfilled,
}: {
  dreamId: string;
  steps: DreamStep[];
  onChange: (steps: DreamStep[]) => void;
  fulfilled: boolean;
}) {
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [news, setNews] = useState('');
  const done = steps.filter((s) => s.done_at).length;

  const save = async (
    next: DreamStep[] | null,
    work: () => Promise<DreamStep[] | void>,
  ) => {
    setBusy(true);
    setError(null);
    if (next) onChange(next);
    try {
      const result = await work();
      if (result) onChange(result);
      return true;
    } catch (err) {
      onChange(steps);
      setNews('');
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = title.trim();
    if (!text || busy) return;
    const saved = await save(null, async () => [
      ...steps,
      (await addStep(dreamId, text)).data!,
    ]);
    if (saved) setTitle('');
  };

  const toggle = (step: DreamStep) => {
    if (busy) return;
    const now = step.done_at ? null : new Date().toISOString();
    const before = treeStage(done);
    const after = treeStage(done + (now ? 1 : -1));
    setNews(
      !now
        ? ''
        : after === before
          ? 'Ağacın biraz daha büyüdü.'
          : `Ağacın büyüdü: ${TREE_STAGE_LABELS[after]}.`,
    );
    void save(
      steps.map((s) => (s.id === step.id ? { ...s, done_at: now } : s)),
      async () => {
        await setStepDone(dreamId, step.id, !!now);
      },
    );
  };

  const remove = (step: DreamStep) => {
    if (busy) return;
    void save(
      steps.filter((s) => s.id !== step.id),
      async () => {
        await deleteStep(dreamId, step.id);
      },
    );
  };

  if (fulfilled && steps.length === 0) return null;

  return (
    <section aria-labelledby="steps-heading" className="mt-8 max-w-lg">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="steps-heading" className="text-ara">
          Adımların
        </h2>
        {steps.length > 0 && (
          <p className="text-xl tabular-nums">
            {done}/{steps.length} tamam
          </p>
        )}
      </div>
      {steps.length === 0 && (
        <p className="mt-2 text-xl">
          Bu hayale giden ilk küçük adım ne? Tamamladığında ağacın büyüyecek.
        </p>
      )}

      <ul className="mt-3">
        {steps.map((s) => (
          <li
            key={s.id}
            className="group flex items-start gap-3 border-b border-white/20 py-3"
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={!!s.done_at}
                disabled={fulfilled}
                onChange={() => toggle(s)}
              />
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-safran-acik transition-colors peer-checked:bg-safran peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-safran">
                <svg
                  viewBox="0 0 20 20"
                  className={`h-4 w-4 text-murekkep ${s.done_at ? '' : 'invisible'}`}
                  aria-hidden="true"
                >
                  <path
                    d="M4 10.5l4 4 8-9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span
                className={`min-w-0 break-words text-xl ${s.done_at ? 'text-white/80' : ''}`}
              >
                {s.title}
              </span>
            </label>
            {!fulfilled && (
              <button
                onClick={() => remove(s)}
                aria-label={`“${s.title}” adımını sil`}
                className="shrink-0 rounded px-2 text-xl text-white/70 hover:text-white"
              >
                ×
              </button>
            )}
          </li>
        ))}
      </ul>

      {!fulfilled &&
        (steps.length < MAX_STEPS ? (
          <form onSubmit={add} className="mt-4 flex gap-3">
            <input
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Yeni adım"
              placeholder="Pasaport başvurusu yap"
              className="min-w-0 flex-1 rounded-md border-2 border-white/50 bg-gece/50 px-4 py-2 text-xl placeholder:text-white/60 focus:border-safran focus:outline-none"
            />
            <button
              disabled={!title.trim() || busy}
              className="rounded-md bg-lal px-5 py-2 text-xl font-bold transition-colors hover:bg-lal-koyu disabled:opacity-50"
            >
              Ekle
            </button>
          </form>
        ) : (
          <p className="mt-4 text-lg">
            Bir hayal için {MAX_STEPS} adım yeter. Yeni adım eklemek için birini sil.
          </p>
        ))}

      <p aria-live="polite" className="mt-3 min-h-[1.75rem] text-xl text-safran-acik">
        {news}
      </p>
      {error && <Notice tone="error">{error}</Notice>}
    </section>
  );
}
