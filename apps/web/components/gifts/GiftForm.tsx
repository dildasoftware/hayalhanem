'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  addDays,
  daysBetween,
  HOLY_DAYS,
  MAX_GIFT_DAYS,
  type GiftLetter,
} from '@hayalhanem/shared';
import { useAuth } from '../../hooks/useAuth';
import { errorMessage } from '../../hooks/useLoad';
import { createGift, getCurrentUser } from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import { useDraft } from '../../lib/draft';
import WaxSeal from '../scene/WaxSeal';
import Notice from '../ui/Notice';

const line =
  'w-full border-0 border-b-2 border-murekkep/30 bg-transparent pb-2 font-display text-3xl placeholder:text-murekkep/35 focus:border-lal focus:outline-none';

/** Hazır günler: sıradaki bayramlar ve yakın bir tarih */
function suggestions(today: string): { label: string; date: string }[] {
  const holidays = ['Ramazan Bayramı', 'Kurban Bayramı'].flatMap((name) => {
    const next = HOLY_DAYS.find((d) => d.name === name && d.date > today);
    return next ? [{ label: name, date: next.date }] : [];
  });
  return [
    ...holidays,
    { label: '1 hafta sonra', date: addDays(today, 7) },
    { label: 'Hemen bugün', date: today },
  ].sort((a, b) => a.date.localeCompare(b.date));
}

/** Sevdiğine mektup: kime, ne, hangi gün. Hesabı olmayan da yazar; mühürlerken açar. */
export default function GiftForm({ onSealed }: { onSealed: (gift: GiftLetter) => void }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [to, setTo, toBack] = useDraft('sevdigine-kime');
  const [content, setContent, contentBack] = useDraft('sevdigine-mektup');
  const [from, setFrom] = useDraft('sevdigine-imza');
  const [date, setDate] = useDraft('sevdigine-gun');
  const [today, setToday] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setToday(todayIstanbul()), []);
  useEffect(() => {
    if (!user) return;
    getCurrentUser()
      .then(({ data }) => setFrom(from || data!.name))
      // Ad okunamazsa imza elle yazılır
      .catch(() => undefined);
    // Yalnızca oturum belli olunca; yazılan imzanın üstüne geçmez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const inRange =
    !!today && !!date && date >= today && date <= addDays(today, MAX_GIFT_DAYS);
  const missing = !to.trim()
    ? 'Mühürlemek için zarfın üstüne bir hitap yaz.'
    : !content.trim()
      ? 'Mühürlemek için mektubunu yaz.'
      : !from.trim()
        ? 'Mühürlemek için imzanı at.'
        : !inRange
          ? 'Hangi gün açılsın? Bugünden başlayarak bir gün seç.'
          : null;

  const seal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missing || loading) return;
    // Yazılanlar bu cihazda taslak olarak durur; dönünce kaldığı yerden mühürler
    if (!user) return router.push('/kayit?devam=/mektup');
    setSaving(true);
    setError(null);
    try {
      const { data } = await createGift({
        to_name: to.trim(),
        from_name: from.trim(),
        content: content.trim(),
        opens_on: date,
      });
      for (const clear of [setTo, setContent, setFrom, setDate]) clear('');
      onSealed(data!);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={seal}
      className="relative mx-auto w-full max-w-3xl bg-kagit px-6 pb-24 pt-10 text-murekkep shadow-[0_24px_60px_rgb(13_21_70/0.45)] md:px-14 md:pt-14"
    >
      <h1 className="text-ara">Sevdiğine mühürlü mektup</h1>
      <p className="mt-2 text-xl">
        Yaz, mühürle, bağlantısını gönder. Seçtiğin gün gelince hesap açmadan okur.
      </p>
      {(toBack || contentBack) && (
        <p role="status" className="mt-4 font-bold">
          Yarım kalan mektubunu geri getirdik.
        </p>
      )}

      <label htmlFor="kime" className="mt-8 block font-bold">
        Zarfın üstünde ne yazsın?
      </label>
      <input
        id="kime"
        value={to}
        maxLength={60}
        onChange={(e) => setTo(e.target.value)}
        placeholder="Canım annem"
        className={line}
      />

      <label htmlFor="sevdigine" className="mt-9 block font-bold">
        Mektubun
      </label>
      <textarea
        id="sevdigine"
        value={content}
        maxLength={10000}
        rows={8}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Ona söylemek isteyip de söyleyemediğin ne var? Birlikte neyi hatırlasın istersin?"
        className="satirli block w-full resize-y border-0 bg-transparent text-xl placeholder:text-murekkep/50 focus:outline-none md:text-2xl"
      />

      <label htmlFor="imza" className="mt-9 block font-bold">
        İmzan
      </label>
      <input
        id="imza"
        value={from}
        maxLength={60}
        autoComplete="given-name"
        onChange={(e) => setFrom(e.target.value)}
        placeholder="Kızın Elif"
        className={line}
      />

      <fieldset className="mt-9">
        <legend className="mb-3 font-bold">Hangi gün açılsın?</legend>
        <div className="flex flex-wrap gap-3 text-xl">
          {today &&
            suggestions(today).map((d) => (
              <button
                key={d.label}
                type="button"
                aria-pressed={date === d.date}
                onClick={() => setDate(d.date)}
                className="rounded-md border-2 border-murekkep/25 px-4 py-1.5 aria-pressed:border-murekkep aria-pressed:bg-murekkep aria-pressed:text-white"
              >
                {d.label}
              </button>
            ))}
        </div>
        <label className="mt-4 block text-xl">
          <span className="mb-1.5 block">ya da başka bir gün, örneğin doğum günü</span>
          <input
            type="date"
            value={date}
            min={today || undefined}
            max={today ? addDays(today, MAX_GIFT_DAYS) : undefined}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border-2 border-murekkep/25 bg-kagit px-4 py-2.5"
          />
        </label>
        {inRange && (
          <p className="mt-3 text-xl" aria-live="polite">
            {date === today
              ? 'Bağlantıyı alır almaz açabilir.'
              : `${formatDate(date)} günü açılacak, ${daysBetween(today, date)} gün var.`}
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
        {missing ??
          (!user && !loading
            ? 'Mühürlemek için ücretsiz bir hesap açacaksın. Yazdıkların kaybolmaz.'
            : null)}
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
