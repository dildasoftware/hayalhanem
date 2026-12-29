'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DREAM_CATEGORY_LABELS, limitsFor, type DreamCategory } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { createDream, getCurrentUser } from '../../lib/api';
import { formatDate } from '../../lib/date';
import { takeDraftTitle, useDraft } from '../../lib/draft';
import { WAIT_PHASE } from '../../lib/moon';
import { SALES_OPEN } from '../../lib/sales';
import Moon from '../scene/Moon';
import WaxSeal from '../scene/WaxSeal';
import Notice from '../ui/Notice';
import SealRitual from './SealRitual';

/** Süre uzadıkça ay dolar: hilalden dolunaya */
const INTERVALS = [
  { months: 0, label: '1 hafta' },
  { months: 1, label: '1 ay' },
  { months: 3, label: '3 ay' },
  { months: 6, label: '6 ay' },
  { months: 12, label: '1 yıl' },
];
const MIN_LENGTH = 10;

/** Gelecekteki kendine mektup. Tek sayfa: yaz, zamanını seç, mühürle. */
export default function DreamForm() {
  const [title, setTitle, titleBack] = useDraft('hayal-adi');
  const [content, setContent, contentBack] = useDraft('hayal-mektubu');
  const [category, setCategory] = useState<DreamCategory>('diger');
  const [intervals, setIntervals] = useState<number[]>([1]);
  const [allowed, setAllowed] = useState<number[]>(
    limitsFor('free', SALES_OPEN).reminderIntervals,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sealed, setSealed] = useState<{
    id: string;
    title: string;
    returnsAt: string;
  } | null>(null);

  useEffect(() => {
    const draft = takeDraftTitle();
    if (draft) setTitle(draft);
    getCurrentUser()
      .then(({ data }) => {
        if (data) setAllowed(limitsFor(data.plan, SALES_OPEN).reminderIntervals);
      })
      // Plan okunamazsa ücretsiz aralıklar gösterilir; kaydederken API yine denetler
      .catch(() => undefined);
    // Yalnızca sayfa açılırken
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (months: number) =>
    setIntervals((prev) =>
      prev.includes(months) ? prev.filter((m) => m !== months) : [...prev, months],
    );

  const missing = !title.trim()
    ? 'Mühürlemek için hayaline bir ad ver.'
    : content.trim().length < MIN_LENGTH
      ? 'Mühürlemek için birkaç kelime daha yaz.'
      : intervals.length === 0
        ? 'Mektubun ne zaman dönsün? En az bir zaman seç.'
        : null;

  const seal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missing) return;
    setSaving(true);
    setError(null);
    try {
      const { data } = await createDream({
        title: title.trim(),
        content: content.trim(),
        category,
        remind_intervals: [...intervals].sort((a, b) => a - b),
        is_private: true,
      });
      setTitle('');
      setContent('');
      setSealed({
        id: data!.id,
        title: data!.title,
        returnsAt: data!.next_remind_at ?? data!.created_at,
      });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  if (sealed) return <SealRitual {...sealed} />;

  return (
    <form
      onSubmit={seal}
      className="relative mx-auto w-full max-w-3xl bg-kagit px-6 pb-24 pt-10 text-murekkep shadow-[0_24px_60px_rgb(13_21_70/0.45)] md:px-14 md:pt-14"
    >
      <h1 className="text-ara">Gelecekteki bana,</h1>
      <p className="mt-1 text-murekkep/80">{formatDate(new Date().toISOString())}</p>
      {(titleBack || contentBack) && (
        <p role="status" className="mt-4 font-bold">
          Yarım kalan mektubunu geri getirdik.
        </p>
      )}

      <label htmlFor="baslik" className="mt-8 block font-bold">
        Hayalimin adı
      </label>
      <input
        id="baslik"
        value={title}
        maxLength={200}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Annemi umreye götürmek"
        className="w-full border-0 border-b-2 border-murekkep/30 bg-transparent pb-2 font-display text-3xl placeholder:text-murekkep/35 focus:border-lal focus:outline-none md:text-5xl"
      />

      <label htmlFor="mektup" className="mt-9 block font-bold">
        Mektubum
      </label>
      <textarea
        id="mektup"
        value={content}
        maxLength={5000}
        rows={8}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Bunu neden istiyorum? Olduğunda nasıl hissedeceğim? Okurken bilmeni istediğim şey…"
        className="satirli block w-full resize-y border-0 bg-transparent text-xl placeholder:text-murekkep/50 focus:outline-none md:text-2xl"
      />

      <fieldset className="mt-9">
        <legend className="mb-2 font-bold">Neyle ilgili?</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xl">
          {(Object.entries(DREAM_CATEGORY_LABELS) as [DreamCategory, string][]).map(
            ([key, label]) => (
              <label key={key} className="cursor-pointer">
                <input
                  type="radio"
                  name="kategori"
                  className="peer sr-only"
                  checked={category === key}
                  onChange={() => setCategory(key)}
                />
                <span className="border-b-4 border-transparent pb-0.5 peer-checked:border-lal peer-checked:font-bold peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-safran">
                  {label}
                </span>
              </label>
            ),
          )}
        </div>
      </fieldset>

      <fieldset className="mt-9">
        <legend className="mb-3 font-bold">Ne zaman dönsün?</legend>
        <div className="grid grid-cols-5 gap-1 md:max-w-lg md:gap-5">
          {INTERVALS.map((i) => {
            const locked = !allowed.includes(i.months);
            return (
              <label
                key={i.months}
                className={`flex flex-col items-center gap-2 ${locked ? 'opacity-45' : 'cursor-pointer'}`}
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  disabled={locked}
                  checked={intervals.includes(i.months)}
                  onChange={() => toggle(i.months)}
                />
                <span className="rounded-full p-1 ring-4 ring-transparent transition-shadow peer-checked:ring-lal peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-4 peer-focus-visible:outline-safran">
                  <Moon
                    phase={WAIT_PHASE[i.months]}
                    className="h-14 w-14 md:h-16 md:w-16"
                  />
                </span>
                <span className="text-center text-lg peer-checked:font-bold md:text-xl">
                  {i.label}
                </span>
              </label>
            );
          })}
        </div>
        {allowed.length < INTERVALS.length && (
          <p className="mt-3 text-murekkep/80">
            Ücretsiz planda mektubun 1 hafta ya da 1 ay sonra döner.{' '}
            <Link href="/abonelik" className="bag">
              Diğer zamanlar için planlara bak
            </Link>
          </p>
        )}
      </fieldset>

      {error && (
        <div className="mt-8">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <p
        id="eksik"
        className="mt-8 min-h-[1.75rem] text-center text-murekkep/80"
        aria-live="polite"
      >
        {missing}
      </p>

      {/* Mühür kâğıdın alt kenarına basılır */}
      <button
        type="submit"
        disabled={!!missing || saving}
        aria-describedby="eksik"
        aria-busy={saving}
        className="group absolute bottom-0 left-1/2 h-32 w-32 -translate-x-1/2 translate-y-1/2 rounded-full disabled:grayscale-[0.7]"
      >
        <WaxSeal className="h-full w-full transition-transform duration-200 group-enabled:group-hover:scale-105 group-enabled:group-active:scale-90" />
        <span className="absolute inset-x-0 top-full pt-1 text-xl font-bold text-white">
          {saving ? 'Mühürleniyor…' : 'Mühürle'}
        </span>
      </button>
    </form>
  );
}
