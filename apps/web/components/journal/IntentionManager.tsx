'use client';

import { useState } from 'react';
import {
  describeSchedule,
  WEEKDAY_LABELS,
  type IntentionSchedule,
  type IntentionWithProgress,
} from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { createIntention, deleteIntention, updateIntention } from '../../lib/api';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import Tesbih from './Tesbih';

const SCHEDULES: { value: IntentionSchedule; label: string }[] = [
  { value: 'daily', label: 'Her gün' },
  { value: 'weekly', label: 'Haftada bir' },
  { value: 'monthly', label: 'Ayda bir' },
  { value: 'holy_days', label: 'Kandil ve bayramlarda' },
];
// Hafta Pazartesi başlar; değerler JS gün numarasıdır (0 = Pazar)
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const selectClass =
  'rounded-md border-2 border-murekkep/25 bg-kagit px-3 py-2.5 text-xl hover:border-murekkep/45';

export default function IntentionManager({
  intentions,
  onChange,
}: {
  intentions: IntentionWithProgress[];
  onChange: () => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [schedule, setSchedule] = useState<IntentionSchedule>('daily');
  const [weekday, setWeekday] = useState(5);
  const [monthDay, setMonthDay] = useState(1);
  const [emailPrompt, setEmailPrompt] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<IntentionWithProgress | null>(null);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      await onChange();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await run(() =>
      createIntention({
        title: title.trim(),
        schedule,
        weekday: schedule === 'weekly' ? weekday : null,
        month_day: schedule === 'monthly' ? monthDay : null,
        email_prompt: emailPrompt,
      }),
    );
    if (ok) {
      setTitle('');
      setAdding(false);
    }
  };

  return (
    <section aria-labelledby="intentions-heading" className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 id="intentions-heading" className="text-ara">
          Niyetlerim
        </h2>
        {!adding && (
          <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
            Niyet ekle
          </Button>
        )}
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {adding && (
        <form onSubmit={add} className="space-y-5 bg-kagit p-5">
          <Input
            label="Niyetin"
            placeholder="Bugün üç şeye şükret"
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-murekkep/80">Ne zaman?</span>
              <select
                className={selectClass}
                value={schedule}
                onChange={(e) => setSchedule(e.target.value as IntentionSchedule)}
              >
                {SCHEDULES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            {schedule === 'weekly' && (
              <label className="flex flex-col gap-1">
                <span className="text-murekkep/80">Hangi gün?</span>
                <select
                  className={selectClass}
                  value={weekday}
                  onChange={(e) => setWeekday(Number(e.target.value))}
                >
                  {WEEK_ORDER.map((d) => (
                    <option key={d} value={d}>
                      {WEEKDAY_LABELS[d]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {schedule === 'monthly' && (
              <label className="flex flex-col gap-1">
                <span className="text-murekkep/80">Ayın kaçı?</span>
                <select
                  className={selectClass}
                  value={monthDay}
                  onChange={(e) => setMonthDay(Number(e.target.value))}
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[#C21F3A]"
              checked={emailPrompt}
              onChange={(e) => setEmailPrompt(e.target.checked)}
            />
            O gün sabah bana hatırlat
          </label>
          <div className="flex gap-3">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={busy}
              disabled={!title.trim()}
            >
              Niyet et
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setAdding(false)}
            >
              Vazgeç
            </Button>
          </div>
        </form>
      )}

      {intentions.length === 0 && !adding ? (
        <p className="text-murekkep/80">
          Tekrar eden bir niyetin yok. Küçük ve devamlı olanı seçmek iyi bir başlangıç.
        </p>
      ) : (
        <ul>
          {intentions.map((i) => (
            <li
              key={i.id}
              className={`border-t-2 border-murekkep/15 py-5 ${i.is_active ? '' : 'opacity-70'}`}
            >
              <p className="break-words text-xl font-bold">{i.title}</p>
              <p className="text-murekkep/80">
                {describeSchedule(i)}
                {!i.is_active && ', duraklatıldı'}
              </p>
              {i.is_active && <Tesbih streak={i.streak} />}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-murekkep/80">
                <button
                  disabled={busy}
                  className="hover:text-lal"
                  onClick={() =>
                    run(() => updateIntention(i.id, { is_active: !i.is_active }))
                  }
                >
                  {i.is_active ? 'Duraklat' : 'Sürdür'}
                </button>
                <button
                  disabled={busy}
                  className="hover:text-lal"
                  onClick={() =>
                    run(() => updateIntention(i.id, { email_prompt: !i.email_prompt }))
                  }
                >
                  {i.email_prompt ? 'Hatırlatmayı kapat' : 'Hatırlatmayı aç'}
                </button>
                <button
                  disabled={busy}
                  className="hover:text-lal"
                  onClick={() => setToDelete(i)}
                >
                  Sil
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Niyeti sil">
        <p className="mb-6 text-murekkep/80">
          “{toDelete?.title}” silinecek. Bu niyet için yazdığın günlük sayfaları sende
          kalır.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setToDelete(null)}>
            Vazgeç
          </Button>
          <Button
            variant="secondary"
            loading={busy}
            onClick={async () => {
              await run(() => deleteIntention(toDelete!.id));
              setToDelete(null);
            }}
          >
            Niyeti sil
          </Button>
        </div>
      </Modal>
    </section>
  );
}
